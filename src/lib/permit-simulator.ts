export const permitQuestions = [
  {
    key: 'scope',
    label: '営業所の場所',
    options: [
      ['governor', '1つの都道府県のみ（知事）'],
      ['minister', '2つ以上の都道府県（大臣）'],
    ],
  },
  {
    key: 'grade',
    label: '許可の区分',
    options: [
      ['general', '一般建設業（通常）'],
      ['special', '特定建設業（下請5,000万円〜）'],
    ],
  },
  {
    key: 'type',
    label: '申請の種類',
    options: [
      ['new', '新規申請'],
      ['renew', '更新（5年ごと）'],
      ['add', '業種追加'],
    ],
  },
  {
    key: 'support',
    label: '手続きの進め方',
    options: [
      ['pro', '行政書士へ依頼'],
      ['self', '自社で申請'],
    ],
  },
] as const;

export type PermitChoiceKey = (typeof permitQuestions)[number]['key'];
export type PermitState = Record<PermitChoiceKey, string> & {
  hasFund: boolean;
  hasTech: boolean;
  hasMgmt: boolean;
};

export const initialPermitState: PermitState = {
  scope: 'governor',
  grade: 'general',
  type: 'new',
  support: 'pro',
  hasFund: true,
  hasTech: true,
  hasMgmt: true,
};

export function calculatePermit(state: PermitState) {
  // 法定手数料（単位：万円）
  let govFee = 9;
  if (state.type === 'new') {
    govFee = state.scope === 'minister' ? 15 : 9;
  } else {
    govFee = 5;
  }

  // 行政書士報酬目安（単位：万円）
  let proLow = 0;
  let proHigh = 0;
  if (state.support === 'pro') {
    if (state.type === 'new') {
      proLow = state.scope === 'minister' ? 18 : 12;
      proHigh = state.scope === 'minister' ? 30 : 20;
      if (state.grade === 'special') {
        proLow += 5;
        proHigh += 10;
      }
    } else if (state.type === 'renew') {
      proLow = 5;
      proHigh = 10;
    } else {
      proLow = 7;
      proHigh = 13;
    }
  }

  // 証明書類など実費目安（約1万円）
  const docs = 1;
  const totalLow = govFee + proLow + docs;
  const totalHigh = govFee + proHigh + docs;

  const midPro = (proLow + proHigh) / 2;
  const sum = govFee + midPro + docs || 1;
  const pctGov = Math.round((govFee / sum) * 100);
  const pctPro = state.support === 'pro' ? Math.round((midPro / sum) * 100) : 0;
  const pctDocs = Math.max(0, 100 - pctGov - pctPro);

  const labelScope = state.scope === 'minister' ? '国土交通大臣許可' : '都道府県知事許可';
  const labelGrade = state.grade === 'special' ? '特定建設業' : '一般建設業';
  const labelType =
    state.type === 'new' ? '新規申請' : state.type === 'renew' ? '更新申請' : '業種追加';

  const missing: string[] = [];
  if (!state.hasMgmt) missing.push('経営業務の管理責任者');
  if (!state.hasTech) missing.push('専任技術者');
  if (!state.hasFund) missing.push(state.grade === 'special' ? '特定建設業の財産要件' : '500万円の財産的基礎');

  let reqStatus: 'ok' | 'warn' = 'ok';
  let reqNote =
    '主要3要件を満たしている可能性が高いです。残高証明書・確定申告書・資格証の原本準備と、電子申請（JCIP）用のGビズIDプライム取得へ進めます。';

  if (missing.length > 0) {
    reqStatus = 'warn';
    reqNote = `${missing.join('・')}の確認が必要です。代替要件（常勤役員等の補佐体制・実務経験の通算・融資証明書など）で通るケースもあるため、行政書士への事前要件診断をおすすめします。`;
  } else if (state.grade === 'special') {
    reqNote =
      '特定建設業では資本金2,000万円以上・自己資本4,000万円以上など厳格な財産要件と、原則1級国家資格等の専任技術者が必要です。直前決算書をもとに事前確認をおすすめします。';
  }

  // フォーム引き継ぎ用の推奨メニューID
  let menuId = 'new-governor';
  if (state.type === 'renew') menuId = 'renew';
  else if (state.type === 'add') menuId = 'add';
  else if (state.scope === 'minister') menuId = 'new-minister';

  const summaryText = `${labelScope}・${labelGrade}・${labelType}（${state.support === 'pro' ? '行政書士依頼' : '自社申請'}）｜目安総額 ${
    totalLow === totalHigh ? `${totalLow}万円` : `${totalLow}万〜${totalHigh}万円`
  }${missing.length > 0 ? `｜要確認：${missing.join('・')}` : '｜主要3要件チェック済'}`;

  return {
    permitType: `${labelScope}（${labelGrade}）`,
    total: totalLow === totalHigh ? `${totalLow}万円` : `${totalLow}万〜${totalHigh}万円`,
    govFee: `${govFee}万円（${state.scope === 'minister' && state.type === 'new' ? '登録免許税' : '法定手数料'}）`,
    proFee: state.support === 'pro' ? `${proLow}万〜${proHigh}万円` : '0円（自社申請）',
    docsFee: '約1万円（登記事項証明書・納税証明書等）',
    pctGov,
    pctPro,
    pctDocs,
    reqStatus,
    reqNote,
    menuId,
    summaryText,
  };
}
