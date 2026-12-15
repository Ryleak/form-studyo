import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

export default defineConfig({
  site: process.env.FORM_SITE ?? 'http://localhost:4322',
  base: process.env.FORM_BASE || '/',
  output: 'static',
  server: { port: 4322 },
  integrations: [preact()],
  vite: { build: { assetsInlineLimit: 0 } },
  build: { inlineStylesheets: 'never' },
  security: {
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob:",
        "connect-src 'self' data: blob:",
        "font-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
        "object-src 'none'",
      ],
    },
  },
});
