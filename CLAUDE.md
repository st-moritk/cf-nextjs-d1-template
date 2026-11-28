@AGENTS.md

# このプロジェクトについて

Next.js 16（App Router）を Cloudflare Workers（OpenNext）で動かし、データは D1（SQLite）に Drizzle ORM で置く業務アプリの雛形。
ログインはアプリに持たず、公開時に Cloudflare Access で入口を守る前提。

## 作業の進め方（速く進めるために）

- 最初に `npm run doctor` で道具とログインを確認する（公開もするなら `npm run doctor -- --deploy`）。
- 手元でやるのは `npm run dev` と画面の確認まで。**lint・型チェック・ビルド・E2E は GitHub Actions に任せる**（push すれば `.github/workflows/ci.yml` が並列で走る）。手元で確かめたいときだけ `npm run check`。
- `npm install` で新しいパッケージを足すのは最小限に。足したら理由を README に書く。
- 画面の確認は手で何度もクリックせず、`e2e/` にテストを足して `npm run test:e2e`（手元は入っている Chrome を使う）。
- サンプルデータは `db/seed.sql` に書いて `npm run db:seed:local`。

## コマンド

| やること | コマンド |
|---|---|
| 初期設定（1回だけ） | `npm run setup -- --name <英小文字の名前>` |
| 開発サーバー | `npm run dev`（http://localhost:3000） |
| 型チェック＋lint | `npm run check` |
| DB の形を変える | `src/db/schema.ts` を直す → `npm run db:generate` → `npm run db:migrate:local` |
| 見本データ | `npm run db:seed:local` |
| E2E テスト | `npm run test:e2e` |
| Cloudflare と同じ環境で確認 | `npm run preview`（http://localhost:8787） |
| 公開 | main に push（deploy.yml）。手元からなら `npm run db:migrate:remote` → `npm run deploy` |

## はまりどころ（必ず守る）

- **`cacheComponents` / `partialPrefetching` は有効にしない。** OpenNext Cloudflare が未対応で、ビルド時に警告が出る。
- **DB を読むページ・レイアウトには `export const dynamic = "force-dynamic"` を付ける。** 付けないとビルド時に D1 へつなぎに行って失敗する。
- **Tailwind v4 では自作クラスを `@apply` できない。** ほかから `@apply` したい部品は `globals.css` で `@utility` として定義する（`btn`・`tab` の例を参照）。
- **D1 の `datetime('now')` は UTC。** 表示は `src/lib/format.ts` の `formatDateTimeJst`、今日の日付は `todayJst()` を使う（Workers は UTC で動く）。
- **D1 は1つの SQL に変数を100個までしか入れられない。** まとめて入れるときは `db.batch()` を100文ずつに分ける。
- **drizzle の `sql` テンプレートの中で `\_` などのバックスラッシュは消える。** LIKE のエスケープを使わず、`substr()` などで書く。
- **`next build` は型チェックをしない設定**（`next.config.ts` の `ignoreBuildErrors`）。型チェックは CI と `npm run deploy` の中で行う。
- **Server Actions は外から直接 POST できる。** 受け取った値は必ずサーバー側で形と範囲をチェックする。
- **D1 の変更は「マイグレーション → 公開」の順。** 逆にすると新しいアプリが古い表を読んでエラーになる。
- `wrangler.jsonc` を変えたら `npm run cf-typegen` で型を作り直す。
- wrangler のログインが古いと D1 を作れない（`Authentication error [code: 10000]`）。`npx wrangler login` でログインし直す。

## 書き方の決まり

- 画面の文言・コメントは日本語。現場の人が読む前提で、短く・専門用語を避ける。
- 部品は `globals.css` の `btn-primary` / `btn-secondary` / `input` / `card` / `table` / `tab` を使う。ボタンを増やしすぎない。
- 新しい画面を足したら `src/config/app.ts` の `MENUS` と `e2e/` のテストにも足す。
- 個人情報（電話番号・メールなど）は、必要と決まるまで保存しない。
