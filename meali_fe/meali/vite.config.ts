import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  server: {
    proxy: {
      '/api': {
        target: 'https://i13a407.p.ssafy.io',
        changeOrigin: true,
        secure: false,
        ws: true,
      },
      '/ws/chat': {
        target: 'https://i13a407.p.ssafy.io',
        changeOrigin: true,
        ws: true,
        secure: false,
      },
      '/rtc': {
        target: 'https://i13a407.p.ssafy.io',
        changeOrigin: true,
        ws: true,
        secure: false,
      },
    },
  },
});
