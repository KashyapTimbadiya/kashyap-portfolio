import { defineConfig } from 'vite';
import { seo } from './build/seo.ts';

export default defineConfig({
  plugins: [seo()],
  // Relative paths let the built site work at a domain root or inside a folder,
  // such as https://<user>.github.io/<repository>/.
  base: './',
});
