import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => ({
  base: '/',
  define: {
    // Sample-data mode: only for `npm run dev:mock` (`vite --mode mock` while serving).
    // `define` replaces the identifier textually in every file, so in any build this becomes a
    // literal `false`, the guarded branches fold away, and the sample data is not bundled.
    // (An exported constant is NOT enough: Rollup doesn't fold constants across modules.)
    __USE_MOCK__: JSON.stringify(command === 'serve' && mode === 'mock'),
  },
  plugins: [
    react(),
    // Write 404.html for GitHub Pages SPA routing
    {
      name: 'write-404',
      writeBundle(options) {
        import('fs').then(fs => {
          const outDir = options.dir ?? 'dist';
          const src = path.join(outDir, 'index.html');
          const dest = path.join(outDir, '404.html');
          if (fs.existsSync(src)) {
            fs.copyFileSync(src, dest);
          }
        }).catch(() => {});
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    sourcemap: true,
  },
}));
