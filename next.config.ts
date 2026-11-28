import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents / partialPrefetching は OpenNext Cloudflare が未対応のため無効
  // https://github.com/opennextjs/opennextjs-cloudflare/pull/1318

  // next build 内の型チェック（キャッシュが効かず約50秒）は省く。
  // 型チェックは `npm run typecheck`（tsc の差分チェック）で、CI・preview・deploy の前に必ず行う。
  typescript: { ignoreBuildErrors: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// `next dev` でも D1 などの Cloudflare バインディングを使えるようにする
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
