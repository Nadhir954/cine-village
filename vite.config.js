import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = dirname(fileURLToPath(import.meta.url));

// Une entrée par page : Vite produit un bundle JS distinct pour chacune.
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        home: resolve(root, 'index.html'),
        search: resolve(root, 'search.html'),
        movie: resolve(root, 'movie.html'),
      },
    },
  },
});
