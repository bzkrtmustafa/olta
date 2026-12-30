const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
 testDir:'./tests/e2e',timeout:45000,expect:{timeout:10000},fullyParallel:false,retries:1,
 reporter:[['list'],['html',{outputFolder:'playwright-report',open:'never'}]],
 use:{baseURL:'http://127.0.0.1:4173',serviceWorkers:'allow',trace:'retain-on-failure',screenshot:'only-on-failure'},
 projects:[{name:'chromium-desktop',use:{...devices['Desktop Chrome']}},{name:'webkit-iphone',use:{...devices['iPhone 13']}}],
 webServer:{command:'node tests/server.cjs',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI,timeout:15000}
});