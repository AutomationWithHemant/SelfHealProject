import { test, expect } from '@playwright/test';

// ❌ BROKEN TEST — Wrong locators (simulating real-world locator drift)
test('login to saucedemo', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');

  // ❌ Wrong locator — ID changed in new version
  await page.locator('#user-name-input').fill('standard_user');

  // ❌ Wrong locator — class name changed
  await page.locator('.password-field input').fill('secret_sauce');

  // ❌ Wrong locator — button text changed
  await page.getByText('Sign In').click();

  // Assertion
  await expect(page).toHaveURL(/inventory/);
});
