import { test, expect } from '@playwright/test';

// ❌ BROKEN TEST — Wrong locators, wrong assertions, timing issues
test('complete checkout flow - broken', async ({ page }) => {
  // Login first
  await page.goto('https://www.saucedemo.com');
  await page.locator('#user-name').fill('standard_user');
  await page.locator('#password').fill('secret_sauce');
  await page.locator('#login-button').click();

  // Add item to cart (correct - so we reach checkout)
  await page.locator('[data-testid="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('.shopping_cart_link').click();
  await page.locator('[data-testid="checkout"]').click();

  // ❌ Wrong locator — first name field ID changed
  await page.locator('#first_name').fill('John');

  // ❌ Wrong locator — last name field ID changed  
  await page.locator('#last_name').fill('Doe');

  // ❌ Wrong locator — zip code field name changed
  await page.locator('#zip_code').fill('10001');

  // ❌ Wrong locator — continue button changed
  await page.locator('#continue-btn').click();

  // ❌ Wrong assertion — checking wrong class for total
  await expect(page.locator('.total_price')).toContainText('$');

  // ❌ Wrong locator — finish button ID changed
  await page.locator('#complete-order').click();

  // ❌ Wrong assertion — checking wrong completion text
  await expect(page.locator('.complete_header')).toHaveText('Thank You For Your Purchase!');
});
