import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// 本番ドメイン。変更時は ここ と src/lib/site.ts と public/robots.txt と scripts/check-build.mjs を必ず同時に更新する
export default defineConfig({
  site: 'https://kyoninka-madoguchi.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/go/') && !page.endsWith('/404/') && !page.endsWith('/404.html'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
