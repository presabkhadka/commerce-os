import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // Resolve workspace packages to their TypeScript sources so tests never depend on a prior build.
    conditions: ['@commerce-os/source'],
  },
  test: {
    projects: [
      'packages/*/vitest.config.ts',
      'packages/connectors/*/vitest.config.ts',
      'apps/*/vitest.config.ts',
    ],
    passWithNoTests: false,
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.ts', 'apps/*/src/**/*.ts'],
      exclude: ['**/index.ts', '**/*.test.ts'],
      reporter: ['text', 'lcov'],
    },
  },
});
