import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Testes unitários e de componentes do front-end (os de sistema ficam em e2e/, com Playwright)
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/lib/**', 'src/api/cliente.ts', 'src/components/Boletim.tsx', 'src/pages/Login.tsx'],
      reporter: ['text', 'html', 'lcov'],
    },
  },
})
