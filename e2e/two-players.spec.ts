import { test, expect, chromium, BrowserContext } from '@playwright/test'

async function createAndJoin(base: string) {
  const browser = await chromium.launch()
  const p1 = await browser.newContext()
  const p2 = await browser.newContext()
  const page1 = await p1.newPage()
  await page1.goto(base)
  await page1.getByRole('button', { name: /create game/i }).click()
  // wait for game id to appear
  await page1.waitForSelector('text=Game:')
  const gameId = (await page1.locator('text=Game:').innerText()).split('Game:')[1].trim()
  const page2 = await p2.newPage()
  await page2.goto(base)
  await page2.locator('input[placeholder="Game ID"]').fill(gameId)
  await page2.getByRole('button', { name: /join/i }).click()
  await page2.waitForSelector(`text=${gameId}`)
  return { browser, p1: page1, p2: page2, gameId }
}

test.describe('Two player flow', () => {
  test('player 1 wins with horizontal', async () => {
    const base = 'http://localhost:3000'
    const { browser, p1, p2 } = await createAndJoin(base)

    // Sequence: p1 0, p2 0, p1 1, p2 1, p1 2, p2 2, p1 3 -> win
    const columns = await p1.locator('button[aria-disabled="false"]').all()
    async function clickCol(page: any, idx: number) {
      await page.locator('button[aria-disabled="false"]').nth(idx).click()
    }
    await clickCol(p1, 0)
    await clickCol(p2, 0)
    await clickCol(p1, 1)
    await clickCol(p2, 1)
    await clickCol(p1, 2)
    await clickCol(p2, 2)
    await clickCol(p1, 3)

    await expect(p1.locator('text=Player 1 wins')).toBeVisible({ timeout: 5000 })
    await browser.close()
  })
})
