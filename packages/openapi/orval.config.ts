import { defineConfig } from 'orval'

export default defineConfig({
  api: {
    input: './openapi.yaml',
    output: {
      target: './dist/client.ts',
      schemas: './dist/models',
      mode: 'tags-split',
      client: 'zod',
      override: {
        zod: {
          strict: {
            response: true,
            body: true,
            query: true,
            param: true,
          },
        },
      },
    },
  },
})
