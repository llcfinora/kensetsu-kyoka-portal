# Project Learnings（許認可の窓口 / kensetsu-kyoka-portal）

## 1. URL設計・データ構成
- **本番**：`https://kyoninka-madoguchi.com/`（ブランド `許認可の窓口`）。仮ドメイン `kensetsu-kyoka-navi.com` と旧ルート `/prefectures/` は廃止済みで、戻してはいけない。
- **トップ `/`**：3タブ（建設業許可 30秒診断／産廃許可 複数県試算／都道府県窓口を探す）。
- **無料ツール**：`/tools/sanpai-cost/`（産廃 複数県シミュレーター）、`/tools/gyoshu-checker/`（29業種 国家資格チェッカー）。
- **都道府県DB（`/kensetsu/{pref_slug}/`）**：`src/data/prefectures.json`（47枠・18都道府県公開＋29県 draft）＋ `src/data/sponsors.json`（地域スポンサー枠）。産廃の県別DBは将来 `/sanpai/{pref_slug}/` に置く。
- **専門ガイド（`/guides/{slug}/`・4本）**：`kensetsu-cost` / `kensetsu-requirements` / `kensetsu-documents` / `sanpai-cost`。
- **信頼性・リード基盤**：`/about/`, `/contact/`, `/privacy/`, Pages Functions（`functions/api/contact.ts`, `functions/api/log-sim.ts`）＋ D1 `kyoninka-madoguchi-db`（`db/schema.sql`）。

## 2. 県データの公開条件（`src/lib/prefectures.ts`）
- `status === 'published'` に加え、`fee_new`・`electronic_apply`・`department`・`official_url` の4項目が非空かつ `要確認` / `公式HPに明記なし` を含まないレコードだけがビルド出力される。
- 手引きPDF・申請様式は再配布せず、公式URLへ直リンクする。
- 県の建設業担当が独自ドメインで運営するサイトもある（例：茨城県 `kennsetugyou-ibaraki.jp`。フッターに「茨城県土木部監理課 建設業担当」と明記）。運営主体をページ上で確認してから一次URLとして採用する。

## 3. UI・CSS実装ルール
- **ヒーロー帯はバッジ＋H1のみ**：ファーストビューで即ツールが見える高さを確保する。
- **埋め込みツールはコンテナクエリで2カラム切替**：`container-type: inline-size`＋`@container (min-width: 760px)`。記事内（約580〜600px）は縦1カラム。
- **サイドバーボタンの色上書き防止**：`.acard a:not(.action):not(.cta-btn)` を使い、`.action.primary` の白文字を守る。
- **共通インライン強調**：`src/lib/inline-markup.ts` の `renderInlineMarkup`（HTMLエスケープ後に `==`/`!!`/`**` だけをタグ化）を `set:html` で使い、JSON-LD・meta には `stripInlineMarkup` を通す。`scripts/check-build.mjs` が本文・JSON-LD・metaの未展開記法0件と内部用語0件をアサートする。

## 4. 運用・デプロイ
- Cloudflare Pages `kyoninka-madoguchi` は GitHub と Git 連携しており、`main` への push で自動デプロイされる。`*.pages.dev` は `public/_headers` で `noindex`。
- 本リポジトリは **Astro `^5.17.1` / Tailwind CSS `^4.1.18`**（後続の別ジャンル案件は Astro `^7` 系）。API差異に注意。
- 正本パスは `C:\Users\Aoto\.gemini\antigravity\scratch\kensetsu-kyoka-portal`。
- ローカル `main` が `origin/main` から分岐したまま放置されると本番設定（ブランド・ドメイン・ルート・D1）を巻き戻す事故になりやすい。作業前に必ず `git fetch` して `origin/main` を基準にする（2026-12-07 に一度発生し、統合で解消）。
