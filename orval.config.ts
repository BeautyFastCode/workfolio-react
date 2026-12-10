import { defineConfig } from 'orval';

export default defineConfig({
  api: {
    input: 'https://localhost/api/docs.jsonopenapi',
    output: {
      target: './src/api/generated.ts',
      schemas: './src/api/models',
      client: 'react-query',
    },
  },
});
