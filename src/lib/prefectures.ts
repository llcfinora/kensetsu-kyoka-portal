import rawData from '../data/prefectures.json';
import rawSponsors from '../data/sponsors.json';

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
