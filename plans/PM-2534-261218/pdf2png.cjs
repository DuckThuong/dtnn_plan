// Dựng từng trang PDF thành PNG bằng pdf.js của FE. node pdf2png.cjs <file.pdf> [scale]
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(String.raw`C:\Users\thuongtd6\AppData\Local\npm-cache\_npx\70c625cde90c18a8\node_modules\playwright-core`);
const PDFJS = String.raw`c:\Users\thuongtd6\Desktop\FPT\DTNN\code\fe-angular\node_modules\pdfjs-dist\build`;
const [file, scale = '1.6'] = process.argv.slice(2);
const html = `<!doctype html><html><body style="margin:0;background:#888">
<script type="module">
import * as pdfjs from 'http://pdf.local/pdf.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = 'http://pdf.local/pdf.worker.mjs';
const doc = await pdfjs.getDocument({ url: 'http://pdf.local/doc.pdf' }).promise;
for (let i = 1; i <= doc.numPages; i++) {
  const p = await doc.getPage(i); const vp = p.getViewport({ scale: ${Number(scale)} });
  const c = document.createElement('canvas'); c.id = 'p' + i; c.width = vp.width; c.height = vp.height; c.style.display = 'block'; c.style.margin = '8px';
  document.body.appendChild(c); await p.render({ canvasContext: c.getContext('2d'), viewport: vp, canvas: c }).promise;
}
window.__pages = doc.numPages;
</script></body></html>`;
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe` });
  const page = await browser.newPage();
  await page.route('http://pdf.local/**', (route) => {
    const u = new URL(route.request().url()).pathname;
    if (u === '/index.html') return route.fulfill({ contentType: 'text/html', body: html });
    if (u === '/doc.pdf') return route.fulfill({ contentType: 'application/pdf', body: fs.readFileSync(file) });
    if (u === '/pdf.mjs') return route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(PDFJS, 'pdf.mjs')) });
    if (u === '/pdf.worker.mjs') return route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(PDFJS, 'pdf.worker.mjs')) });
    return route.fulfill({ status: 404, body: '' });
  });
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto('http://pdf.local/index.html');
  await page.waitForFunction(() => window.__pages > 0, null, { timeout: 60000 });
  const n = await page.evaluate(() => window.__pages);
  for (let i = 1; i <= n; i++) {
    const o = file.replace(/\.pdf$/i, `-trang${i}.png`);
    await page.locator('#p' + i).screenshot({ path: o });
    console.log(o);
  }
  await browser.close();
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
