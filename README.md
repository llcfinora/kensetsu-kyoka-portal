# 許認可の窓口（kensetsu-kyoka-portal）

pSEO（都道府県一次DB）× 無料診断ツール3本 × 専門ガイド記事で構成された、建設業許可・産廃収集運搬業許可のB2Bポータルサイトです。
Cloudflare Pages ＋ Pages Functions ＋ D1 で **月額0円** から運用・リード獲得できます。

## 主な実装機能
- **無料診断ツール3本**（診断結果を相談フォームへ自動引き継ぎ＋D1匿名ログ集計）
  1. 建設業許可 要件・費用30秒診断（`/` のタブ1）
  2. 産廃収集運搬業 複数県申請・費用シミュレーター（`/` のタブ2、`/tools/sanpai-cost/`）
  3. 建設業29業種・保有国家資格チェッカー（`/tools/gyoshu-checker/`）
- **都道府県別 建設業許可DB**（`/kensetsu/{pref_slug}/`）
  - 45都道府県公開（残り岩手・高知2県はJCIP明記なしのためdraft）
  - 都道府県独占スポンサー枠（`src/data/sponsors.json`）対応
- **実務ガイド記事4本**（`/guides/{slug}/`）
  - 費用相場・5つの要件・必要書類とJCIP電子申請・産廃許可の費用と要件
- **Cloudflare D1 リード獲得＆Webhook通知**（`functions/api/contact.ts`, `functions/api/log-sim.ts`）

## クイックスタート
```bash
npm.cmd install
npm.cmd run dev     # http://localhost:4321
npm.cmd run check   # ビルド＋自動検証
```

運用・移行・営業・広告テストの詳細は以下を参照してください：
- `CLAUDE.md` — Claude / Claude Code 運用マスター指示書
- `docs/HANDOFF-AND-SETUP.md` — 移行手順・ユーザー準備物・本番デプロイ手順
- `docs/SALES-AND-ADS-PLAYBOOK.md` — 行政書士直営業＆日予算1,000円検索広告テスト手順
- `docs/PREFECTURE-RESEARCH-CHECKLIST.md` — 都道府県DBの公開状況と残り2県（岩手・高知）のチェックリスト
