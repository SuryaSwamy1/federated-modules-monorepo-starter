import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Root/);
});

test('should load Auth microfrontend', async ({ page }) => {
  await page.goto('/auth');

  // Expects the page to have text
  await expect(page.locator('text=Auth microfrontend')).toBeVisible();
});
