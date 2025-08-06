import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  server: {
    proxy: {
      '/api': {
        target: 'http://i13a407.p.ssafy.io:8080',
        changeOrigin: true,
        secure: false, // HTTPS가 아닌 경우
        configure: (proxy, _options) => {
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            // 모든 헤더 전달
            if (req.headers.cookie) {
              proxyReq.setHeader('cookie', req.headers.cookie);
            }

            // Authorization 헤더도 명시적으로 전달
            if (req.headers.authorization) {
              proxyReq.setHeader('authorization', req.headers.authorization);
            }
          });

          proxy.on('proxyRes', (proxyRes, req, res) => {
            // 응답 쿠키 처리
            const setCookie = proxyRes.headers['set-cookie'];
            if (setCookie) {
              proxyRes.headers['set-cookie'] = setCookie.map((cookie) =>
                cookie.replace(/; secure/gi, '').replace(/; samesite=none/gi, '; samesite=lax'),
              );
            }
          });
        },
      },
    },
  },
});
