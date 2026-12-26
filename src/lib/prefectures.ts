import rawData from '../data/prefectures.json';
import rawSponsors from '../data/sponsors.json';

/** 一次資料の出典（label は読者に見せる資料名、url は公式ページ） */
export interface SourceLink {
  label: string;
  url: string;
}

/** 書面の提出先：本庁一本化／出先機関（土木事務所・振興局等）／申請区分・地域で分岐 */
export type RoutingType = 'central' | 'branch' | 'split';
/** 紙の許可申請書の郵送：可／申請区分により可／不可（原則不可を含む）／公式案内に明記なし */
export type MailPolicy = 'allowed' | 'partial' | 'not_allowed' | 'unstated';
/** 建設業許可窓口の予約：予約制／申請区分・事務所により予約制／予約不要 */
export type Reservation = 'required' | 'partial' | 'not_required';
/** 収入証紙：廃止済み／廃止・移行予定／継続 */
export type StampStatus = 'abolished' | 'scheduled' | 'active';

/** 産廃収集運搬業（普通・積替え保管なし）の新規許可。公式案内で確認できた県だけ持つ */
export interface SanpaiInfo {
  fee_new: string;
  department: string;
  /** required＝来所・持参は予約制／contact＝申請前に連絡・協議が必要 */
  reservation?: 'required' | 'contact';
  apply_note: string;
  official_url: string;
  verified_date: string;
}

export interface PermitPrefecture {
  prefecture: string;
  pref_kana: string;
  pref_slug: string;
  region: string;
  status: 'published' | 'draft';
  verified_date: string;
  department: string;
  address: string;
  hours: string;
  phone: string;
  fee_new: string;
  fee_renew: string;
  electronic_apply: string;
  apply_method: string;
  official_url: string;
  guidebook_url: string;
  form_url: string;
  local_note: string;

  // ---- 構造化フィールド（任意。公式案内に明記がある県だけ値を持つ。ページは値がある欄だけ描画する） ----
  routing_type?: RoutingType;
  /** 書面の提出先（本庁か、出先の土木事務所・振興局か） */
  submission_routing?: string;
  mail_policy?: MailPolicy;
  reservation?: Reservation;
  /** 予約の中身（どの申請・どの窓口で予約が要るか） */
  reservation_note?: string;
  /** JCIP の対象範囲（partial＝一部の申請区分が対象外） */
  jcip_scope?: 'full' | 'partial';
  /** 書面の提出部数（正本・副本） */
  copies_rule?: string;
  /** 標準処理期間（例：「受付から30日（土日祝日を除く）」） */
  standard_processing_days?: string;
  /** 手数料の納付方法（電子納付・キャッシュレス・納付書など） */
  payment_methods?: string | string[];
  /** 収入証紙の状況：廃止済み／廃止・移行予定／継続（2026-12-26 に47都道府県を調査） */
  stamp_status?: StampStatus;
  /** 収入証紙の販売終了・利用終了の時期（公式案内の表記どおりの文章） */
  stamp_abolished_date?: string;
  /** 収入証紙をいま使えるか（利用可／利用終了／購入済み分のみ利用可） */
  stamp_use_status?: string;
  /** 手数料の納付方法の根拠ページ */
  payment_source_url?: string;
  /** 収入証紙の廃止・継続の根拠ページ */
  stamp_source_url?: string;
  /** 納付方法・収入証紙の調査で確認した一次資料 */
  stamp_sources?: SourceLink[];
  /** 納付方法・収入証紙の確認日 */
  stamp_verified_date?: string;
  /** 書面の提出先と提出方法の詳細（12都府県） */
  submission_detail?: string;
  /** 常勤性・専任性の確認資料 */
  fulltime_confirm_docs?: string | string[];
  /** その県だけの運用ルール */
  local_unique_rules?: string | string[];
  /** 構造化フィールドの確認日（未指定なら verified_date） */
  deep_verified_date?: string;
  /** 構造化フィールドの一次資料 */
  deep_sources?: SourceLink[];
  sanpai?: SanpaiInfo;
}

export interface RegionalSponsor {
  pref_slug: string;
  active: boolean;
  office_name: string;
  area_label: string;
  catchphrase: string;
  fee_guide: string;
  cta_url: string;
  cta_label: string;
}

const isConfirmed = (v?: string) =>
  Boolean(v?.trim() && !/要確認|公式HPに明記なし/.test(v));

export const allPrefectures: PermitPrefecture[] = rawData as PermitPrefecture[];

export const publishedPrefectures: PermitPrefecture[] = allPrefectures.filter(
  (p) =>
    p.status === 'published' &&
    isConfirmed(p.fee_new) &&
    isConfirmed(p.electronic_apply) &&
    isConfirmed(p.department) &&
    isConfirmed(p.official_url)
);

export const draftPrefectures: PermitPrefecture[] = allPrefectures.filter(
  (p) => !publishedPrefectures.some((pub) => pub.pref_slug === p.pref_slug)
);

export function getPrefectureBySlug(slug: string): PermitPrefecture | undefined {
  return publishedPrefectures.find((p) => p.pref_slug === slug);
}

export function getRelatedPrefectures(current: PermitPrefecture, limit = 6): PermitPrefecture[] {
  const sameRegion = publishedPrefectures.filter(
    (p) => p.region === current.region && p.pref_slug !== current.pref_slug
  );
  const others = publishedPrefectures.filter(
    (p) => p.region !== current.region && p.pref_slug !== current.pref_slug
  );
  return [...sameRegion, ...others].slice(0, limit);
}

export function getSponsorByPrefSlug(slug: string): RegionalSponsor | undefined {
  return (rawSponsors as RegionalSponsor[]).find((s) => s.pref_slug === slug && s.active);
}

// ---------------------------------------------------------------------------
// 表示用ラベル・集計ヘルパー（県ページ・横断比較ハブで共通利用）
// ---------------------------------------------------------------------------

export const REGION_ORDER = ['北海道・東北', '関東', '中部', '近畿', '中国・四国', '九州・沖縄'] as const;

export const ROUTING_LABEL: Record<RoutingType, string> = {
  central: '本庁で一括受付',
  branch: '管轄の出先機関へ提出',
  split: '申請区分・地域で提出先が分かれる',
};

export const MAIL_LABEL: Record<MailPolicy, string> = {
  allowed: '郵送できる',
  partial: '申請区分により郵送できる',
  not_allowed: '郵送できない',
  unstated: '郵送の可否は公式案内に記載なし',
};

/** 比較表のチップなど短い表示用 */
export const MAIL_SHORT: Record<MailPolicy, string> = {
  allowed: '郵送可',
  partial: '一部のみ郵送可',
  not_allowed: '郵送不可',
  unstated: '郵送の記載なし',
};

export const RESERVATION_LABEL: Record<Reservation, string> = {
  required: '窓口は予約制',
  partial: '申請区分・事務所により予約制',
  not_required: '予約不要',
};

export const SANPAI_RESERVATION_LABEL: Record<NonNullable<SanpaiInfo['reservation']>, string> = {
  required: '来所・持参は予約制',
  contact: '申請前に連絡・協議が必要',
};

/** 文字列または配列のフィールドを配列にそろえる */
export function toList(v?: string | string[]): string[] {
  if (!v) return [];
  return (Array.isArray(v) ? v : [v]).map((s) => s.trim()).filter(Boolean);
}

/** 句点で終わる文章型の値から末尾の句点を落とす */
export const trimEnd = (v: string) => v.trim().replace(/[。．]+$/, '');

/** 最初の1文だけを返す（比較表の要約用） */
export function firstSentence(v: string): string {
  const m = v.trim().match(/^[^。]+。?/);
  return m ? m[0] : v.trim();
}

/** YYYY-MM-DD → 2026年3月31日（形式が違う値はそのまま返す） */
export function formatJaDate(v: string): string {
  const m = v.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  return m ? `${m[1]}年${Number(m[2])}月${Number(m[3])}日` : v.trim();
}

/** 「90,000円（…）」から円の数値を取り出す */
export function parseYen(v: string): number | undefined {
  const m = v.replace(/,/g, '').match(/(\d+)\s*円/);
  return m ? Number(m[1]) : undefined;
}

const man = (yen: number) => {
  const v = yen / 10000;
  return Number.isInteger(v) ? `${v}` : v.toFixed(1);
};
const range = (lo: number, hi: number) => (lo === hi ? `${lo}万円` : `${lo}万〜${hi}万円`);

export interface CostRow {
  key: string;
  label: string;
  note: string;
  legalFee: string;
  proFee: string;
  extra: string;
  total: string;
}

/**
 * 申請区分別の総額早見表。
 * 法定手数料は県DB（fee_new / fee_renew）から、行政書士報酬・実費は無料診断ツール（permit-simulator / sanpai-simulator）
 * とガイド「建設業許可の費用相場と内訳」と同じ相場レンジを使う（ツールと表で金額がずれないよう一元化）。
 */
export function buildCostRows(pref: PermitPrefecture): CostRow[] {
  const feeNew = parseYen(pref.fee_new) ?? 90000;
  const feeRenew = parseYen(pref.fee_renew) ?? 50000;
  const DOCS = 1; // 証明書類の実費 約1万円
  const n = Number(man(feeNew));
  const r = Number(man(feeRenew));
  const SANPAI_FEE = 8.1;
  const SANPAI_COURSE = 4.9;
  const sanpaiLabel = pref.sanpai ? `${pref.sanpai.fee_new}` : '81,000円（標準額）';
  return [
    {
      key: 'new',
      label: '知事許可・一般 新規',
      note: '初めて許可を取る場合（何業種でも同額）',
      legalFee: `${feeNew.toLocaleString('ja-JP')}円`,
      proFee: '12万〜20万円',
      extra: '約1万円',
      total: range(n + 12 + DOCS, n + 20 + DOCS),
    },
    {
      key: 'renew',
      label: '知事許可・一般 更新',
      note: '5年ごと。有効期限の30日前までに申請',
      legalFee: `${feeRenew.toLocaleString('ja-JP')}円`,
      proFee: '5万〜10万円',
      extra: '約1万円',
      total: range(r + 5 + DOCS, r + 10 + DOCS),
    },
    {
      key: 'add',
      label: '業種追加',
      note: '許可業種を後から増やす場合',
      legalFee: `${feeRenew.toLocaleString('ja-JP')}円`,
      proFee: '7万〜13万円',
      extra: '約1万円',
      total: range(r + 7 + DOCS, r + 13 + DOCS),
    },
    {
      key: 'hantoku',
      label: '般・特新規',
      note: '一般の許可業者が特定を取る場合など',
      legalFee: `${feeNew.toLocaleString('ja-JP')}円`,
      proFee: '17万〜30万円',
      extra: '約1万円',
      total: range(n + 17 + DOCS, n + 30 + DOCS),
    },
    {
      key: 'kessan',
      label: '決算変更届',
      note: '毎事業年度終了後4カ月以内',
      legalFee: '0円',
      proFee: '3万〜5万円',
      extra: '—',
      total: '3万〜5万円（毎年）',
    },
    {
      key: 'sanpai',
      label: '産廃収集運搬業 新規',
      note: '1自治体・積替え保管なし',
      legalFee: sanpaiLabel,
      proFee: '9万〜14万円',
      extra: `講習会 約${SANPAI_COURSE}万円`,
      total: range(
        Math.round((SANPAI_FEE + SANPAI_COURSE + 9) * 10) / 10,
        Math.round((SANPAI_FEE + SANPAI_COURSE + 14) * 10) / 10
      ),
    },
  ];
}

/** 文章を句点ごとの配列にする（1文＝1項目で読ませる） */
export function splitSentences(v?: string | string[]): string[] {
  return toList(v).flatMap((s) => s.split(/(?<=。)/).map((x) => x.trim()).filter(Boolean));
}

/** 構造化フィールドのうち「ローカル運用」欄に出す項目（値がある行だけ返す） */
export function buildLocalRuleRows(pref: PermitPrefecture): { label: string; items: string[] }[] {
  const rows: { label: string; items: string[] }[] = [
    { label: '書面の提出先と提出方法', items: splitSentences(pref.submission_detail) },
    { label: '提出部数', items: splitSentences(pref.copies_rule) },
    { label: '標準処理期間', items: splitSentences(pref.standard_processing_days) },
    { label: '常勤性の確認資料', items: splitSentences(pref.fulltime_confirm_docs) },
  ];
  return rows.filter((r) => r.items.length > 0);
}

// ---------------------------------------------------------------------------
// 収入証紙・手数料の納付方法（県ページ・手数料ハブで共通利用）
// ---------------------------------------------------------------------------

export const STAMP_ORDER: StampStatus[] = ['abolished', 'scheduled', 'active'];

/** 比較表のチップなど短い表示用 */
export const STAMP_SHORT: Record<StampStatus, string> = {
  abolished: '廃止済',
  scheduled: '移行予定',
  active: '継続',
};

export const STAMP_LABEL: Record<StampStatus, string> = {
  abolished: '収入証紙は廃止済み',
  scheduled: '収入証紙は廃止予定（移行期間中）',
  active: '収入証紙を引き続き使用',
};

export const STAMP_TONE: Record<StampStatus, 'ok' | 'mid' | 'plain'> = {
  abolished: 'ok',
  scheduled: 'mid',
  active: 'plain',
};

/** 手数料ハブ・県ページで共通の「証紙の状況」1文 */
export function stampSentence(pref: PermitPrefecture): string {
  const P = pref.prefecture;
  switch (pref.stamp_status) {
    case 'abolished':
      if (pref.stamp_use_status === '購入済み分のみ利用可') {
        return `${P}の収入証紙は販売が終わっており、手数料は原則として証紙以外の方法で納めます（購入済みの証紙だけは期限まで使えます）。時期は「${trimEnd(pref.stamp_abolished_date ?? '')}」です。`;
      }
      return `${P}の収入証紙は廃止されており、建設業許可の手数料は証紙以外の方法で納めます。時期は「${trimEnd(pref.stamp_abolished_date ?? '')}」です。`;
    case 'scheduled':
      return `${P}の収入証紙は廃止が予定されており、それまでは証紙も使えます。時期は「${trimEnd(pref.stamp_abolished_date ?? '')}」と案内されています。`;
    case 'active':
      return `${P}では、建設業許可の手数料に収入証紙を引き続き使えます（2026年12月時点で廃止日は示されていません）。`;
    default:
      return '';
  }
}
