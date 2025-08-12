import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  use: { headless: true },
  webServer: [
    {
      command: 'pnpm --filter server dev',
      port: 8080,
      reuseExistingServer: true
    },
    {
      command: 'pnpm --filter client dev',
      port: 3000,
      reuseExistingServer: true
    }
  ]
})
