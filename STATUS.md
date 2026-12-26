# Project Status（許認可の窓口 / kensetsu-kyoka-portal）

- **サイト**：許認可の窓口 — `https://kyoninka-madoguchi.com/`
- **ジャンル**：建設業許可＋産廃収集運搬業許可（B2B許認可 診断ツール × 都道府県窓口DB × 士業リード獲得）
- **リポジトリ**：`C:\Users\Aoto\.gemini\antigravity\scratch\kensetsu-kyoka-portal`（GitHub `llcfinora/kensetsu-kyoka-portal`）
- **Paseo Project ID**：`prj_4b22a59d874198bd` ／ **Workspace ID**：`wks_508708bd7a5587f2`
- **デプロイ**：Cloudflare Pages `kyoninka-madoguchi`（Git連携・`main` push で自動本番デプロイ）
- **D1**：`kyoninka-madoguchi-db`（`b15e5af2-2615-4da7-bb43-a476c2fa2874`・schema 適用済み）
- **技術スタック**：Astro `^5.17.1` / Tailwind CSS `^4.1.18` / `@astrojs/sitemap` / Pages Functions + D1

## 現在地（2026-12-26）
- 2026-12-26 Phase 1＋2 を本番反映：公開URL 69件（`/kensetsu/` 45件＋比較ハブ2件＋ガイド14本＋固定8件）＋`404.html`。
- 比較ハブ：`/kensetsu/hikaku-jcip/`（JCIP・郵送・窓口予約・提出先）と `/kensetsu/hikaku-tesuryo/`（47都道府県の収入証紙廃止状況・納付方法。廃止済21・移行予定12・継続14）。トップ・フッター・全県ページ・ガイドから導線あり。
- 県ページ：全45県に「手数料の納め方（収入証紙の状況・納付方法・根拠URL）」欄と証紙FAQ。滋賀・長野・熊本・茨城・群馬・東京・大阪・神奈川・愛知・福岡・埼玉・千葉の12都府県は提出先・部数・標準処理期間・常勤性・独自ルール・一次資料と専用FAQまで掲載（本文4,600〜5,100字）。
- ガイド14本（Neon 執筆10本を一次資料に合わせて修正のうえ追加）。`/guides/` は5章の章立て＋ItemList。
- 検証：`npm.cmd run check` ✅／`check-seo-health.mjs --strict-house-rules` PASS 0件／Playwright 69ページ×3幅 NG 0・JSエラー0。

## 前回の状況（2026-12-08）
- 無料ツール3本稼働（トップ3タブ：建設業許可30秒診断／産廃複数県試算／都道府県窓口検索、`/tools/gyoshu-checker/`）。
- 都道府県DB：**45都道府県公開（残り岩手・高知2県はJCIP明記なしのためdraft）**。2026-12-08 に第3弾21県（青森・秋田・山形・富山・石川・福井・山梨・奈良・和歌山・鳥取・島根・山口・徳島・香川・愛媛・佐賀・長崎・大分・宮崎・鹿児島・沖縄）を `research-master/kyoninka/prefectures_all47_master.json` の一次確認データから公開。公開URLは57件（`/kensetsu/` 45件＋固定12件）＋`404.html`。
- 2026-12-07 外部リンク総点検：公開18都府県の外部URLを全件GETし、404・名前解決失敗だった9都道府県（北海道・宮城・千葉・東京・神奈川・愛知・京都・大阪・兵庫）24欄を公式のHTTPS 200ページへ差し替え。
- soft 404 解消：`src/pages/404.astro`（noindex・canonicalなし・`/`・`/tools/`・`/guides/` への導線）を追加し、サイトマップから除外。未存在URLは Cloudflare Pages が HTTP 404 を返す。
- ガイド記事4本。共通インライン強調（`src/lib/inline-markup.ts`）と枠付きリスト（`bullets` / `list`）に対応済み。2026-12-07 に `カ月` 表記統一・同一文末3連続の解消・`==`/`!!`/`**` 強調と項目ラベル付きリストを付与し、`check-seo-health.mjs --strict-house-rules` は警告0件。
- `scripts/check-build.mjs` で内部用語0件・未展開強調記法0件に加え、`dist/404.html` の存在・noindex・canonicalなし・サイトマップ非掲載をアサート（公開URL 57件＋404）。

## 次にやるタスク
1. 岩手・高知の2県で知事許可のJCIP対応が公式HPに明記されたかを定期的に再確認し、明記され次第公開（`docs/PREFECTURE-RESEARCH-CHECKLIST.md`）。
2. ガイド4本を最新ブループリント基準（実SERPゲート、`==`/`!!`/`**` 強調、枠付きリスト、`yomiyasu` 推敲）へアップグレード。
3. GA4 測定ID（`src/lib/site.ts` の `gaMeasurementId`）と問い合わせ通知 `WEBHOOK_URL` の設定確認。
4. 行政書士向け地域スポンサー枠の営業と `public/_redirects`（`/go/*` は現在 `/contact/` への暫定302）の実URL切替。
