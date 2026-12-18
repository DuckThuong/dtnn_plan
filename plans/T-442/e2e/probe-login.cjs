// Chẩn đoán: mở FE local, chờ 60s, in URL + tiêu đề + request lỗi. Không đăng nhập.
const { chromium } = require(String.raw`C:\Users\thuongtd6\AppData\Local\npm-cache\_npx\70c625cde90c18a8\node_modules\playwright-core`);
(async () => {
  const b = await chromium.launch({ headless: true, executablePath: String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe` });
  const p = await b.newPage(); const bad = [];
  p.on('requestfailed', (r) => bad.push('FAIL ' + r.url().slice(0, 120) + ' ' + (r.failure() || {}).errorText));
  p.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url().slice(0, 120)); });
  await p.goto('http://localhost:4400/').catch((e) => bad.push('GOTO ' + e.message));
  await p.waitForTimeout(60000);
  console.log('URL', p.url().slice(0, 150), '| TITLE', await p.title());
  console.log(bad.slice(0, 15).join('\n'));
  await p.screenshot({ path: __dirname + '/out/probe-login.png' });
  await b.close();
})();
