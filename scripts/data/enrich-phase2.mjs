// Phase 2（2026-12-26）：一次調査データ（research-master/kyoninka/dec26_stamps_and_12prefs.json）を prefectures.json に統合する。
//   - stamp_survey（47都道府県）：収入証紙の廃止状況・手数料の納付方法・根拠URL。draft の岩手・高知も比較ハブ用に持つ（県ページは出力しない）
//   - deep_12prefs（12都府県）：提出先の詳細・部数・標準処理期間・常勤性の確認資料・独自ルール・一次資料
// 調査メモ（note）は制作者向けの文面のため読者には出さず、出典名は URL とメモの種類から読者向けの資料名を組み立てる。
// 実行：node scripts/data/enrich-phase2.mjs <dec26_stamps_and_12prefs.json>（何度実行しても同じ結果になる）
import { readFile, writeFile } from 'node:fs/promises';

const FILE = 'src/data/prefectures.json';
const [dec26Path] = process.argv.slice(2);
const raw = await readFile(FILE, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
const prefs = JSON.parse(raw);
const dec26 = JSON.parse(await readFile(dec26Path, 'utf8'));

const FORBIDDEN = /要確認|公式HPに明記なし|公開ゲート|推測ラベル|誠実ラベル|保留一覧|保留理由/;
const assertClean = (slug, field, v) => {
  const s = JSON.stringify(v);
  if (FORBIDDEN.test(s)) throw new Error(`${slug}.${field} に公開できない語が含まれています: ${s.match(FORBIDDEN)[0]}`);
};

/** 調査メモの種類から読者向けの資料名を作る（メモ本文は出さない） */
function sourceLabel(pref, url, note, { paymentUrl, stampUrl } = {}) {
  const P = pref.prefecture;
  const head = note.slice(0, 16);
  const GUIDE = /手引|しおり|てびき|マニュアル/;
  if (url === stampUrl && url === paymentUrl) return `${P}の手数料の納付方法と収入証紙の取扱い`;
  if (url === stampUrl) return pref.stamp_status === 'active' ? `${P}の収入証紙に関する案内` : `${P}の収入証紙の販売・利用終了に関する案内`;
  if (url === paymentUrl) return `${P}の建設業許可 手数料の納付方法`;
  // メモの冒頭近くに資料名（「…」）があればそれを使う
  const q = note.match(/「([^」]{4,40})」/);
  if (q && q.index <= 24) {
    const title = q[1].replace(new RegExp('^' + P), '').replace(/^[0-9０-９]+[.．]s*/, '');
    return `${P}「${title}」`;
  }
  if (/県報|公報/.test(head)) return `${P}の公報（収入証紙の廃止条例）`;
  if (GUIDE.test(head) || /^令和d+年度/.test(note) || /tebiki|shiori/i.test(url)) {
    return /電子申請/.test(head) ? `${P}の電子申請の手引き` : `${P}の建設業許可 申請の手引き`;
  }
  if (/電子申請|電子納付|JCIP/.test(head)) return `${P}の電子申請・電子納付の案内`;
  if (/証紙/.test(note) && /販売|使用|利用|廃止|売りさばき|購入場所/.test(note)) return `${P}の収入証紙に関する案内`;
  if (/条例/.test(note)) return `${P}の手数料条例`;
  if (/標準処理期間|審査基準|行政手続/.test(note)) return `${P}の標準処理期間`;
  if (/電子申請|JCIP|電子納付|オンライン納付/.test(note)) return `${P}の電子申請・電子納付の案内`;
  if (/キャッシュレス|POS/.test(note)) return `${P}のキャッシュレス納付の案内`;
  if (/Q&A/.test(note)) return `${P}の建設業許可Q&A`;
  if (/常勤|健康保険/.test(note) || /joukin/i.test(url)) return `${P}の常勤性の確認資料`;
  if (/郵送/.test(note)) return `${P}の郵送申請の案内`;
  if (/手数料/.test(note)) return `${P}の建設業許可 申請手数料の案内`;
  if (GUIDE.test(note)) return `${P}の建設業許可 申請の手引き`;
  return `${P}の建設業許可に関する公式案内`;
}

/** 同じ資料名が続くときは（2）（3）を付けて区別する */
function numberDuplicates(list) {
  const count = {};
  for (const s of list) count[s.label] = (count[s.label] ?? 0) + 1;
  const seen = {};
  return list.map((s) => {
    if (count[s.label] < 2) return s;
    seen[s.label] = (seen[s.label] ?? 0) + 1;
    return seen[s.label] === 1 ? s : { ...s, label: `${s.label}（${seen[s.label]}）` };
  });
}

const bySlug = Object.fromEntries(prefs.map((p) => [p.pref_slug, p]));

// ---- 1. 収入証紙・納付方法（47都道府県） ----
const STATUS = new Set(['abolished', 'scheduled', 'active']);
for (const s of dec26.stamp_survey) {
  const p = bySlug[s.pref_slug];
  if (!p) throw new Error(`prefectures.json に ${s.pref_slug} がありません`);
  if (!STATUS.has(s.stamp_status)) throw new Error(`${s.pref_slug} の stamp_status が不正です: ${s.stamp_status}`);
  p.stamp_status = s.stamp_status;
  if (s.stamp_abolished_date) p.stamp_abolished_date = s.stamp_abolished_date;
  else delete p.stamp_abolished_date;
  p.stamp_use_status = s.stamp_use_status;
  p.payment_methods = s.payment_methods;
  p.payment_source_url = s.payment_source_url;
  p.stamp_source_url = s.stamp_source_url;
  const ctx = { paymentUrl: s.payment_source_url, stampUrl: s.stamp_source_url };
  const seen = new Set();
  p.stamp_sources = numberDuplicates(
    s.sources
      .filter((x) => !seen.has(x.url) && seen.add(x.url))
      .map((x) => ({ label: sourceLabel(p, x.url, x.note, ctx), url: x.url }))
  );
  p.stamp_verified_date = s.verified_date;
  for (const f of ['stamp_abolished_date', 'stamp_use_status', 'payment_methods', 'stamp_sources']) assertClean(s.pref_slug, f, p[f]);
  for (const u of [p.payment_source_url, p.stamp_source_url, ...p.stamp_sources.map((x) => x.url)]) {
    if (!/^https:\/\//.test(u)) throw new Error(`${s.pref_slug} に https 以外のURLがあります: ${u}`);
  }
}

// ---- 2. 12都府県の詳細 ----
for (const d of dec26.deep_12prefs) {
  const p = bySlug[d.pref_slug];
  if (!p) throw new Error(`prefectures.json に ${d.pref_slug} がありません`);
  if (p.status !== 'published') throw new Error(`${d.pref_slug} は公開県ではありません`);
  p.submission_detail = d.submission_routing;
  p.copies_rule = d.copies_rule;
  p.standard_processing_days = d.standard_processing_days;
  p.fulltime_confirm_docs = d.fulltime_confirm_docs;
  p.local_unique_rules = d.local_unique_rules;
  p.deep_verified_date = d.verified_date;
  const stamp = dec26.stamp_survey.find((s) => s.pref_slug === d.pref_slug);
  const ctx = { paymentUrl: stamp?.payment_source_url, stampUrl: stamp?.stamp_source_url };
  const seen = new Set();
  p.deep_sources = numberDuplicates(
    d.sources
      .filter((x) => !seen.has(x.url) && seen.add(x.url))
      .map((x) => ({ label: sourceLabel(p, x.url, x.note, ctx), url: x.url }))
  );
  for (const f of ['submission_detail', 'copies_rule', 'standard_processing_days', 'fulltime_confirm_docs', 'local_unique_rules', 'deep_sources']) {
    assertClean(d.pref_slug, f, p[f]);
  }
}

await writeFile(FILE, JSON.stringify(prefs, null, 2).replace(/\n/g, eol) + eol, 'utf8');
const count = (st) => prefs.filter((p) => p.stamp_status === st).length;
console.log(
  `stamp: abolished ${count('abolished')} / scheduled ${count('scheduled')} / active ${count('active')}（計 ${prefs.filter((p) => p.stamp_status).length}）・deep ${prefs.filter((p) => p.deep_sources).length} 都府県`
);
