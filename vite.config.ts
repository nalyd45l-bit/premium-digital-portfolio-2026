import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

let resolvedBase = '/premium-digital-portfolio-2026/';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'portfolio-document-base',
      configResolved(config) {
        resolvedBase = config.base;
      },
      transformIndexHtml(html) {
        return html.replace(
          /(<base data-portfolio-base href=")[^"]*(">)/,
          '$1' + resolvedBase + '$2',
        );
      },
    },
  ],
  publicDir: 'public/silver',
  base: '/premium-digital-portfolio-2026/',
});
