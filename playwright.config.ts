import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    // --mode test evita carregar .env.local e garante testes E2E 100% isolados do Supabase de produção
    command: 'npx vite --mode test --host 127.0.0.1 --port 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    env: {
      VITE_E2E_OFFLINE: 'true',
      VITE_SELLER_PASSWORD: '1234',
      VITE_STORE_NAME: 'Dulka Chup-Chup',
      VITE_PIX_KEY: 'pix@dulka.com',
    },
  },
});
