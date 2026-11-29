import { defineConfig } from 'vite';

// GitHub Pages serves this project from /<repository-name>/.
// Local development and other hosts continue to use the root path.
export default defineConfig({
  base: process.env.GITHUB_ACTIONS === 'true' ? '/pasar-ajaib/' : '/',
});
