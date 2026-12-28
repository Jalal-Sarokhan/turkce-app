// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages: https://jalal-sarokhan.github.io/turkce-app/
// Eigene Domain? → SITE auf die Domain setzen und BASE auf '/'.
const SITE = process.env.SITE || 'https://jalal-sarokhan.github.io';
const BASE = process.env.BASE ?? '/turkce-app';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'auto' },
  vite: { plugins: [tailwindcss()] },
});
