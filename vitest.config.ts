import {defineConfig} from 'vitest/config';

// Unit test cho src/lib, src/engine và kiểm tra schema/RLS Supabase (NT-09, DoD: test pass trước khi gộp vào main).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'supabase/**/*.test.ts'],
    testTimeout: 30_000,
  },
});
