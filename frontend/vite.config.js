import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './',

  // Uniquement en dev
  server: {
    proxy: {
      // /api/fires.php  ->  http://127.0.0.1/afterburn/api/fires.php
      '/api': {
        target: 'http://127.0.0.1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/afterburn/api'),
      },
    },
  },

  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        steps: resolve(__dirname, 'steps.html'),
      },
    },
  },
});