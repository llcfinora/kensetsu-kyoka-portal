# Project Status（許認可の窓口 / kensetsu-kyoka-portal）

- **サイト**：許認可の窓口 — `https://kyoninka-madoguchi.com/`
- **ジャンル**：建設業許可＋産廃収集運搬業許可（B2B許認可 診断ツール × 都道府県窓口DB × 士業リード獲得）
- **リポジトリ**：`C:\Users\Aoto\.gemini\antigravity\scratch\kensetsu-kyoka-portal`（GitHub `llcfinora/kensetsu-kyoka-portal`）
- **Paseo Project ID**：`prj_4b22a59d874198bd` ／ **Workspace ID**：`wks_508708bd7a5587f2`
- **デプロイ**：Cloudflare Pages `kyoninka-madoguchi`（Git連携・`main` push で自動本番デプロイ）
- **D1**：`kyoninka-madoguchi-db`（`b15e5af2-2615-4da7-bb43-a476c2fa2874`・schema 適用済み）
- **技術スタック**：Astro `^5.17.1` / Tailwind CSS `^4.1.18` / `@astrojs/sitemap` / Pages Functions + D1

## 現在地（2026-12-07）
- 無料ツール3本稼働（トップ3タブ：建設業許可30秒診断／産廃複数県試算／都道府県窓口検索、`/tools/gyoshu-checker/`）。
- 都道府県DB：47枠中 **18都道府県公開**（北海道・宮城・茨城・栃木・群馬・埼玉・千葉・東京・神奈川・新潟・長野・静岡・愛知・京都・大阪・兵庫・広島・福岡）、残り29県は `draft`。
- ガイド記事4本。共通インライン強調（`src/lib/inline-markup.ts`）と枠付きリスト（`bullets` / `list`）に対応済み。
- `scripts/check-build.mjs` で内部用語0件・未展開強調記法0件をアサート。

## 次にやるタスク
1. 残り29県の一次情報調査（`docs/PREFECTURE-RESEARCH-CHECKLIST.md`）と順次公開。
2. ガイド4本を最新ブループリント基準（実SERPゲート、`==`/`!!`/`**` 強調、枠付きリスト、`yomiyasu` 推敲）へアップグレード。
3. GA4 測定ID（`src/lib/site.ts` の `gaMeasurementId`）と問い合わせ通知 `WEBHOOK_URL` の設定確認。
4. 行政書士向け地域スポンサー枠の営業と `public/_redirects`（`/go/*` は現在 `/contact/` への暫定302）の実URL切替。
