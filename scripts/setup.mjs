#!/usr/bin/env node
// テンプレートから作った直後に1回だけ実行する初期設定。
//
//   npm run setup -- --name my-app              名前を書き換え、手元の D1 にテーブルと見本データを入れる
//   npm run setup -- --name my-app --create-db  さらに本番の D1 を作って database_id を書き込む
//   npm run setup -- --account-id <ID>          wrangler.jsonc に account_id を書く
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const opt = (k) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const flag = (k) => args.includes(`--${k}`);

const name = opt("name");
const accountId = opt("account-id");
const sh = (cmd) => execSync(cmd, { stdio: "inherit" });
const shOut = (cmd) => execSync(cmd, { stdio: ["ignore", "pipe", "inherit"] }).toString();

if (name && !/^[a-z0-9][a-z0-9-]{0,62}$/.test(name)) {
  console.error("名前は英小文字・数字・ハイフンで（例: zaiko-app）");
  process.exit(1);
}

let wrangler = readFileSync("wrangler.jsonc", "utf8");
const current = wrangler.match(/"name":\s*"([^"]+)"/)[1];

if (name && name !== current) {
  wrangler = wrangler.replaceAll(`"${current}"`, `"${name}"`);
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  pkg.name = name;
  for (const k of Object.keys(pkg.scripts)) pkg.scripts[k] = pkg.scripts[k].replaceAll(` ${current} `, ` ${name} `);
  writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
  console.log(`名前を ${current} → ${name} に変えました`);
}

if (accountId) {
  if (!/^[0-9a-f]{32}$/.test(accountId)) {
    console.error("account_id は32文字の英数字です");
    process.exit(1);
  }
  wrangler = /"account_id"/.test(wrangler)
    ? wrangler.replace(/"account_id":\s*"[^"]*"/, `"account_id": "${accountId}"`)
    : wrangler.replace(/("name":\s*"[^"]+",\n)/, `$1  "account_id": "${accountId}",\n`);
  console.log("account_id を書きました");
}
writeFileSync("wrangler.jsonc", wrangler);

const dbName = wrangler.match(/"database_name":\s*"([^"]+)"/)[1];

if (flag("create-db")) {
  const out = shOut(`npx wrangler d1 create ${dbName} --location apac`);
  const id = out.match(/"database_id":\s*"([0-9a-f-]{36})"/)?.[1];
  if (!id) {
    console.error("database_id を読み取れませんでした。上の出力を確認してください");
    process.exit(1);
  }
  wrangler = wrangler.replace(/"database_id":\s*"[^"]+"/, `"database_id": "${id}"`);
  writeFileSync("wrangler.jsonc", wrangler);
  console.log(`本番の D1（${dbName}）を作り、database_id を書きました`);
  sh(`npx wrangler d1 migrations apply ${dbName} --remote`);
}

// 手元の D1 と型
sh("npm run cf-typegen");
sh(`npx wrangler d1 migrations apply ${dbName} --local`);
sh(`npx wrangler d1 execute ${dbName} --local --file db/seed.sql`);
console.log("\n準備ができました。npm run dev で http://localhost:3000 を開いてください。");
