import localFont from 'next/font/local';

/*
 * The landing design (converted from Framer) sets headings and UI in Manrope
 * and body copy in Inter. The marketing pages and the auth pages share these;
 * the dashboard keeps Geist.
 *
 * Self-hosted (latin subset, SIL OFL; see assets/fonts) instead of
 * next/font/google: that loader downloads from Google at build time, and a
 * font URL without a file extension in Google's response crashed production
 * builds intermittently.
 */
const manrope = localFont({
  src: [
    { path: '../../../assets/fonts/manrope-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../../../assets/fonts/manrope-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: '../../../assets/fonts/manrope-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-manrope',
  display: 'swap',
});
const inter = localFont({
  src: [{ path: '../../../assets/fonts/inter-latin-400-normal.woff2', weight: '400', style: 'normal' }],
  variable: '--font-inter',
  display: 'swap',
});

/** Classes that define --font-manrope and --font-inter for everything inside. */
export const landingFonts = `${manrope.variable} ${inter.variable}`;
