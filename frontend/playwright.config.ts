import { defineConfig, devices } from '@playwright/test'

/**
 * Testes de sistema (ponta a ponta): o navegador usa o site de verdade,
 * que conversa com a API de verdade, que usa o MySQL de verdade.
 *
 * Antes de começar, o banco sistema_alunos é APAGADO e recriado com os dados
 * de exemplo (npm run banco), para todo teste partir do mesmo estado.
 * A conexão com o MySQL vem do backend/.env (ou das variáveis de ambiente, no CI).
 */
const noCI = !!process.env.CI

export default defineConfig({
  testDir: 'e2e',
  // Os testes mexem no mesmo banco: um de cada vez, na ordem
  workers: 1,
  fullyParallel: false,
  retries: noCI ? 1 : 0,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: noCI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      // Recria o banco e sobe a API
      command: 'npm run banco && npx tsx src/server.ts',
      cwd: '../backend',
      url: 'http://localhost:3333/api/saude',
      reuseExistingServer: false,
      timeout: 120_000,
      stdout: 'ignore',
      stderr: 'pipe',
    },
    {
      command: 'npm run dev -- --port 5173 --strictPort',
      url: 'http://localhost:5173',
      reuseExistingServer: !noCI,
      timeout: 120_000,
    },
  ],
})
