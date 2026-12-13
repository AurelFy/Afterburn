import { defineConfig } from 'vite';
import { resolve } from 'path';
import { readdirSync } from 'fs';

const pages = Object.fromEntries(
  readdirSync(__dirname)
    .filter((file) => file.endsWith('.html'))
    .map((file) => [file.replace('.html', ''), resolve(__dirname, file)])
);

export default defineConfig({
  base: './',

  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/afterburn/api'),
      },
    },
  },

  build: {
    rollupOptions: {
      input: pages,
    },
  },
});