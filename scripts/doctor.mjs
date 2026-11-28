#!/usr/bin/env node
// 作業を始める前に、必要な道具とログインがそろっているかをまとめて確かめる。
// 使い方: npm run doctor   （--deploy を付けると公開に必要なものも確かめる）
import { execSync } from "node:child_process";

const wantDeploy = process.argv.includes("--deploy");
const results = [];

function run(cmd) {
  try {
    return { ok: true, out: execSync(cmd, { stdio: ["ignore", "pipe", "pipe"], timeout: 60_000 }).toString() };
  } catch (e) {
    return { ok: false, out: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  }
}

function check(name, ok, hint) {
  results.push({ name, ok, hint });
}

// Node.js
const major = Number(process.versions.node.split(".")[0]);
check(`Node.js ${process.versions.node}`, major >= 22, "Node.js 22 以上を入れる（nvm install 22）");

// git
check("git", run("git --version").ok, "git を入れる（xcode-select --install）");

// 依存パッケージ
check("node_modules", run("npm ls next wrangler --depth=0").ok, "npm ci を実行する");

// GitHub CLI
const gh = run("gh auth status");
check("GitHub CLI（gh）のログイン", gh.ok, "https://cli.github.com/ から入れて gh auth login");

if (wantDeploy) {
  const who = run("npx wrangler whoami");
  check("Cloudflare（wrangler）のログイン", who.ok && /logged in/i.test(who.out), "npx wrangler login");
  const missing = /missing some expected Oauth scopes/i.test(who.out);
  check("wrangler の権限（D1・Workers）", who.ok && !missing, "npx wrangler login でログインし直す（古いトークンは D1 を作れない）");
  const accounts = (who.out.match(/│[^│\n]+│\s*[0-9a-f]{32}\s*│/g) ?? []).length;
  check(
    `Cloudflare アカウントの指定（${accounts}件）`,
    accounts <= 1 || /"account_id"\s*:/.test(run("cat wrangler.jsonc").out),
    "複数アカウントに入っているので wrangler.jsonc に account_id を書く",
  );
}

let failed = 0;
for (const r of results) {
  console.log(`${r.ok ? "✅" : "❌"} ${r.name}${r.ok ? "" : `\n   → ${r.hint}`}`);
  if (!r.ok) failed++;
}
console.log(failed ? `\n${failed} 件を直してから進めてください。` : "\nすべてそろっています。");
process.exit(failed ? 1 : 0);
