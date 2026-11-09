import localFont from 'next/font/local';

/**
 * Inter with a real 600 weight for bold text in articles (posts use a lot of
 * it). Only blog posts load this, so the landing page keeps its single Inter
 * weight; it redefines --font-inter for everything inside the article.
 * Self-hosted (see assets/fonts) so builds never depend on Google Fonts.
 */
export const articleInter = localFont({
  src: [
    { path: '../../../assets/fonts/inter-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../../assets/fonts/inter-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-inter',
  display: 'swap',
});
