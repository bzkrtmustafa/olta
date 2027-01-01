const { test, expect } = require('@playwright/test');

test('YOLTA renders its dashboard and six accessible icon navigation tabs', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1').first()).toContainText('Merhaba');

  const tabs = [
    ['home', 'Ana sayfa'],
    ['weather', 'Hava'],
    ['map', 'Harita'],
    ['encyclopedia', 'Balık Ansiklopedisi'],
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


test('regional freshwater rules require a province and do not infer a nationwide ban', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-05-01T12:00:00Z') });
  await page.goto('/');
  await page.locator('[data-screen="encyclopedia"]').click();
  const list = page.locator('#fish-list');
  await expect(list).toContainText('Sazan');
  await expect(list).toContainText('İl seçimi gerekli');
  const sazan = page.locator('.fish-card').filter({ has: page.getByRole('heading', { name: 'Sazan', exact: true }) });
  await expect(sazan.locator('.fish-status')).toHaveText('İl seçimi gerekli');
  await page.locator('[data-fish-status="allowed"]').click();
  await expect(list).not.toContainText('Sazan');
  await page.locator('[data-fish-status="all"]').click();
  await page.locator('#fish-province').selectOption({ label: 'İstanbul' });
  await expect(list).toContainText('Sazan');
  await expect(sazan.locator('.fish-status')).toHaveText('Av yasağı var');
});

test('fish encyclopedia separates freshwater and sea fish and shows legal status', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-screen="encyclopedia"]').click();
  await expect(page.locator('#s-encyclopedia')).toBeVisible();
  await expect(page.locator('#fish-list')).toContainText('Sazan');
  await expect(page.locator('#fish-list')).toContainText('Genel kurala göre serbest');
  await expect(page.locator('#fish-list')).toContainText('Bölgesel içsu yasağı için avlanacağın ili seç.');
  await page.locator('[data-fish-type="sea"]').click();
  await expect(page.locator('#fish-list')).toContainText('Levrek');
  await expect(page.locator('#fish-list')).toContainText('Orfoz');
  await expect(page.locator('#fish-list')).toContainText('Av yasağı var');
  await page.locator('[data-fish-status="banned"]').click();
  await expect(page.locator('#fish-list')).toContainText('Orfoz');
  await expect(page.locator('#fish-list')).not.toContainText('Levrek');
  await page.locator('[data-fish-status="allowed"]').click();
  await expect(page.locator('#fish-list')).toContainText('Levrek');
  await expect(page.locator('#fish-list')).not.toContainText('Orfoz');
});
