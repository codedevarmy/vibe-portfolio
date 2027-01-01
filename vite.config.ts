import contentCollections from '@content-collections/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      contentCollections(),
      {
        name: 'stub-optional-aspect-flare',
        enforce: 'pre',
        resolveId(id: string) {
          if (id === '@aspect/flare') {
            return '\0virtual:aspect-flare';
          }
          return null;
        },
        load(id: string) {
          if (id === '\0virtual:aspect-flare') {
            return 'throw new Error("Optional package @aspect/flare is not installed.");';
          }
          return null;
        },
      },
      tanstackStart(),
      react(),
      tailwindcss(),
      // Copies src/assets into dist/client and dist/ so root-relative URLs like
      // "/src/assets/images/..." still resolve in production builds.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          if (!fs.existsSync(srcAssets)) {
            return;
          }
          for (const target of ['dist/client', 'dist']) {
            const targetDir = path.resolve(import.meta.dirname, target);
            if (fs.existsSync(targetDir)) {
              fs.cpSync(srcAssets, path.resolve(targetDir, 'src/assets'), {
                recursive: true,
                force: true,
              });
            }
          }
        },
      },
    ],
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'radix-ui',
        '@tabler/icons-react',
        '@tanstack/react-router',
        '@browserai/browserai',
      ],
      exclude: ['@aspect/flare'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rolldownOptions: {
        external: ['@aspect/flare'],
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
