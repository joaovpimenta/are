import react from '@vitejs/plugin-react';
import stylex from '@stylexjs/unplugin';
import { defineConfig } from 'vite';

const stylexOptions = {
  externalPackages: ['@are/engine'],
  devMode: 'full',
} as const;

export default defineConfig({
  base: './',
  define: {
    __ARE_INTERACTION_DEBUG__: JSON.stringify(process.env.ARE_INTERACTION_DEBUG === '1'),
  },
  plugins: [
    stylex.vite(stylexOptions as Parameters<typeof stylex.vite>[0]),
    react(),
  ],
  build: {
    outDir: '../dist/lab',
    emptyOutDir: false,
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replaceAll('\\', '/');
          if (normalized.includes('/engine/src/')) return 'are-engine-core';
          return undefined;
        },
      },
    },
  },
});
