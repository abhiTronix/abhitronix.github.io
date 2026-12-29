// @ts-check
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://abhitronix.github.io',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  // Page 2 of the old home page. Never add /vidgear, /deffcode or /fast-mcp-gears: those repos publish there.
  redirects: { '/page2': '/archive/', '/2019/01/15/VC4CL-1': '/archive/' },
  markdown: { shikiConfig: { themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' } } },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: https://img.shields.io https://*.google-analytics.com https://*.googletagmanager.com",
        "font-src 'self' data:",
        "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
        'frame-src https://www.youtube-nocookie.com',
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      // Shiki and React write inline style attributes, which hashes cannot cover
      styleDirective: { resources: ["'self'", "'unsafe-inline'"] },
      scriptDirective: { resources: ["'self'", 'https://www.googletagmanager.com'] },
    },
  },
});
