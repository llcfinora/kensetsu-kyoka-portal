export interface SanpaiState {
  areaCount: number; // 申請する都道府県・自治体数（1〜10）
  type: 'new' | 'renew';
  storage: 'none' | 'with'; // 積替え保管なし / あり
  courseDone: boolean; // 日本産業廃棄物処理振興センター講習会を受講済みか
  support: 'pro' | 'self';
}

export const initialSanpaiState: SanpaiState = {
  areaCount: 2,
  type: 'new',
  storage: 'none',
  courseDone: false,
  support: 'pro',
};

export function calculateSanpai(state: SanpaiState) {
  const count = Math.max(1, Math.min(10, Math.round(state.areaCount || 1)));

  // 法定手数料（1自治体あたり：新規81,000円 / 更新73,000円）
  const govPerArea = state.type === 'new' ? 8.1 : 7.3;
  const govFee = Number((govPerArea * count).toFixed(1));

  // 講習会受講料目安（新規 約4.9万円 / 更新 約2.5万円、受講済みなら0円）
  const courseFee = state.courseDone ? 0 : state.type === 'new' ? 4.9 : 2.5;

  // 行政書士報酬目安（複数自治体同時申請の2県目以降割引を反映）
  let proLow = 0;
  let proHigh = 0;
  if (state.support === 'pro') {
    if (state.storage === 'with') {
      // 積替え保管ありは事前協議・施設要件が重いため高単価
      proLow = 30 * count;
      proHigh = 55 * count;
    } else if (state.type === 'new') {
      // 1自治体目 9〜14万円、2自治体目以降 5〜8万円/自治体
      proLow = 9 + (count - 1) * 5;
      proHigh = 14 + (count - 1) * 8;
    } else {
      // 更新：1自治体目 6〜10万円、2自治体目以降 4〜6万円/自治体
      proLow = 6 + (count - 1) * 4;
      proHigh = 10 + (count - 1) * 6;
    }
  }

  const totalLow = Math.round((govFee + courseFee + proLow) * 10) / 10;
  const totalHigh = Math.round((govFee + courseFee + proHigh) * 10) / 10;

  const midPro = (proLow + proHigh) / 2;
  const sum = govFee + midPro + courseFee || 1;
  const pctGov = Math.round((govFee / sum) * 100);
  const pctPro = state.support === 'pro' ? Math.round((midPro / sum) * 100) : 0;
  const pctCourse = Math.max(0, 100 - pctGov - pctPro);

  const fmt = (n: number) => (Number.isInteger(n) ? `${n}` : n.toFixed(1));

  const advice =
    state.storage === 'with'
      ? '「積替え保管あり」は保管施設の立地規制・近隣説明・自治体との事前協議が必須となり、審査期間も長期化します。着手前の行政書士相談を強くおすすめします。'
      : !state.courseDone
        ? '申請前に「日本産業廃棄物処理振興センター（JWセンター）」の講習会修了証が必要です。予約が数か月先まで埋まる時期があるため、最優先で日程を押さえましょう。'
        : count >= 2
          ? `${count}自治体同時申請は、住民票・登記事項証明書・決算書などの共通書類を一度に揃えられるため、行政書士へ一括依頼すると2自治体目以降の報酬を抑えやすくなります。`
          : '1自治体（積替え保管なし）の標準申請です。排出場所と処分場所が別の都道府県にある場合は、両方の自治体許可が必要になるためご注意ください。';

  const summaryText = `産廃収集運搬業許可（${state.type === 'new' ? '新規' : '更新'}・${count}自治体・積替保管${
    state.storage === 'with' ? 'あり' : 'なし'
  }・講習会${state.courseDone ? '修了済' : '未受講'}）｜目安総額 ${
    totalLow === totalHigh ? `${fmt(totalLow)}万円` : `${fmt(totalLow)}万〜${fmt(totalHigh)}万円`
  }`;

  return {
    title: `${count}自治体申請（${state.type === 'new' ? '新規' : '更新'}・積替保管${state.storage === 'with' ? 'あり' : 'なし'}）`,
    total: totalLow === totalHigh ? `${fmt(totalLow)}万円` : `${fmt(totalLow)}万〜${fmt(totalHigh)}万円`,
    govFee: `${fmt(govFee)}万円（${govPerArea}万円 × ${count}自治体）`,
    proFee: state.support === 'pro' ? `${fmt(proLow)}万〜${fmt(proHigh)}万円` : '0円（自社申請）',
    courseFee: courseFee === 0 ? '0円（修了済み）' : `約${fmt(courseFee)}万円（JWセンター講習会）`,
    pctGov,
    pctPro,
    pctCourse,
    advice,
    summaryText,
  };
}
