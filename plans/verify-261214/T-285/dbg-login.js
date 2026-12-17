const { chromium } = require('C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const p = await b.newPage();
  p.on('console', (m) => { if (m.type() === 'error') console.log('console.error', m.text().slice(0, 200)); });
  await p.goto(process.argv[2], { waitUntil: 'domcontentloaded' }).catch((e) => console.log('goto', e.message));
  await p.waitForTimeout(12000);
  console.log(JSON.stringify(await p.locator('button,a').allInnerTexts()).slice(0,400)); console.log(p.url().slice(0, 120), '|', await p.title(), '| inputs', await p.locator('input').count());
  await b.close();
})();

