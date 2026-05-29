import { test, expect } from '@playwright/test';

test('should login successfully', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await page.locator('[data-test="usernameFail"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-buttonn"]').click();
  await expect(page.locator('.inventory_list')).toBeVisible();
});
