# 移行・本番立ち上げ＆ユーザー準備物チェックリスト

このドキュメントは、実装済みの `kensetsu-kyoka-portal` を **Claude との共通作業スペースへ移行し、本番公開〜収益化スタートまで完了させるための全手順** です。

---

## 1. あなた側（オーナー）で用意・確認すべきもの一覧

実装コードは完成しているため、あなたが用意すべき実務アイテムは以下の **6点だけ** です。

| # | 準備物 | 必須時期 | 内容・推奨サービス |
| :-: | :--- | :---: | :--- |
| **1** | **独自ドメイン（1つ）** | 公開前（必須） | お名前.com / Cloudflare Registrar / ムームードメイン等で取得（年1,500円前後）。<br>**決定済み**：`kyoninka-madoguchi.com`（サイト名「許認可の窓口」）。コードへの反映も完了済み。 |
| **2** | **GitHubリポジトリ & Cloudflareアカウント** | 公開前（必須） | 1ドメイン＝1リポジトリ（将来M&A時にそのまま渡せる構成）。Cloudflare Pages＋D1は無料枠でOK。 |
| **3** | **リード通知用 Webhook URL** | 公開前（推奨） | Discord または Slack の Incoming Webhook URL。問い合わせが入った瞬間にスマホへ通知が飛び、5分以内に業者へ繋げます。 |
| **4** | **GA4計測ID & Search Console** | 公開直後（必須） | GA4の測定ID（`G-XXXXXXXXXX`）を `src/lib/site.ts` に入れ、Search Consoleで `sitemap-index.xml` を送信。 |
| **5** | **運営者情報の表記方針確認** | 公開前（推奨） | `src/pages/about.astro` の運営者表記（屋号・メールアドレス等）。ASP審査・Google広告審査を通すため、実在する連絡窓口を記載。 |
| **6** | **マネタイズ先リスト（ASP＋直卸候補）** | 公開後1週間以内 | ・**直卸（本命）**：東京・大阪・愛知・神奈川・福岡で「建設業許可 行政書士」の広告を出している事務所 各10社リスト（詳細は `SALES-AND-ADS-PLAYBOOK.md`）<br>・**初期ASP（保険）**：A8.net / afb / バリューコマース等で「士業紹介・創業融資・クラウド会計・法人カード・建設業向けSaaS」を提携申請（`/go/` で切替） |

> **※書類・PDFを自分で集める必要はある？**
> 役所の手引きPDFや申請様式は**再配布禁止**のため、ダウンロードして保管する必要はありません。45都道府県公開（残り岩手・高知2県はJCIP明記なしのためdraft）で、公開中の公式直リンクはすべて一次確認済みで組み込み済みです。岩手・高知の2県は、Claudeへ `docs/PREFECTURE-RESEARCH-CHECKLIST.md` を渡せば公式HPのJCIP対応表記を再確認して反映できます。

---

## 2. Claude 共通作業スペースへの移行手順

1. 本プロジェクトフォルダ（`kensetsu-kyoka-portal`）をまるごと、あなたと Claude が作業している共通ディレクトリ（例：`C:\Users\Aoto\Documents\ChatGPT\SEO 2\kensetsu-kyoka-portal`）へコピーまたは移動する（`node_modules/` と `dist/` はコピー不要、移動先で `npm.cmd install` すればOK）。
2. 新しいGitHubリポジトリを作成し、初回プッシュする：
   ```bash
   git init
   git add .
   git commit -m "Initial production MVP: 3 tools, 13 prefectures DB, 4 guides, D1 API"
   git branch -M main
   git remote add origin https://github.com/<your-user>/kensetsu-kyoka-portal.git
   git push -u origin main
   ```
3. Claude 側でそのフォルダを開くと、ルートの **`CLAUDE.md`** がそのまま設計書・運用ルール・コマンド集として機能します。

---

## 3. 本番公開（Cloudflare Pages + D1）最短手順（所要15分）

### Step 1：本番ドメインの反映（反映済み）
本番ドメイン `https://kyoninka-madoguchi.com` は以下の4か所へ反映済みです。
今後ドメインを変更する場合は、必ず4か所を同時に書き換えてください。
- `astro.config.mjs`
- `src/lib/site.ts`（あわせて `gaMeasurementId` も設定）
- `public/robots.txt`
- `scripts/check-build.mjs`

### Step 2：D1データベース（構築済み）
D1 `kyoninka-madoguchi-db` は作成済みで、`database_id` は `wrangler.toml` に反映済み、`db/schema.sql` も適用済みです。
スキーマを変更した場合のみ再適用します：
```bash
npx wrangler d1 execute kyoninka-madoguchi-db --remote --file=./db/schema.sql
```

### Step 3：Cloudflare Pages に接続してデプロイ
Pages プロジェクト `kyoninka-madoguchi` は作成済みで、D1 バインディング `DB` は本番・プレビューともに接続済みです（下記1〜3は構築時の手順の記録）。
1. Cloudflareダッシュボード → **Workers & Pages** → **Create** → **Pages** → GitHubリポジトリを接続。
2. ビルド設定：
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. デプロイ後、Pagesプロジェクトの **Settings → Functions → D1 database bindings** で：
   - Variable name: `DB`
   - D1 database: `kyoninka-madoguchi-db`
   を本番・プレビュー両方にバインド。
4. **Settings → Environment variables** に `WEBHOOK_URL`（DiscordまたはSlackのWebhook URL）を登録して再デプロイ。
5. **Custom domains** で `kyoninka-madoguchi.com` を紐づけ、`https://kyoninka-madoguchi.com/contact/` からテスト送信し、D1保存＋Webhook通知が届くことを確認。

### Step 4：Search Console 送信＆インデックス開始
1. Google Search Console に `kyoninka-madoguchi.com` をプロパティ追加（DNS TXT認証）。
2. サイトマップに `sitemap-index.xml` を送信。
3. 重要ページ（`/`, `/tools/sanpai-cost/`, `/tools/gyoshu-checker/`, `/kensetsu/tokyo/`, `/kensetsu/osaka/`, `/guides/kensetsu-cost/`）をURL検査からインデックス登録リクエスト。
