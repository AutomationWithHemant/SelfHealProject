import { test, expect } from '@playwright/test';

// ❌ BROKEN TEST — Wrong locators & assertions (simulating real-world drift after UI update)
test('add product to cart and verify - broken', async ({ page }) => {
  // Login first
  await page.goto('https://www.saucedemo.com');
  await page.locator('#user-name').fill('standard_user');
  await page.locator('#password').fill('secret_sauce');
  await page.locator('#login-button').click();

  // ❌ Wrong locator — class name changed in new version
  await page.locator('.inventory_product_name').first().click();

  // ❌ Wrong locator — button ID changed after redesign
  await page.locator('#add-to-basket').click();

  // ❌ Wrong locator — cart icon selector changed
  await page.locator('.cart_badge_count').click();

  // ❌ Wrong assertion — checking wrong text
  await expect(page.locator('.cart_item_name')).toHaveText('Sauce Labs Backpack');

  // ❌ Wrong locator — checkout button ID changed
  await page.locator('#proceed-to-checkout').click();

  // Assertion
  await expect(page).toHaveURL(/checkout-step-one/);
});
