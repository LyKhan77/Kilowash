import { cpSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const pdfRendererAssets: Plugin = {
  name: 'pdf-renderer-assets',
  apply: 'build',
  writeBundle({ dir }) {
    if (!dir) return;
    const source = fileURLToPath(new URL('./node_modules/pdfjs-dist/', import.meta.url));
    for (const folder of ['cmaps', 'standard_fonts', 'iccs', 'wasm']) {
      cpSync(resolve(source, folder), resolve(dir, 'pdf-assets', folder), {
        recursive: true,
        filter: (path) => !basename(path).toLowerCase().includes('quickjs'),
      });
    }
  },
};

export default defineConfig({
  plugins: [react(), pdfRendererAssets],
  server: {
    port: 5156,
    strictPort: true,
  },
  preview: {
    port: 5156,
  },
  optimizeDeps: {
    include: ['pdf-lib', 'pdfjs-dist'],
    exclude: ['@huggingface/transformers'],
  },
  worker: {
    format: 'es',
  },
});
