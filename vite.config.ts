import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Stamped at build time so the running app can say which build it is —
  // there is no git here, so this is the only version marker.
  define: { __BUILD_STAMP__: JSON.stringify(new Date().toISOString().slice(0, 16).replace('T', ' ')) },
  plugins: [react()],
  server: { port: 4174 },
  build: { outDir: 'dist', sourcemap: true },
});
