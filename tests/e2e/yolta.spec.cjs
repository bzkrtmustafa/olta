const { test, expect } = require('@playwright/test');

test('YOLTA renders its dashboard and five navigation tabs', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1').first()).toContainText('Merhaba');
  for (const label of ['Ana sayfa','Hava','Harita','YOLTA AI','Günlük']) {
    await expect(page.locator('.nav button', { hasText: label })).toBeVisible();
  }
});

test('bottom navigation switches between app screens', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-screen="weather"]').click();
  await expect(page.locator('#s-weather')).toBeVisible();
  await page.locator('[data-screen="ai"]').click();
  await expect(page.locator('#s-ai')).toBeVisible();
  await page.locator('[data-screen="journal"]').click();
  await expect(page.locator('#s-journal')).toBeVisible();
  await page.locator('[data-screen="home"]').click();
  await expect(page.locator('#s-home')).toBeVisible();
});

test('journal validates and saves a catch locally', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-screen="journal"]').click();
  await page.locator('#fish').fill('Levrek');
  await page.locator('#length').fill('32');
  await page.locator('#add').click();
  await expect(page.locator('#catches')).toContainText('Levrek');
});
