# CLAUDE.md — 許認可の窓口（kensetsu-kyoka-portal）運用マスター指示書

このファイルは、本リポジトリを **Claude / Claude Code** で引き継ぎ、運用・データ拡充・記事追加・マネタイズ改修を行うためのプロジェクト基準書です。作業前に必ず本書のルールを確認してください。

---

## 1. プロジェクト概要・事業ゴール
- **サイト名（ブランド名）**：許認可の窓口
- **本番ドメイン**：`https://kyoninka-madoguchi.com`
- **ジャンル方針（M&A・SEO最適化）**：本ドメインは「建設業許可＋産廃収集運搬業許可（現場系B2B許認可）」の専門ハブとして運用する。民泊やB2C案件は別ドメインへ分離し、本リポジトリには混ぜない。
- **URL設計**：都道府県DBはジャンル別ディレクトリで持つ。建設業許可は `/kensetsu/{pref_slug}/`（実装済み）、産廃収集運搬業許可は将来 `/sanpai/{pref_slug}/` へ拡張する。旧 `/prefectures/` は使わない。
- **事業モデル**：pSEO（47都道府県一次DB）× 無料診断ツール3本 × 専門ガイド記事による B2B 建設業・産廃許認可メディア
- **収益目標**：単体で月商 50万円（行政書士への直リード卸 2〜3万円/件、または都道府県独占スポンサー枠 月額3〜5万円×10〜15県）
- **技術構成**：Astro 5（Static SSG）＋ Tailwind CSS v4 ＋ TypeScript ＋ Cloudflare Pages（月額0円）＋ Cloudflare Pages Functions ＋ Cloudflare D1
- **デプロイ**：Cloudflare Pages プロジェクト `kyoninka-madoguchi` は GitHub（`llcfinora/kensetsu-kyoka-portal`）と Git 連携済み。`main` へ push すると自動で本番デプロイされる（手動 `wrangler pages deploy` は不要）。
- **D1**：`kyoninka-madoguchi-db`（`wrangler.toml` の `database_id` は本番値。仮値へ戻さないこと）
- **1ドメイン＝1リポジトリ**：将来のM&A売却時にそのまま譲渡できる独立構成を維持すること

---

## 2. 主要コマンド（Windows環境では `npm.cmd` 推奨）
```bash
npm.cmd install          # 依存インストール
npm.cmd run dev          # ローカル開発サーバー（http://localhost:4321）
npm.cmd run build        # 静的ビルド（dist/ 出力）
npm.cmd run verify       # ビルド結果の自動検証（URL・サイトマップ・H1・リンク・JSON-LD・要確認漏洩）
npm.cmd run check        # build + verify を一括実行（変更後は必ず通す）
```
※ Windows のサンドボックス環境等で Astro のテレメトリ書き込みエラー（`EPERM ... astro\Config`）が出る場合は、PowerShell で `$env:ASTRO_TELEMETRY_DISABLED="1"` を設定してから実行してください。

### Cloudflare D1 コマンド
```bash
# D1データベース kyoninka-madoguchi-db は作成済み（Pages プロジェクト kyoninka-madoguchi に DB としてバインド済み・schema 適用済み）
# 再作成が必要な場合のみ: npx wrangler d1 create kyoninka-madoguchi-db

# テーブル作成（ローカル / 本番）
npx wrangler d1 execute kyoninka-madoguchi-db --local --file=./db/schema.sql
npx wrangler d1 execute kyoninka-madoguchi-db --remote --file=./db/schema.sql

# 受信した問い合わせリードの確認
npx wrangler d1 execute kyoninka-madoguchi-db --remote --command="SELECT id, created_at, prefecture, company, name, menus, status FROM leads ORDER BY id DESC LIMIT 20;"

# 営業資料用：直近30日の都道府県別ツール実行数集計
npx wrangler d1 execute kyoninka-madoguchi-db --remote --command="SELECT COALESCE(NULLIF(prefecture,''),'全国/未指定') AS area, COUNT(*) AS runs, SUM(CASE WHEN support='pro' THEN 1 ELSE 0 END) AS pro_intent FROM sim_logs WHERE created_at >= datetime('now','-30 days') GROUP BY area ORDER BY runs DESC;"
```

---

## 3. ディレクトリ構成と重要ファイル
| パス | 役割 |
| :--- | :--- |
| `src/lib/site.ts` | ブランド名・本番ドメイン・GA4 ID の一元管理 |
| `src/pages/kensetsu/[pref_slug].astro` | 都道府県別 建設業許可ページ（`/kensetsu/{pref_slug}/`）。答えカード→総額試算→窓口・JCIP・郵送→申請区分別の総額早見表→手数料の納め方（収入証紙）→ローカル運用（12都府県は提出先・部数・標準処理期間・常勤性・独自ルールまで）→産廃窓口（値がある県のみ）→FAQ |
| `src/pages/kensetsu/hikaku-jcip.astro` | 都道府県横断比較ハブ（`/kensetsu/hikaku-jcip/`）。JCIP・郵送・窓口予約・提出先を全公開県で集計し、地域・郵送可否で絞り込める |
| `src/pages/kensetsu/hikaku-tesuryo.astro` | 手数料の納め方ハブ（`/kensetsu/hikaku-tesuryo/`）。47都道府県の収入証紙の廃止状況（廃止済／移行予定／継続）と納付方法を一覧化し、状況・地域で絞り込める。岩手・高知は県ページへリンクせず公式案内のみ |
| `src/pages/index.astro` | トップページ（3タブ：建設業許可 30秒診断／産廃許可 複数県試算／都道府県窓口を探す） |
| `src/data/prefectures.json` | 全47都道府県の一次DB（45都道府県公開・岩手・高知2県はdraft）。2026-12-26 に収入証紙・納付方法を47件、詳細フィールドを12都府県へ追加 |
| `src/data/sponsors.json` | 都道府県独占スポンサー行政書士枠（`active: true` で該当県ページに自動表示） |
| `src/data/guides.ts` | 専門ガイド記事データ（初期4本）と `GUIDE_GROUPS`（ガイド一覧の5章）。`group`・`related`・`table`（caption/note付き）・`sources`（`{label,url}`）・`prefNavi` に対応。`permitGuides` は `guides-phase2.ts` の10本と結合した全14本 |
| `src/data/guides-phase2.ts` | 2026-12-26 追加の実務ガイド10本（決算変更届・実務経験・500万円判定・常勤性・更新・解体・法人成り・残高証明書・電気工事業・経管） |
| `src/components/GuideTable.astro` | ガイド記事の比較表（セル・キャプションのインライン強調を展開） |
| `scripts/data/enrich-phase1.mjs` | `prefectures.json` の構造化フィールド（提出先・郵送・予約・部数・産廃窓口）を一次確認記録から付与した移行スクリプト（出典をコメントに記載） |
| `scripts/data/enrich-phase2.mjs` | 収入証紙・納付方法（47都道府県）と12都府県の詳細（提出先・部数・標準処理期間・常勤性・独自ルール・一次資料）を `dec26_stamps_and_12prefs.json` から統合するスクリプト |
| `src/lib/inline-markup.ts` | 記事共通インライン強調（`==` 黄マーカー / `!!` 赤太字 / `**` 太字ラベル）と `stripInlineMarkup` |
| `src/lib/permit-simulator.ts` | 建設業許可 要件・費用30秒診断ロジック |
| `src/lib/sanpai-simulator.ts` | 産廃収集運搬業 複数県申請・費用計算ロジック |
| `src/lib/gyoshu-checker.ts` | 建設業29業種・保有国家資格チェッカーロジック |
| `functions/api/contact.ts` | 相談フォーム送信API（D1 `leads` 保存＋Webhook即時通知） |
| `functions/api/log-sim.ts` | 無料ツール匿名利用ログAPI（D1 `sim_logs` 保存） |
| `public/_redirects` | `/go/consult/` 等の外部ASP・提携先リダイレクト一元管理 |
| `public/_headers` | `*.pages.dev` のみ `noindex` 付与＋セキュリティヘッダ |
| `scripts/check-build.mjs` | 公開条件・サイトマップ・リンク切れ・JSON-LD・内部用語0件・未展開強調記法0件の自動検証 |
| `docs/HANDOFF-AND-SETUP.md` | 移行手順・ユーザー準備物・Cloudflare/D1/GSC初期設定 |
| `docs/SALES-AND-ADS-PLAYBOOK.md` | 行政書士「1件無料お渡し営業」＆日予算1,000円検索広告の実行書 |
| `docs/PREFECTURE-RESEARCH-CHECKLIST.md` | 都道府県DBの公開状況と、残り岩手・高知2県の再確認チェックリスト |

---

## 4. 絶対に破ってはならない5つのルール

### ① 公開ゲート厳守（低品質・推測データを絶対に公開しない）
- `src/data/prefectures.json` に都道府県を追加・更新するときは、必ず**該当都道府県の公式ホームページを一次確認**してから入力する。
- 必須項目（`fee_new`, `electronic_apply`, `department`, `official_url`）に空欄や `要確認` / `公式HPに明記なし` があるレコードは `status: "draft"` のままにする。
- 役所の手引きPDFや申請様式ファイルを本リポジトリ内に再配布しない。必ず公式URLへ `target="_blank" rel="noopener"` で直リンクする。
- リンクボタンの文言に「PDF」は使わず、**「開く」** に統一する（例：`申請の手引きを開く ↗`）。

### ② デザインシステム（WCAG AA+・非平坦UI・16px/48px基準）
- 面は無彩色3段階（地 `#F4F4F4`／カード `#FFFFFF`／入れ子・表ヘッダー `#EFEFEF`）、文字 `#1A1A1A`・補助 `#525252`、線 `#E2E2E2`・入力枠 `#858585`、角丸は `4/8/12px` の3段階のみ（正本：`pseo-tool-media-blueprint/references/design-system.md`）。白カードに外枠・装飾太線を付けない。濃紺ヒーロー帯 `#0F2350 → #193575`、プライマリ公式紺 `#1E3A8A`、CTAボタンのみオレンジ `#C74F00`（Hover `#A64100`）。
- 本文は `16px` 以上、補助ラベル・注記も `14px` 以上（`12px` 以下の極小文字を使わない）。
- すべての主要ボタン・リンク・フォーム入力欄は高さ `44px〜48px` 以上。
- **トップのヒーロー帯は「バッジ＋H1」のみ**：ヒーロー帯（`.top-hero`）に複数行のリード文を置かない。ファーストビューでツールカード（`.ws-card`）がすぐ見えることを優先し、補足説明が必要な場合はツールカードより下のセクションに1文で置く。
- **埋め込みツールの2カラム切替は設置先の幅で判定する**：`PermitSimulator` / `SanpaiSimulator` / `GyoshuChecker` の左右2カラム化は、ビューポート基準の `@media` ではなく `container-type: inline-size` ＋ `@container (min-width: 760px)` で行う。記事内（`variant="guide"`）は常に縦1カラム（上に入力・下に全幅の結果パネル）とする。記事メインカラムは PC でも約580px しかないため、`@media` で切り替えると金額・内訳・ボタンが折り返して崩れる。
- **コンテナ内に `position: fixed` を置かない**：`container-type` を付けた要素は固定配置の基準になる。固定バー（`.psim-sticky`）を持つ `PermitSimulator` は内側ラッパー（`.psim-cq`）をコンテナにしている。
- **結果カードの内訳（dl）を細切れに折り返させない**：ラベル（dt）は `white-space: nowrap`、行は `flex-wrap: wrap` とし、金額（dd）が横に収まらないときはラベルの下の行へ右寄せで落とす（dd 自体を `nowrap` にするとスマホ幅ではみ出すので付けない）。
- **カード内リンクの色指定でボタンを巻き込まない**：`.acard a` のような要素セレクタで `.action` / `.cta-btn` の文字色を上書きしない。リストリンクは `a:not(.action):not(.cta-btn)` で指定し、濃紺・オレンジ背景のボタン文字は必ず白（`#fff`）を保つ。
- **PR表記ルール**：記事冒頭とフッターで明示し、**ボタン文言・見出し・固定バーに `(PR)` は入れない**。CTAボタン直下に控えめな注記 `※PRを含みます。` のみ配置する。

### ③ 記事執筆・共通インライン強調ルール（`src/data/guides.ts` / `writing-house-rules.md`）
- **執筆前実SERP実測ゲート**：新規記事・県ページ強化の前に必ず狙うKWで日本語実SERP上位5〜10URLの `<title>`・H1/H2・必須インテントを抽出してから執筆し、`run-yomiyasu-article.ps1`（`yomiyasu`）を通す。
- **本文は必ず1文ごと（句点ごと）に改行**し、配列の1要素＝1文（1 `<p>`）として記述する。
- H2直下にいきなりH3を置かず、必ず `lead` 配列で1〜2文の導入文を入れる。
- 記事冒頭に `summary`（結論3点）を入れ、途中に3つの無料ツールのうち関連する1本（`embedTool`）を埋め込む。
- **共通インライン強調（`src/lib/inline-markup.ts`）**：`==重要結論・金額==`（黄マーカー）、`!!期限・対象外・注意点!!`（赤太字）、`**項目ラベル**：説明文`（コロン前は太字のみ）に対応。見出し・meta・リンク・CTA・JSON-LDには入れない（JSON-LDは `stripInlineMarkup` 済み）。3項目以上の重要列挙は枠付きリスト（`bullets` / `bulletsTitle` / `bulletsOrdered`、H3配下は `list`）を使う。
- **リンク・表記衛生**：`<article>` 内で同一基底URLを2回以上張らない（`#`・`tel:`・CV `/contact/`・`/go/*` は除外）。`<main>` 内は `https://` のみ。
- **内部用語を出さない**：`公開ゲート`・`推測ラベル`・`誠実ラベル`・`保留一覧`・`保留理由` は出力HTMLに0件であること（`npm.cmd run verify` でアサート）。
- 地名入りKW（例：「埼玉県 建設業許可 手引き」）のブログ記事は作らない（`/kensetsu/{pref_slug}/` 側を強化してカニバリを防ぐ）。

### ④ 本番ドメインを持つ4ファイル（変更時は必ず同時に更新）
本番ドメイン `https://kyoninka-madoguchi.com` は以下の4か所に反映済み。ドメインを変更する場合は4か所を一括置換すること：
1. `astro.config.mjs`（`site`）
2. `src/lib/site.ts`（`SITE.url`）
3. `public/robots.txt`（`Sitemap:`）
4. `scripts/check-build.mjs`（フォールバック `origin`）

### ⑤ 変更後の必須チェック
データ更新・記事追加・UI修正を行った後は、必ず以下を実行し `✅ 検証成功` と `STATUS: PASS` を確認してからコミット・プッシュ（＝本番自動デプロイ）すること：
```powershell
npm.cmd run check
node "C:UsersAoto.geminiconfigskillsirst-principles-seoscriptscheck-seo-health.mjs" dist https://kyoninka-madoguchi.com
```

---

## 5. Claude での典型的な運用タスク例
- **残り2県（岩手・高知）の公開化**：「`docs/PREFECTURE-RESEARCH-CHECKLIST.md` の draft 2県について、知事許可のJCIP対応が公式HPに明記されたか一次確認し、明記されていれば `src/data/prefectures.json` を `published` に更新し、`npm.cmd run check` を通して」
- **新規ガイド記事追加**：「`src/data/guides.ts` に『決算変更届の書き方と期限』の記事をCLAUDE.mdの1文改行ルールで追加し、`npm.cmd run check` を通して」
- **地域独占スポンサー枠の掲載**：「`src/data/sponsors.json` に大阪府の提携行政書士（`pref_slug: "osaka"`, `active: true`）を追加し、`public/_redirects` の `/go/sponsor-osaka/` を更新して」
- **他ジャンル（空き家解体・民泊）への横展開**：本ドメインには混ぜず、本リポジトリを別フォルダに複製して別ドメイン・別リポジトリで運用する（`src/data/` と `src/lib/` のみ差し替える）。
