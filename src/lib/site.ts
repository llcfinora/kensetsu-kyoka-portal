// サイト全体の設定を一元管理（ドメイン変更時は CLAUDE.md ルール④の4ファイルを同時に更新する）
export const SITE = {
  brand: '許認可の窓口',
  tagline: '建設業許可・産廃収集運搬業許可の要件診断＆都道府県窓口データベース',
  url: 'https://kyoninka-madoguchi.com',
  defaultDescription:
    '建設業許可・産廃許可の要件と費用を30秒診断。都道府県別の担当窓口・法定手数料・電子申請（JCIP）・公式手引きと、29業種国家資格チェッカーをまとめて確認できます。',
  jcipUrl: 'https://prod.jcip.mlit.go.jp/TO/TO00001',
  mlitPermitUrl: 'https://www.mlit.go.jp/totikensangyo/const/1_6_bt_000080.html',
  gaMeasurementId: '', // GA4発行後に G-XXXXXXXXXX を入力すると自動出力される
} as const;
