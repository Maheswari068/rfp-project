
import { test, expect } from '@playwright/test'

async function adminLogin(page) {
  await page.goto('/')

  await page.getByLabel('Email').fill('admin@sedin.example')
  await page.getByRole('textbox', { name: 'Password' }).fill('admin123')

  await page.getByRole('button', { name: /sign in/i }).click()

  await expect(page.getByText('Welcome, Admin.')).toBeVisible()
}

test('login page loads successfully', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByText('Sign in to Signal78')).toBeVisible()
  await expect(page.getByLabel('Email')).toBeVisible()
  await expect(
    page.getByRole('textbox', { name: 'Password' })
  ).toBeVisible()
})

test('admin can login and view dashboard', async ({ page }) => {
  await adminLogin(page)

  await expect(page.getByRole('button', { name: 'RFPs' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Brain' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Files' })).toBeVisible()
})

test('Brain and Files display coming soon', async ({ page }) => {
  await adminLogin(page)

  await page.getByRole('button', { name: 'Brain' }).click()
  await expect(page.getByText('Coming soon')).toBeVisible()

  await page.getByRole('button', { name: 'Files' }).click()
  await expect(page.getByText('Coming soon')).toBeVisible()
})

test('admin can logout and return to login page', async ({ page }) => {
  await adminLogin(page)

  await page.getByRole('button', { name: 'Log out' }).click()

  await expect(page.getByText('Sign in to Signal78')).toBeVisible()
  await expect(page.getByText('Welcome, Admin.')).not.toBeVisible()
})

test('admin session persists after page refresh', async ({ page }) => {
  await adminLogin(page)

  await page.reload()

  await expect(page.getByText('Welcome, Admin.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible()
})

test('browser back after logout does not show dashboard', async ({ page }) => {
  await adminLogin(page)

  await page.getByRole('button', { name: 'Log out' }).click()

  await expect(page.getByText('Sign in to Signal78')).toBeVisible()

  await page.goBack()

  await expect(page.getByText('Welcome, Admin.')).not.toBeVisible()
})
