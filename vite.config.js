import { defineConfig } from 'vite'; 
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 1173,
    proxy: {
      '/api': {
        target: 'http://0.0.0.0:10900',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
      '/accom': {
        target: 'http://0.0.0.0:10900/api/v2',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/accom/, '/accom/internal'),
      },
      '/accounting': {
        target: 'http://0.0.0.0:10900/api/v2',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/accounting/, '/accounting/internal'),
      },
      '/transfer': {
        target: 'http://0.0.0.0:10900/api/v2',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/transfer/, '/transfer/internal'),
      },
      '/users': {
        target: 'http://0.0.0.0:10900/api/v2',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/users/, '/users/internal'),
      }
    },
  },
  build: {
    outDir: 'dist',
  },
});
