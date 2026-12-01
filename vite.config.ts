import { defineConfig } from 'vite';
import { seo } from './build/seo.ts';

export default defineConfig({
  plugins: [seo()],
  // Root paths, so files also load from addresses such as /web/. The site must sit at a domain root.
  base: '/',
});
