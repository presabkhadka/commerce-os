import { defineProject } from 'vitest/config';

export default defineProject({
  test: {
    name: '@commerce-os/config',
    include: ['test/**/*.test.ts'],
    environment: 'node',
  },
});
