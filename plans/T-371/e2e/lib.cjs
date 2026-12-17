'use strict';
const fs = require('fs');
const path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FES = { dev: 'http://10.15.24.72:8095', local: 'http://localhost:4400' };
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => { const l = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((x) => x.startsWith(n + '=')); if (!l) throw new Error('thiếu ' + n); return l.slice(n.length + 1).trim(); };

async function open(envName, userKey = 'DTNN_ADMIN') {
  const FE = FES[envName];
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1700, height: 1000 } });
  const page = await ctx.newPage();
  await page.goto(FE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3500);
  await page.locator('input[name=username], #username').first().fill(env(userKey + '_USER'));
  await page.locator('input[name=password], #password').first().fill(env(userKey + '_PASSWORD'));
  await Promise.all([
    page.waitForURL((u) => u.toString().startsWith(FE), { timeout: 40000 }),
    page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
  ]);
  await page.waitForTimeout(4000);
  return { browser, page, FE };
}
module.exports = { open, env, FES, fs, path };
