import { test, expect } from '@playwright/test'

test('RFP application loads successfully', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByText('RFP Management System')
  ).toBeVisible()

  await expect(
    page.getByText('Backend Status: healthy')
  ).toBeVisible()
})