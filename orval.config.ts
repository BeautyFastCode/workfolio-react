import 'dotenv/config';
import { defineConfig } from 'orval';

export default defineConfig({
  api: {
    input: {
      target: process.env.OPENAPI_URL ?? 'https://localhost/api/docs.jsonopenapi',
    },
    output: {
      target: './src/api/generated.ts',
      schemas: './src/api/models',
      client: 'react-query',
    },
  },
});
