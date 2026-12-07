# AGENTS.md — 許認可の窓口（kensetsu-kyoka-portal）

Follow [CLAUDE.md](CLAUDE.md) and [LEARNINGS.md](LEARNINGS.md) as the authoritative repository rules, alongside the global skills `first-principles-seo` (`references/writing-house-rules.md`), `pseo-tool-media-blueprint`, `seo`, and `yomiyasu` (`run-yomiyasu-article.ps1`).

- Production: brand `許認可の窓口`, domain `https://kyoninka-madoguchi.com`, prefecture route `/kensetsu/{pref_slug}/`, Cloudflare Pages project `kyoninka-madoguchi` (Git-connected: push to `main` deploys), D1 `kyoninka-madoguchi-db`. Never revert to the old placeholders (`kensetsu-kyoka-navi.com`, `/prefectures/`, `kensetsu-kyoka-db`).
- Verify all prefecture manual/guideline URLs over `https://` (HTTP 200) and never redistribute official PDF/Word files locally.
- Keep records with unconfirmed required fields in `status: "draft"`, never output internal maker terms (`公開ゲート`, `推測ラベル`, `誠実ラベル`, `保留一覧`, `保留理由`, `要確認`), and run `npm.cmd run check` + `check-seo-health.mjs dist https://kyoninka-madoguchi.com` after changes.
