const { test, expect } = require('@playwright/test');

test('YOLTA renders its dashboard and five accessible icon navigation tabs', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1').first()).toContainText('Merhaba');

  const tabs = [
    ['home', 'Ana sayfa'],
    ['weather', 'Hava'],
    ['map', 'Harita'],
    ['ai', 'YOLTA AI'],
    ['journal', 'Günlük'],
  ];

  for (const [screen, label] of tabs) {
    const button = page.locator(`.nav button[data-screen="${screen}"]`);
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute('aria-label', label);
    await expect(button).toHaveAttribute('title', label);
    await expect(button.locator('svg')).toBeVisible();
  }
});

test('bottom navigation switches between all app screens', async ({ page }) => {
  await page.goto('/');
  for (const screen of ['weather', 'map', 'ai', 'journal', 'home']) {
    await page.locator(`.nav button[data-screen="${screen}"]`).click();
    await expect(page.locator(`#s-${screen}`)).toBeVisible();
  }
});

test('journal validates and saves a catch locally', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-screen="journal"]').click();
  await page.locator('#fish').fill('Levrek');
  await page.locator('#length').fill('32');
  await page.locator('#add').click();
  await expect(page.locator('#catches')).toContainText('Levrek');
});

test('map screen opens with a visible map surface and status', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-screen="map"]').click();
  await expect(page.locator('#s-map')).toBeVisible();
  await expect(page.locator('#map')).toBeVisible();
  await expect(page.locator('#map-status')).toBeVisible();
  const mapHeight = await page.locator('#map').evaluate(el => el.getBoundingClientRect().height);
  expect(mapHeight).toBeGreaterThanOrEqual(280);
});
