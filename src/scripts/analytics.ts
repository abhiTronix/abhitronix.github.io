import { site } from '@/lib/site';

// Live site only, so local builds and tests never send hits
if (location.hostname === new URL(import.meta.env.SITE).hostname) {
  const w = window as unknown as { dataLayer: unknown[] };
  w.dataLayer = w.dataLayer || [];
  // gtag.js only accepts the raw `arguments` object, not an array
  const gtag: (...args: unknown[]) => void = function () {
    w.dataLayer.push(arguments);
  };
  gtag('js', new Date());
  // Visit counts only. The content security policy also blocks Google's ad domains.
  gtag('config', site.analyticsId, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${site.analyticsId}`;
  document.head.append(script);
}
