const { test, expect } = require('@playwright/test');

function mockForecast() {
  const times = Array.from({ length: 48 }, (_, i) =>
    new Date(Date.now() + i * 3600000).toISOString().slice(0, 16)
  );
  return {
    current: {
      time: times[0], temperature_2m: 19, relative_humidity_2m: 65,
      wind_speed_10m: 12, wind_direction_10m: 45, wind_gusts_10m: 18,
      pressure_msl: 1012
    },
    hourly: {
      time: times, temperature_2m: times.map(() => 19),
      precipitation_probability: times.map(() => 10),
      wind_speed_10m: times.map(() => 12)
    }
  };
}

function mockMarine() {
  const times = Array.from({ length: 48 }, (_, i) =>
    new Date(Date.now() + i * 3600000).toISOString().slice(0, 16)
  );
  return {
    current: {
      time: times[0], wave_height: 0.4, wave_direction: 90, wave_period: 5,
      sea_surface_temperature: 21, ocean_current_velocity: 0.2,
      ocean_current_direction: 180
    },
    hourly: { time: times, wave_height: times.map(() => 0.4) }
  };
}

async function installMocks(page) {
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: `
        window.L = {
          version: '1.9.4',
          map(id) {
            const element = document.getElementById(id);
            const handlers = {};
            element.addEventListener('click', () => {
              if (handlers.click) handlers.click({ latlng: { lat: 41.0100, lng: 28.9800 } });
            });
            return {
              setView() { return this; },
              on(name, callback) { handlers[name] = callback; return this; },
              invalidateSize() { return this; }
            };
          },
          tileLayer() { return { addTo() { return this; } }; },
          control: { zoom() { return { addTo() { return this; } }; } },
          divIcon() { return {}; },
          marker() { return { addTo() { return this; }, setLatLng() { return this; } }; }
        };
      `
    })
  );
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css', route =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '.leaflet-container{height:100%;width:100%}' })
  );
  await page.route('https://api.open-meteo.com/**', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockForecast()) })
  );
  await page.route('https://marine-api.open-meteo.com/**', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockMarine()) })
  );
  await page.route('https://*.basemaps.cartocdn.com/**', route =>
    route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j6n8AAAAASUVORK5CYII=', 'base64') })
  );
}

test.beforeEach(async ({ page }) => {
  await installMocks(page);
  await page.goto('/');
});

test('YOLTA dashboard and five navigation tabs render', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Merhaba, balıkçı' })).toBeVisible();
  for (const tab of ['Ana sayfa', 'Hava', 'Harita', 'YOLTA AI', 'Günlük']) {
    await expect(page.locator('.nav button', { hasText: tab })).toBeVisible();
  }
});

test('bottom navigation opens each screen', async ({ page }) => {
  for (const screen of ['weather', 'map', 'ai', 'journal', 'home']) {
    await page.locator(`.nav [data-screen="${screen}"]`).click();
    await expect(page.locator(`#s-${screen}`)).toBeVisible();
  }
});

test('map loads, a tap selects coordinates and forecast data renders', async ({ page }) => {
  await page.locator('.nav [data-screen="map"]').click();
  await expect.poll(() => page.evaluate(() => window.L && window.L.version)).toBe('1.9.4');
  await page.locator('#map').click();
  await expect(page.locator('#point-label')).toContainText('41.0100, 28.9800');
  await expect(page.locator('#location')).toContainText('41.010, 28.980');
  await expect(page.locator('#temp')).toContainText('19');
  await expect(page.locator('#wave')).toContainText('0.4 m');
});

test('GPS selection requests weather and marine conditions', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 41.0082, longitude: 28.9784 });
  await page.locator('.nav [data-screen="weather"]').click();
  await page.locator('#locate').click();
  await expect(page.locator('#location')).toContainText('41.008');
  await expect(page.locator('#metrics')).toContainText('Dalga');
  await expect(page.locator('#metrics')).toContainText('0.4 m');
  await expect(page.locator('#hours')).toContainText('19°');
});

test('catch journal saves locally and survives reload', async ({ page }) => {
  await page.locator('.nav [data-screen="journal"]').click();
  await page.locator('#fish').fill('Levrek');
  await page.locator('#length').fill('32');
  await page.locator('#add').click();
  await expect(page.locator('#catches')).toContainText('Levrek');
  await page.reload();
  await page.locator('.nav [data-screen="journal"]').click();
  await expect(page.locator('#catches')).toContainText('Levrek');
});

test('JSON backup downloads with the expected filename', async ({ page }) => {
  await page.locator('.nav [data-screen="journal"]').click();
  const download = page.waitForEvent('download');
  await page.locator('#backup').click();
  await expect(download).resolves.toMatchObject({ suggestedFilename: 'yolta-yedek.json' });
});

test('location denial shows a helpful message without crashing', async ({ page, context }) => {
  await context.clearPermissions();
  await page.locator('.nav [data-screen="weather"]').click();
  await page.locator('#locate').click();
  await expect(page.locator('#toast')).toContainText('Konum alınamadı');
  await expect(page.locator('#s-weather')).toBeVisible();
});
