import { test, expect } from '@playwright/test'

// Placeholder E2E test - to be expanded to simulate two players
// This ensures Playwright setup works.

test('homepage has title', async ({ page }) => {
  await page.goto('http://localhost:3000')
  await expect(page).toHaveTitle(/Connect 4/)
})
