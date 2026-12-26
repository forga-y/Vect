import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        '@vectorkit/vector-core': path.resolve(__dirname, 'packages/vector-core/src/index.ts'),
        '@vectorkit/character-kit': path.resolve(__dirname, 'packages/character-kit/src/index.ts'),
        '@vectorkit/style-characters': path.resolve(__dirname, 'packages/style-characters/src/index.ts'),
        '@vectorkit/style-illustrations': path.resolve(__dirname, 'packages/style-illustrations/src/index.ts'),
        '@vectorkit/style-icons': path.resolve(__dirname, 'packages/style-icons/src/index.ts'),
        '@vectorkit/style-patterns': path.resolve(__dirname, 'packages/style-patterns/src/index.ts'),
        '@vectorkit/style-scenes': path.resolve(__dirname, 'packages/style-scenes/src/index.ts'),
        '@vectorkit/style-badges': path.resolve(__dirname, 'packages/style-badges/src/index.ts'),
        '@vectorkit/style-pixel': path.resolve(__dirname, 'packages/style-pixel/src/index.ts'),
        '@vectorkit/style-diagrams': path.resolve(__dirname, 'packages/style-diagrams/src/index.ts'),
        '@vectorkit/adapter-dicebear': path.resolve(__dirname, 'packages/adapter-dicebear/src/index.ts'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
