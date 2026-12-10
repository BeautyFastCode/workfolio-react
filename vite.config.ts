import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const backendUrl = loadEnv(mode, process.cwd(), 'VITE_BACKEND_URL').VITE_BACKEND_URL;
  const proxyOptions = backendUrl && {
    target: new URL(backendUrl).origin,
    changeOrigin: true,
    secure: false,
  };

  return {
    plugins: [react()],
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
