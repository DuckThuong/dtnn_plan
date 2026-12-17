const { chromium } = require(String.raw`C:\Users\thuongtd6\AppData\Local\npm-cache\_npx\70c625cde90c18a8\node_modules\playwright-core`);
(async () => {
  const b = await chromium.launch({ headless: true, executablePath: String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe` });
  const p = await b.newPage();
  p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)); });
  p.on('requestfailed', (r) => console.log('FAIL', r.url().slice(0, 150), r.failure() && r.failure().errorText));
  p.on('response', async (r) => { if (r.status() >= 300) console.log('RESP', r.status(), r.request().method(), r.url().slice(0, 200), (await r.text().catch(() => '')).slice(0, 300)); });
  await p.goto('http://localhost:4400/'); await p.waitForTimeout(30000);
  console.log('URL', p.url()); console.log((await p.innerText('body')).slice(0, 800)); console.log(await p.$$eval('button,a,input', (els) => els.map((e) => e.tagName + ':' + (e.id || '') + ':' + (e.innerText || e.placeholder || '').trim()).join(' | ')));
  await b.close();
})();
