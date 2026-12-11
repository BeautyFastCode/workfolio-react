import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  const backendUrl = loadEnv(mode, process.cwd(), 'VITE_BACKEND_URL').VITE_BACKEND_URL;
  const proxyOptions = backendUrl && {
    target: new URL(backendUrl).origin,
    changeOrigin: true,
    secure: false,
  };

  return {
    plugins: [react()],
    devtools: { apply: 'serve' },
    test: {
      include: ['tests/unit/**/*.test.{ts,tsx}'],
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/api/**'],
        reporter: ['text'],
        thresholds: { 100: true },
      },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'react-runtime', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            ],
          },
        },
      },
    },
    server: {
      proxy: proxyOptions
        ? {
            '/api/v1': proxyOptions,
            '/uploads/images': proxyOptions,
          }
        : undefined,
    },
  };
});
