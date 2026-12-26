import { readFile, readdir, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { load } from 'cheerio';

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((e) => (e.isDirectory() ? walk(join(directory, e.name)) : join(directory, e.name)))
    )
  ).flat();
}

const isConfirmed = (v) => Boolean(v?.trim() && !/要確認|公式HPに明記なし/.test(v));

const rawPrefs = JSON.parse(await readFile('src/data/prefectures.json', 'utf8'));
const prefs = rawPrefs.filter(
  (p) =>
    p.status === 'published' &&
    isConfirmed(p.fee_new) &&
    isConfirmed(p.electronic_apply) &&
    isConfirmed(p.department) &&
    isConfirmed(p.official_url)
);

const guidesSrc = (await readFile('src/data/guides.ts', 'utf8')) + (await readFile('src/data/guides-phase2.ts', 'utf8'));
const guideSlugs = [...guidesSrc.matchAll(/slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]);

const expected = new Set([
  '/',
  '/contact/',
  '/about/',
  '/privacy/',
  '/tools/',
  '/tools/sanpai-cost/',
  '/tools/gyoshu-checker/',
  '/guides/',
  '/kensetsu/hikaku-jcip/',
  '/kensetsu/hikaku-tesuryo/',
]);
for (const slug of guideSlugs) expected.add(`/guides/${slug}/`);
for (const p of prefs) expected.add(`/kensetsu/${p.pref_slug}/`);

const astroConfig = await readFile('astro.config.mjs', 'utf8');
const siteMatch = astroConfig.match(/site:\s*['"]([^'"]+)['"]/);
const origin = siteMatch ? siteMatch[1].replace(/\/$/, '') : 'https://kyoninka-madoguchi.com';

// dist/404.html は Cloudflare Pages の HTTP 404 応答用（noindex・サイトマップ対象外）。公開ルートの突合から外して別途検証する
const NOT_FOUND_ROUTE = '/404.html';
const pages = new Map();
for (const file of await walk('dist')) {
  if (!file.endsWith('.html')) continue;
  const route = '/' + file.replaceAll('\\', '/').replace(/^dist\//, '').replace(/index\.html$/, '');
  pages.set(route, load(await readFile(file, 'utf8')));
}

assert.ok(pages.has(NOT_FOUND_ROUTE), 'dist/404.html がありません（未存在URLが soft 404 になります）');
const notFound$ = pages.get(NOT_FOUND_ROUTE);
assert.ok(
  /noindex/.test(notFound$('meta[name="robots"]').attr('content') || ''),
  '404.html に meta robots noindex がありません'
);
assert.equal(notFound$('link[rel="canonical"]').length, 0, '404.html に canonical が出力されています');

const publicRoutes = new Set([...pages.keys()].filter((r) => r !== NOT_FOUND_ROUTE));
assert.deepEqual(publicRoutes, expected, '公開ルートの差分があります');

const sitemap = load(await readFile('dist/sitemap-0.xml', 'utf8'), { xmlMode: true });
const sitemapRoutes = new Set(
  sitemap('loc')
    .map((_, e) => new URL(sitemap(e).text()).pathname)
    .get()
);
assert.deepEqual(sitemapRoutes, expected, 'サイトマップと公開ルートに差分があります');
assert.ok(
  ![...sitemapRoutes].some((r) => /\/404(\.html|\/)?$/.test(r)),
  'サイトマップに 404 ページが含まれています'
);

// 制作者向け内部用語（読者に見せない）＆未展開強調記法
const INTERNAL_TERMS = /公開ゲート|推測ラベル|誠実ラベル|保留一覧|保留理由/;
const RAW_MARKUP = /==|!!|\*\*/;

let links = 0;
let jsonLdCount = 0;
for (const [path, $] of pages) {
  assert.equal($('h1').length, 1, `${path} のH1数が1ではありません`);
  assert.equal($('main').length, 1, `${path} のmain数が1ではありません`);
  assert.ok(!$('body').text().includes('要確認'), `${path} に未確認テキスト「要確認」が残っています`);
  // 本文・meta・属性を含む出力HTML全体で内部用語0件・未展開強調記法0件
  const internalTerm = $.html().match(INTERNAL_TERMS);
  assert.ok(!internalTerm, `${path} に内部用語「${internalTerm?.[0]}」が残っています`);
  const bodyPlain = $('body').clone().find('script,style,code,pre').remove().end().text();
  const ldPlain = $('script[type="application/ld+json"]').toArray().map((n) => $(n).html() || '').join('\n');
  const metaPlain = $('title').text() + '\n' + $('meta[name="description"],meta[property^="og:"]').toArray().map((n) => $(n).attr('content') || '').join('\n');
  for (const [surface, val] of [['本文', bodyPlain], ['JSON-LD', ldPlain], ['meta', metaPlain]]) {
    const m = val.match(RAW_MARKUP);
    assert.ok(!m, `${path} の${surface}に未展開の強調記法「${m?.[0]}」が残っています`);
  }

  // 下層ページにはJSON-LD必須（404 は対象外）
  if (path !== '/' && path !== NOT_FOUND_ROUTE) {
    const ldScripts = $('script[type="application/ld+json"]').toArray();
    assert.ok(ldScripts.length >= 1, `${path} にJSON-LD構造化データがありません`);
    for (const s of ldScripts) {
      JSON.parse($(s).html() || '{}');
      jsonLdCount++;
    }
  }

  for (const el of $('a[href],script[src],link[rel=stylesheet],link[rel=icon]').toArray()) {
    const href = $(el).attr('href') || $(el).attr('src');
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) continue;
    const url = new URL(href, new URL(path, origin));
    if (url.origin !== origin) continue;
    if (url.pathname.startsWith('/go/') || url.pathname.startsWith('/api/')) continue;
    links++;
    const dest = pages.get(url.pathname);
    if (!dest) {
      await stat(join('dist', decodeURIComponent(url.pathname)));
    }
  }
}

console.log(
  `✅ 検証成功：都道府県 ${prefs.length} 件（draft ${rawPrefs.length - prefs.length} 件非出力）・ガイド ${guideSlugs.length} 本・公開URL ${expected.size} 件＋404.html（noindex）・JSON-LD ${jsonLdCount} 件・内部リンク/アセット ${links} 件`
);
