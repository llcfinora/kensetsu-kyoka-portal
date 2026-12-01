-- 許認可の窓口 Cloudflare D1 スキーマ
-- 適用コマンド:
--   npx wrangler d1 execute kyoninka-madoguchi-db --local --file=./db/schema.sql
--   npx wrangler d1 execute kyoninka-madoguchi-db --remote --file=./db/schema.sql

-- 1. 問い合わせ・直リード管理テーブル
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  menus TEXT NOT NULL,           -- JSON配列（例: ["new-governor","check"]）
  company TEXT DEFAULT '',
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  prefecture TEXT NOT NULL,
  body TEXT DEFAULT '',
  sim_summary TEXT DEFAULT '',   -- 30秒診断ツールからの引き継ぎ内容
  source_path TEXT DEFAULT '',   -- 遷移元ページURLパス
  status TEXT NOT NULL DEFAULT 'new' -- new / contacted / delivered / closed
);

CREATE INDEX IF NOT EXISTS idx_leads_prefecture ON leads(prefecture);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);

-- 2. 無料ツール匿名利用ログ（都道府県別・営業資料用）
CREATE TABLE IF NOT EXISTS sim_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  tool_type TEXT NOT NULL,       -- permit / sanpai / gyoshu
  prefecture TEXT DEFAULT '',
  permit_type TEXT DEFAULT '',
  support TEXT DEFAULT '',       -- pro / self
  page_path TEXT DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_sim_logs_pref ON sim_logs(prefecture, created_at);
CREATE INDEX IF NOT EXISTS idx_sim_logs_tool ON sim_logs(tool_type, created_at);

-- =====================================================================
-- 営業資料用・集計クエリ例（直近30日の都道府県別ツール実行数）
-- =====================================================================
-- SELECT
--   COALESCE(NULLIF(prefecture, ''), '全国/未指定') AS area,
--   COUNT(*) AS runs,
--   SUM(CASE WHEN support = 'pro' THEN 1 ELSE 0 END) AS pro_intent
-- FROM sim_logs
-- WHERE created_at >= datetime('now', '-30 days')
-- GROUP BY area
-- ORDER BY runs DESC;
