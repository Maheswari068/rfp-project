
import { test, expect } from '@playwright/test'

test('login page loads successfully', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByText('Sign in to Signal78')
  ).toBeVisible()

  await expect(
    page.getByLabel('Email')
  ).toBeVisible()

  await expect(
    page.getByRole('textbox', { name: 'Password' })
  ).toBeVisible()
})
