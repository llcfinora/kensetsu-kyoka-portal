export interface QualificationRule {
  id: string;
  category: '施工管理' | '建築・電気・管' | '技能検定・その他';
  name: string;
  generalTrades: string[];
  specialTrades: string[];
  note: string;
}

// 国土交通省「営業所専任技術者となり得る国家資格者等一覧」ベースの主要国家資格マッピング
export const qualificationRules: QualificationRule[] = [
  {
    id: '1-kenchiku-seko',
    category: '施工管理',
    name: '1級建築施工管理技士',
    generalTrades: [
      '建築一式', '大工', '左官', 'とび・土工', '石', '屋根', 'タイル・れんが・ブロック',
      '鋼構造物', '鉄筋', '板金', 'ガラス', '塗装', '防水', '内装仕上', '熱絶縁', '建具', '解体',
    ],
    specialTrades: [
      '建築一式', '大工', '左官', 'とび・土工', '石', '屋根', 'タイル・れんが・ブロック',
      '鋼構造物', '鉄筋', '板金', 'ガラス', '塗装', '防水', '内装仕上', '熱絶縁', '建具', '解体',
    ],
    note: '一般・特定ともに建築系17業種の専任技術者になれます（解体工事も対応）。',
  },
  {
    id: '2-kenchiku-seko-ken',
    category: '施工管理',
    name: '2級建築施工管理技士（建築）',
    generalTrades: ['建築一式'],
    specialTrades: [],
    note: '一般建設業の「建築一式工事」に対応します。種別が「躯体」「仕上げ」の場合は対象業種が異なります。',
  },
  {
    id: '2-kenchiku-seko-shiage',
    category: '施工管理',
    name: '2級建築施工管理技士（仕上げ）',
    generalTrades: [
      '大工', '左官', '石', '屋根', 'タイル・れんが・ブロック', '板金', 'ガラス', '塗装', '防水', '内装仕上', '熱絶縁', '建具',
    ],
    specialTrades: [],
    note: '一般建設業の内装・外装仕上げ系12業種を幅広くカバーできる実務上非常に強い資格です。',
  },
  {
    id: '2-kenchiku-seko-kutai',
    category: '施工管理',
    name: '2級建築施工管理技士（躯体）',
    generalTrades: ['大工', 'とび・土工', 'タイル・れんが・ブロック', '鋼構造物', '鉄筋', '解体'],
    specialTrades: [],
    note: '躯体工事6業種（解体工事を含む）の一般建設業に対応します。',
  },
  {
    id: '1-doboku-seko',
    category: '施工管理',
    name: '1級土木施工管理技士',
    generalTrades: [
      '土木一式', 'とび・土工', '石', '鋼構造物', '舗装', 'しゅんせつ', '塗装', '水道施設', '解体',
    ],
    specialTrades: [
      '土木一式', 'とび・土工', '石', '鋼構造物', '舗装', 'しゅんせつ', '塗装', '水道施設', '解体',
    ],
    note: '土木系9業種の一般・特定双方に対応します。解体工事は平成27年度以前の合格者の場合、登録解体工事講習または実務経験1年が必要です。',
  },
  {
    id: '2-doboku-seko',
    category: '施工管理',
    name: '2級土木施工管理技士（土木）',
    generalTrades: ['土木一式', 'とび・土工', '石', '舗装', 'しゅんせつ', '水道施設', '解体'],
    specialTrades: [],
    note: '土木系7業種の一般建設業に対応します（種別が「鋼構造物塗装」「薬液注入」の場合は該当業種のみ）。',
  },
  {
    id: '1-denki-seko',
    category: '施工管理',
    name: '1級電気工事施工管理技士',
    generalTrades: ['電気'],
    specialTrades: ['電気'],
    note: '電気工事業の一般・特定建設業の双方に対応します。',
  },
  {
    id: '2-denki-seko',
    category: '施工管理',
    name: '2級電気工事施工管理技士',
    generalTrades: ['電気'],
    specialTrades: [],
    note: '一般建設業の電気工事業に対応します。',
  },
  {
    id: '1-kan-seko',
    category: '施工管理',
    name: '1級管工事施工管理技士',
    generalTrades: ['管'],
    specialTrades: ['管'],
    note: '管工事業の一般・特定建設業の双方に対応します。',
  },
  {
    id: '2-kan-seko',
    category: '施工管理',
    name: '2級管工事施工管理技士',
    generalTrades: ['管'],
    specialTrades: [],
    note: '一般建設業の管工事業に対応します。',
  },
  {
    id: '1-zoen-seko',
    category: '施工管理',
    name: '1級造園施工管理技士',
    generalTrades: ['造園'],
    specialTrades: ['造園'],
    note: '造園工事業の一般・特定建設業の双方に対応します。',
  },
  {
    id: '1-kenchikushi',
    category: '建築・電気・管',
    name: '一級建築士',
    generalTrades: ['建築一式', '大工', '屋根', 'タイル・れんが・ブロック', '鋼構造物', '内装仕上'],
    specialTrades: ['建築一式', '大工', '屋根', 'タイル・れんが・ブロック', '鋼構造物', '内装仕上'],
    note: '建築一式・内装仕上など6業種の一般・特定双方に対応します。',
  },
  {
    id: '2-kenchikushi',
    category: '建築・電気・管',
    name: '二級建築士',
    generalTrades: ['建築一式', '大工', '屋根', 'タイル・れんが・ブロック', '内装仕上'],
    specialTrades: [],
    note: '一般建設業の上記5業種に対応します。',
  },
  {
    id: '1-denkikojishi',
    category: '建築・電気・管',
    name: '第一種電気工事士',
    generalTrades: ['電気'],
    specialTrades: [],
    note: '免状交付のみで一般建設業（電気）の専任技術者になれます。',
  },
  {
    id: '2-denkikojishi',
    category: '建築・電気・管',
    name: '第二種電気工事士（免状交付後 実務3年以上）',
    generalTrades: ['電気'],
    specialTrades: [],
    note: '免状交付後に電気工事の実務経験が3年以上あることが要件です。',
  },
  {
    id: 'kyusui',
    category: '建築・電気・管',
    name: '給水装置工事主任技術者（免状交付後 実務1年以上）',
    generalTrades: ['管'],
    specialTrades: [],
    note: '免状交付後に管工事の実務経験が1年以上あることで一般建設業（管）に対応します。',
  },
  {
    id: 'shobo-ko',
    category: '技能検定・その他',
    name: '甲種消防設備士',
    generalTrades: ['消防施設'],
    specialTrades: [],
    note: '一般建設業の消防施設工事業に対応します（乙種も対象）。',
  },
  {
    id: '1-denkitsushin',
    category: '技能検定・その他',
    name: '1級電気通信工事施工管理技士',
    generalTrades: ['電気通信'],
    specialTrades: ['電気通信'],
    note: '電気通信工事業の一般・特定双方に対応します。',
  },
  {
    id: 'kaitai-seko',
    category: '技能検定・その他',
    name: '解体工事施工技士',
    generalTrades: ['解体'],
    specialTrades: [],
    note: '一般建設業の解体工事業に対応します。',
  },
];

export const all29Trades = [
  '土木一式', '建築一式', '大工', '左官', 'とび・土工', '石', '屋根', '電気', '管',
  'タイル・れんが・ブロック', '鋼構造物', '鉄筋', '舗装', 'しゅんせつ', '板金', 'ガラス',
  '塗装', '防水', '内装仕上', '機械器具設置', '熱絶縁', '電気通信', '造園', 'さく井',
  '建具', '水道施設', '消防施設', '清掃施設', '解体',
] as const;
