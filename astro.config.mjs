// @ts-check
import { defineConfig } from 'astro/config';

// Cloudflare Pages で静的サイトとして配信する。
// https://astro.build/config
export default defineConfig({
  // 将来カスタムドメインでビルドする場合は site を設定する（sitemap 等で使用）。
  site: 'https://envelope.chrogo.co.jp',
  output: 'static',
  build: {
    // 単一ページなのでアセットはインライン化してもよいが、
    // 将来の拡張を見越して通常の assets 出力にしておく。
    assets: 'assets',
  },
});
