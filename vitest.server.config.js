import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./server/tests/setup.js'],
    include: ['./server/tests/**/*.test.js']
  }
})
