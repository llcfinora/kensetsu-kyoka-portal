import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// 本番ドメイン取得後、ここ と src/lib/site.ts と public/robots.txt と scripts/check-build.mjs のドメインを一括置換する
export default defineConfig({
  site: 'https://kensetsu-kyoka-navi.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/go/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
