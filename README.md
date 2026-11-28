# Next.js × Cloudflare Workers × D1 業務アプリ テンプレート

小さな業務アプリ（一覧・登録・修正）をすぐ作って、Cloudflare に公開するための雛形です。

- **Next.js 16**（App Router・Server Actions）を **Cloudflare Workers** で動かす（OpenNext）
- データは **D1**（SQLite）に **Drizzle ORM** で保存
- 見た目は **Tailwind CSS v4**
- **GitHub Actions** で型チェック・lint・ビルド・E2E テスト・公開まで自動化
- 入口は **Cloudflare Access** で守る（アプリにログイン機能は持たない）

例として「品目」の一覧・追加・数量の修正・削除の画面が入っています。

## はじめかた

```bash
# 1. このテンプレートから新しいリポジトリを作って手元に持ってくる
gh repo create my-app --private --template st-moritk/cf-nextjs-d1-template --clone
cd my-app

# 2. 道具がそろっているか確認
npm ci
npm run doctor

# 3. 名前を決めて、手元の D1 にテーブルと見本データを入れる
npm run setup -- --name my-app

# 4. 起動
npm run dev   # http://localhost:3000
```

## 公開する

1. `npm run doctor -- --deploy` で Cloudflare のログインと権限を確認します（足りなければ `npx wrangler login`）。
2. 本番の D1 を作ります。
   ```bash
   npm run setup -- --create-db                  # Cloudflare のアカウントが1つの場合
   npm run setup -- --account-id <ID> --create-db # 複数のアカウントに入っている場合
   ```
3. GitHub の **Settings → Secrets and variables → Actions** に、次の2つを登録します。
   - `CLOUDFLARE_API_TOKEN`：Cloudflare で作る API トークン。権限は「Workers Scripts:Edit」と「D1:Edit」だけにします。
   - `CLOUDFLARE_ACCOUNT_ID`：公開先のアカウント ID。
4. main に push すると、`.github/workflows/deploy.yml` がマイグレーション → ビルド → 公開の順に実行します。
5. **公開したらすぐに Cloudflare Access を設定します。**
   1. Workers & Pages → アプリ → Settings → Domains & Routes を開きます。
   2. workers.dev とプレビュー URL の両方で、Cloudflare Access を有効にします。
   3. Access のポリシーに、使ってよい人のメールアドレスを登録します。

## 速く進めるために

- 手元ではビルドしません。push すれば CI が、型チェック・lint・ビルドと E2E テストを並列で実行します。キャッシュも効きます。
- 画面の確認はテスト（`e2e/`）に書きます。手元では、入っている Chrome を使うのでブラウザのダウンロードは不要です。
- 見本データは `db/seed.sql` に書いて、`npm run db:seed:local` で入れます。
- 詳しい決まりとはまりどころは [CLAUDE.md](CLAUDE.md) にあります。

## 構成と守りの解説資料

`docs/` に、構成とセキュリティを図で説明する HTML を作るスクリプトがあります。図は PlantUML で描きます。

```bash
python3 docs/build-docs.py   # docs/diagrams/*.puml → docs/インフラとセキュリティ解説.html
```

図の元のテキストは、PlantUML の公開サーバー（plantuml.com）に送られます。アカウント ID や URL は図に書かないでください。

## フォルダ

| 場所 | 中身 |
|---|---|
| `src/app/` | 画面と Server Actions（`items/` が例） |
| `src/db/schema.ts` | テーブル定義 |
| `src/config/app.ts` | アプリ名とトップのメニュー |
| `migrations/` | DB の変更 SQL（`npm run db:generate` で作る） |
| `db/seed.sql` | 手元用の見本データ |
| `e2e/` | Playwright のテスト |
| `scripts/` | `doctor`（環境チェック）・`setup`（初期設定） |
| `.github/workflows/` | CI と公開 |
| `docs/` | 解説資料の生成 |

## ライセンス

[MIT](LICENSE)
