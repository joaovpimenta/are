import { folio } from '../scripts/folio.mjs';
import react from '@vitejs/plugin-react';
import stylex from '@stylexjs/unplugin';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const stylexOptions = {
  externalPackages: ['@are/engine'],
  devMode: 'full',
} as const;

// Production entries share one module graph. Standalone Lab dev/build stays local.
const players: string[] = JSON.parse(process.env.ARE_SHARED_PLAYERS ?? '[]');
const shared = players.length > 0;
const root = resolve('..');

export default defineConfig({
  root: shared ? root : undefined,
  base: './',
  define: {
    __ARE_INTERACTION_DEBUG__: JSON.stringify(process.env.ARE_INTERACTION_DEBUG === '1'),
  },
  plugins: [
    shared && {
      name: 'are-player-entry',
      transformIndexHtml: {
        order: 'pre',
        handler(html, ctx) {
          return html.replace('src="/src/main.tsx"', 'src="' + ctx.path.replace(/index.html$/, 'src/main.tsx') + '"');
        },
      },
    },
    folio('../engine/public', '../'),
    stylex.vite(stylexOptions as Parameters<typeof stylex.vite>[0]),
    react(),
  ],
  build: {
    outDir: shared ? 'dist' : '../dist/lab',
    assetsDir: shared ? 'players' : 'assets',
    manifest: shared && 'players/manifest.json',
    emptyOutDir: false,
    sourcemap: true,
    rollupOptions: {
      input: shared ? ['lab/index.html', ...players.map(id => 'adventures/' + id + '/index.html')].map(path => resolve(root, path)) : undefined,
      output: {
        manualChunks(id) {
          if (shared) return id.includes('/node_modules/three/') || id.includes('/@react-three/fiber/') ? 'are-engine' : undefined;
          if (id.includes('/engine/src/')) return 'are-engine';
          return undefined;
        },
      },
    },
  },
});
