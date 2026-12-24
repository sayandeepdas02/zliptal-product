import Script from 'next/script';
import { publicConfig } from '@/lib/config';

const GTM_ID = 'GTM-ML6V3385';

/**
 * Google tag for Zliptal's own marketing and sign-in pages, production only. Keep it out of the
 * root layout: careers, application, offer and invite pages belong to customers and their
 * candidates, and some of their URLs carry secret tokens. The cookie and privacy policies say so.
 */
export function GoogleTag() {
  if (publicConfig.appUrl !== 'https://zliptal.com') return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />
      <Script id="google-tag" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
      </Script>
    </>
  );
}
