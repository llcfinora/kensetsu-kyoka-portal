// Phase 1（2026-12-26）：prefectures.json へ構造化フィールドを追加する一回限りの移行スクリプト。
// 値はすべて、次の一次確認記録に書かれた内容だけから起こしている（推測で埋めた欄はない）。
//   - 既存の prefectures.json の department / apply_method / hours / local_note（各県の公式HPで 2026-12-07 前後に確認済み）
//   - research-master/kyoninka/batch3a_12prefs_sources.md・batch3b_11prefs_sources.md
//     （産廃収集運搬業の担当課・予約・提出方法・案内URL。掲載URLはすべて HTTPS GET 200 を 2026-12-07 に確認）
// 明記のない県は欄自体を作らない（ページ側は欄がある県だけ表示する）。
// 実行：node scripts/data/enrich-phase1.mjs
import { readFile, writeFile } from 'node:fs/promises';

const FILE = 'src/data/prefectures.json';
const prefs = JSON.parse(await readFile(FILE, 'utf8'));

// 書面の提出先。central＝本庁（または本庁の分室）に一本化／branch＝出先機関（土木事務所・振興局等）／split＝申請区分や地域で分岐
const routing = {
  hokkaido: ['branch', '主たる営業所の所在地を管轄する総合振興局・振興局（全14振興局）'],
  aomori: ['branch', '主たる営業所を所管する県土整備事務所建設管理課（県内6地区）'],
  miyagi: ['branch', '主たる営業所を管轄する5つの土木事務所（仙台・大河原・北部・東部・気仙沼）'],
  akita: ['branch', '主たる営業所を管轄する地域振興局総務企画部総務経理課'],
  yamagata: ['branch', '主たる営業所を管轄する総合支庁の建設総務課'],
  fukushima: ['branch', '主たる営業所を管轄する建設事務所'],
  ibaraki: ['branch', '主たる営業所を管轄する土木事務所総務課（水戸・土浦・常陸大宮・潮来・筑西）'],
  tochigi: ['branch', '主たる営業所を管轄する各土木事務所総務課（県庁の監理課は提出先ではありません）'],
  gunma: ['central', '県庁の建設企画課建設業対策室'],
  saitama: ['central', '埼玉県庁第2庁舎3階の建設管理課分室'],
  chiba: ['branch', '主たる営業所を管轄する各土木事務所'],
  tokyo: ['central', '都庁の都市整備局市街地建築部建設業課'],
  kanagawa: ['central', '横浜駅西口のかながわ県民センター4階（建設業課）'],
  niigata: ['central', '県庁の土木部監理課建設業室（地域振興局では受け付けていません）'],
  toyama: ['branch', '新川・富山・高岡・砺波の各土木センター企画管理課業務班'],
  ishikawa: ['branch', '主たる営業所の所在地を所管する土木総合事務所'],
  fukui: ['branch', '福井・三国・奥越・丹南・敦賀・小浜の各土木事務所総務課'],
  yamanashi: ['central', '県庁北別館3階の建設業対策室'],
  nagano: ['central', '県庁の建設政策課建設業担当（建設事務所では書類を受け取りません）'],
  gifu: ['branch', '主たる営業所を管轄する土木事務所総務課'],
  shizuoka: ['central', '静岡県庁本館2階の建設業課'],
  aichi: ['split', '名古屋市内は県庁自治センター2階、名古屋市外は管轄の建設事務所'],
  mie: ['branch', '主たる営業所を管轄する建設事務所総務課'],
  shiga: ['central', '県庁の監理課'],
  kyoto: ['branch', '主たる営業所を管轄する各土木事務所'],
  osaka: ['central', '咲洲庁舎（コスモタワー）1階の建設業許可窓口'],
  hyogo: ['branch', '本店所在地を管轄する県内9カ所の土木事務所（本庁舎では受け付けていません）'],
  nara: ['split', '新規・業種追加等は県庁の建設産業課、更新だけの申請は管轄の土木事務所'],
  wakayama: ['branch', '本店所在地を管轄する振興局建設部等（海南工事事務所を含む）'],
  tottori: ['branch', '主たる営業所を所管する県土整備事務所・県土整備局の建設総務課'],
  shimane: ['branch', '管轄の県土整備事務所・局'],
  okayama: ['central', '県庁6階の監理課'],
  hiroshima: ['branch', '主たる営業所を管轄する各建設事務所・支所（西部・東部・北部）'],
  yamaguchi: ['branch', '主たる営業所を管轄する土木建築事務所'],
  tokushima: ['branch', '主たる営業所を管轄する県土整備事務所・支所'],
  kagawa: ['branch', '主たる営業所を管轄する土木事務所または小豆総合事務所の総務課'],
  ehime: ['branch', '主たる営業所を管轄する地方局建設部または土木事務所'],
  fukuoka: ['branch', '主たる営業所を管轄する各県土整備事務所'],
  saga: ['branch', '本店所在地を管轄する県土木事務所管理課'],
  nagasaki: ['central', '県庁の監理課（全県の書面申請を受け付け）'],
  kumamoto: ['split', '新規・更新・業種追加は県庁本館11階の監理課、事業年度終了の変更届は管轄の広域本部・地域振興局土木部'],
  oita: ['branch', '主たる営業所を管轄する土木事務所'],
  miyazaki: ['branch', '管轄の土木事務所または西臼杵支庁'],
  kagoshima: ['central', '県庁の監理課建設業許可係'],
  okinawa: ['split', '新規は県庁（宮古・八重山管内は各土木事務所）、更新・業種追加は管轄の土木事務所'],
};

// 紙の許可申請書の郵送。allowed＝可／partial＝申請区分により可／not_allowed＝不可（原則不可を含む）／unstated＝公式案内に明記なし
const mail = {
  hokkaido: 'unstated', aomori: 'allowed', miyagi: 'unstated', akita: 'unstated', yamagata: 'allowed',
  fukushima: 'allowed', ibaraki: 'partial', tochigi: 'allowed', gunma: 'allowed', saitama: 'unstated',
  chiba: 'unstated', tokyo: 'partial', kanagawa: 'unstated', niigata: 'allowed', toyama: 'partial',
  ishikawa: 'allowed', fukui: 'unstated', yamanashi: 'allowed', nagano: 'allowed', gifu: 'unstated',
  shizuoka: 'unstated', aichi: 'unstated', mie: 'unstated', shiga: 'partial', kyoto: 'unstated',
  osaka: 'unstated', hyogo: 'unstated', nara: 'not_allowed', wakayama: 'allowed', tottori: 'unstated',
  shimane: 'allowed', okayama: 'allowed', hiroshima: 'unstated', yamaguchi: 'allowed', tokushima: 'unstated',
  kagawa: 'allowed', ehime: 'unstated', fukuoka: 'partial', saga: 'not_allowed', nagasaki: 'allowed',
  kumamoto: 'unstated', oita: 'unstated', miyazaki: 'not_allowed', kagoshima: 'unstated', okinawa: 'unstated',
};

// 窓口の予約。公式案内に記載がある県だけ。required＝予約制／partial＝申請区分・事務所により予約制／not_required＝予約不要
const reservation = {
  miyagi: 'partial', // 「要予約の場合あり」
  gunma: 'not_required', // 「予約不要・受付日時限定」
  tokyo: 'partial', // 「区分により予約制」
  shiga: 'partial', // 新規・業種追加・般特新規は予約、更新だけは不要
  nara: 'required', // 本庁への書面申請は前日までに予約
  okinawa: 'partial', // 北部土木事務所は電話予約制
};

// 予約の中身（各県の apply_method / hours / local_note の記載から）
const reservationNote = {
  miyagi: '土木事務所によっては予約が必要です。受付時間と予約の要否は管轄の土木事務所に確認します',
  gunma: '窓口の受付は月・水・木曜日の決まった時間帯に限られます',
  tokyo: '申請区分によって予約制や郵送の条件があります',
  shiga: '窓口で新規・業種追加・般特新規を申請するときは予約が必要で、更新だけなら予約は不要です',
  nara: '本庁への書面申請は前日までに予約します',
  okinawa: '北部土木事務所の窓口は電話予約制です',
};

// JCIP の対象範囲。partial＝一部の申請区分が対象外
const jcipPartial = new Set(['okinawa']);

// 書面の提出部数（公式案内に明記がある県だけ）
const copies = {
  aomori: '正本1部・副本2部',
  akita: '正本1部・副本1部（自社控えが必要なら追加で用意）',
  fukushima: '事前審査用に郵送した1部が正本になります',
  tochigi: '正本1部・副本1部',
  niigata: '正本1部・副本1部（計2部）',
  kagawa: '正本1部・副本2部',
  saga: '正本1部・副本2部',
  oita: '正本はA4縦型の緑色の紙ファイルに綴じます。JCIPで申請する場合は紙の副本は不要です',
};

// 産廃収集運搬業（普通・積替え保管なし）の新規許可。batch3a / batch3b の一次確認記録から
const SANPAI_DATE = '2026-12-07';
const sanpai = {
  aomori: {
    department: '環境エネルギー部資源循環推進課（地域の窓口は地域県民局環境管理部）',
    reservation: 'required',
    apply_note: '許可申請は予約制です。県の案内で申請先を特定し、書類を持参する日時を調整します。',
    official_url: 'https://www.pref.aomori.lg.jp/soshiki/kankyo/shigen/sanpai_shorigyou.html',
  },
  akita: {
    department: '生活環境部循環型社会推進課・県の各保健所',
    reservation: 'required',
    apply_note: '来所は事前予約制で、郵送を希望する場合も事前に担当者へ連絡します。県外事業者で県内に支店等がなく積替え保管を行わない場合は、いずれの県保健所にも申請できます。',
    official_url: 'https://www.pref.akita.lg.jp/pages/archive/2681',
  },
  yamagata: {
    department: '環境エネルギー部循環型社会推進課・各総合支庁の環境課',
    reservation: 'required',
    apply_note: '来所前に電話等で予約します。県外事業者でも県内に事務所や車両の駐車場等がある場合は、その所在地を管轄する総合支庁に相談します。',
    official_url: 'https://www500.pref.yamagata.jp/050010/kurashi/kankyo/haikibutsu/shorigyousha/horigyotetsuduki2020.html',
  },
  toyama: {
    department: '環境政策課廃棄物対策係',
    apply_note: '郵送の場合は、納付前に申請書を環境政策課へ送ります。電子納付は、県の担当者から連絡を受けた後に県電子申請サービスで手続きします。',
    official_url: 'https://www.pref.toyama.jp/1705/kurashi/kankyoushizen/haikibutsu/kj00000848/kj00000848-002-01.html',
  },
  ishikawa: {
    department: '資源循環推進課',
    reservation: 'required',
    apply_note: '予約後、窓口・電子・郵送のいずれかで申請できます。電子申請は書類確認日の前日までに送信し、郵送は前日までに届くように発送します。',
    official_url: 'https://www.pref.ishikawa.lg.jp/haitai/tetsuzuki/sanpai_kyoka/shushuunpangyokyoka.html',
  },
  fukui: {
    department: '循環社会推進課・管轄の健康福祉センター',
    reservation: 'contact',
    apply_note: '申請前に健康福祉センターへ連絡します。県内に事務所がない場合は主な営業区域、積替え保管を伴う場合は施設の所在地から窓口を選びます。',
    official_url: 'https://www.pref.fukui.lg.jp/doc/junkan/kyokasyurui.html',
  },
  yamanashi: {
    department: '森林環境部環境整備課（県内に事務所・事業所〔駐車場を含む〕がある場合は管轄の林務環境事務所）',
    reservation: 'contact',
    apply_note: '県内に事業拠点がない申請者は、県のフォームで事前申込みを行います。県外から郵送する場合は、環境整備課から届く許可申請確認書を同封します。',
    official_url: 'https://www.pref.yamanashi.jp/download/kankyo-sb/index.html',
  },
  nara: {
    department: '環境森林部廃棄物対策課産業廃棄物第二係（県外・奈良市の申請者）、保健環境研究センター審査係（その他の県内市町村）',
    reservation: 'required',
    apply_note: 'いずれの窓口も事前予約制です。許可申請書は持参し、変更届は郵送でも提出できます。',
    official_url: 'https://www.pref.nara.lg.jp/n093/12648.html',
  },
  wakayama: {
    department: '循環型社会推進課（県外・和歌山市の事業者）、管轄の保健所等（その他の県内地域）',
    reservation: 'required',
    apply_note: '積替え保管を伴わない許可は、県外・和歌山市の事業者なら電子申請ができます。県庁に持参する場合は来庁予約を行います。',
    official_url: 'https://www.pref.wakayama.lg.jp/prefg/031800/032200/syu-un.html',
  },
  tottori: {
    department: '生活環境部自然共生社会局循環型社会推進課（東部）、各環境建築局環境・循環推進課（中部・西部）',
    reservation: 'contact',
    apply_note: '来所日時を申請窓口にあらかじめ伝えます。県と鳥取市は共通の手引きと様式を使い、積替え保管の有無で該当する手引きを選びます。',
    official_url: 'https://www.pref.tottori.lg.jp/273800.htm',
  },
  shimane: {
    department: '廃棄物対策課（県内に事業場等がある場合は所在地を所管する保健所）',
    reservation: 'contact',
    apply_note: '県外から本庁窓口へ持参する場合は事前に連絡します。郵送する場合は、手数料の支払いを済ませてから発送します。',
    official_url: 'https://www.pref.shimane.lg.jp/infra/kankyo/haiki/sangyo_haikibutsu/syorigyou_kannkei_tetuduki_annnai/syuuunn_kyoka_tebiki.html',
  },
  yamaguchi: {
    department: '廃棄物・リサイクル対策課（県外・下関市の事業者）、各健康福祉センター（下関市を除く県内事業者）',
    reservation: 'contact',
    apply_note: '本庁の受付は郵送が基本で、持参する場合は事前に連絡します。各健康福祉センターは持参・郵送を受け付けます。',
    official_url: 'https://www.pref.yamaguchi.lg.jp/soshiki/40/20824.html',
  },
  tokushima: {
    department: '生活環境部資源循環課審査指導担当、南部・西部環境保全室（主たる駐車場などの所在地で区分）',
    reservation: 'contact',
    apply_note: '2026年4月適用の手引きでは、簡易書留などで郵送できます。来庁する場合は事前に電話し、県内に駐車場がない県外事業者は資源循環課が担当します。',
    official_url: 'https://www.pref.tokushima.lg.jp/jigyoshanokata/kurashi/recycling/5007711/',
  },
  kagawa: {
    department: '管轄の保健福祉事務所環境管理室または小豆総合事務所環境森林課（高松市・県外の申請者は東讃保健福祉事務所）',
    reservation: 'contact',
    apply_note: '事前協議が終わってから許可を申請します。県電子申請・届出システムを使う場合も、指定の証明書原本は郵送または持参します。',
    official_url: 'https://www.pref.kagawa.lg.jp/junkan/haikibutsu/sbpliq170523090857.html',
  },
  ehime: {
    department: '循環型社会推進課（県知事許可の申請窓口は県内6カ所の保健所）',
    apply_note: '県の案内に収集運搬業の申請マニュアルがあります。積み卸しが松山市内だけの場合は、松山市長の許可が必要です。',
    official_url: 'https://www.pref.ehime.jp/page/89300.html',
  },
  saga: {
    department: '循環型社会推進課産業廃棄物担当',
    reservation: 'required',
    apply_note: '持参は電話予約制です。郵送するときは配達記録が残る方法で循環型社会推進課へ送り、許可証などの返送用レターパックを同封します。',
    official_url: 'https://www.pref.saga.lg.jp/kiji00314166/index.html',
  },
  nagasaki: {
    department: '資源循環推進課または県立保健所',
    apply_note: '県の提出先案内に従い、持参または郵送します。長崎市・佐世保市で積替え保管を行う場合は、その市の許可も確認します。',
    official_url: 'https://www.pref.nagasaki.lg.jp/bunrui/kurashi-kankyo/haikibutsu-recycle/sangyohaikibutsu/shinsei/body.html',
  },
  oita: {
    department: '循環社会推進課の所管（受付は事務所・事業場を管轄する保健所または保健部）',
    reservation: 'required',
    apply_note: '持参は電話予約制です。郵送する場合は事前審査を受け、手数料は後日届く納入通知書で納めます。県外事業者は県内のいずれの保健所にも申請できます。',
    official_url: 'https://www.pref.oita.jp/soshiki/13400/gyoukyoka2018.html',
  },
  miyazaki: {
    department: '環境森林部循環社会推進課許可・審査担当（申請先は県内の保健所）',
    reservation: 'contact',
    apply_note: '県内に事業所がある場合はその所在地の管轄保健所、県内に事業所がない新規申請者は県の一覧にあるいずれかの保健所へ事前に連絡します。対面が難しい場合は、郵送について提出先に相談します。',
    official_url: 'https://www.pref.miyazaki.lg.jp/junkansuishin/kense/shinse-todokede/page00141.html',
  },
  kagoshima: {
    department: '廃棄物・リサイクル対策課（鹿児島市内・県外の事業者）、主たる事務所・事業場を管轄する地域振興局または支庁（その他）',
    apply_note: '申請書は持参または郵送できます。手数料をオンラインで納付する場合も、申請書類は別に郵送します。',
    official_url: 'https://www.pref.kagoshima.jp/ad03/kurashi-kankyo/recycle/shinsei/tujou-syuun.html',
  },
  okinawa: {
    department: '環境部環境整備課の所管（事業場の所在地などを管轄する保健所）',
    reservation: 'contact',
    apply_note: '手引きで提出先を選び、来所時間を保健所と事前に調整します。県内に駐車場・事務所がない場合は、産廃または車両を積み卸しする港の管轄保健所が窓口です。',
    official_url: 'https://www.pref.okinawa.lg.jp/kurashikankyo/gomirecycle/1004144/1022358/1004163.html',
  },
};

for (const p of prefs) {
  const slug = p.pref_slug;
  if (routing[slug]) {
    p.routing_type = routing[slug][0];
    p.submission_routing = routing[slug][1];
  }
  if (mail[slug]) p.mail_policy = mail[slug];
  if (reservation[slug]) p.reservation = reservation[slug];
  if (reservationNote[slug]) p.reservation_note = reservationNote[slug];
  if (p.status === 'published' || routing[slug]) p.jcip_scope = jcipPartial.has(slug) ? 'partial' : 'full';
  if (copies[slug]) p.copies_rule = copies[slug];
  if (sanpai[slug]) {
    p.sanpai = { fee_new: '81,000円', ...sanpai[slug], verified_date: SANPAI_DATE };
  }
}

// draft の2県（岩手・高知）はページを出力しないため、JCIP範囲などの分類は付けない
for (const p of prefs) {
  if (p.status !== 'published') {
    delete p.jcip_scope;
    delete p.routing_type;
    delete p.submission_routing;
    delete p.mail_policy;
    delete p.reservation;
    delete p.reservation_note;
  }
}

await writeFile(FILE, JSON.stringify(prefs, null, 2) + '\n', 'utf8');
const pub = prefs.filter((p) => p.status === 'published');
console.log(
  `published ${pub.length}：routing ${pub.filter((p) => p.routing_type).length} / mail ${pub.filter((p) => p.mail_policy).length} / reservation ${pub.filter((p) => p.reservation).length} / copies ${pub.filter((p) => p.copies_rule).length} / sanpai ${pub.filter((p) => p.sanpai).length}`
);
