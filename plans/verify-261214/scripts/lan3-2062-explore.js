'use strict';
/* PM-2062 lần 3 — DÒ (CHỈ ĐỌC, pwh chặn mọi ghi): admin_dtnn mở cây QĐ 3937 → nhánh QDNH/1968/2026/KV1 → node Nhập hàng vào kho
 * → chọn PNK/ZZT1968-01; ghi URL, XHR, ô nhập, nút. */
const fs = require('fs'); const path = require('path');
const { open, WEB } = require('./pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-2062', 'lan-3', 'do');
fs.mkdirSync(OUT, { recursive: true });
const PNK = 'PNK/ZZT1968-01/2026/CC-HN';

(async () => {
  const s = await open({ outDir: OUT });
  const { page } = s;
  const log = [];
  let xhr = [];
  page.on('request', (q) => { const u = q.url(); if (u.startsWith(WEB + '/') && /\/api\//.test(u) && ['xhr', 'fetch'].includes(q.resourceType())) xhr.push(q.method() + ' ' + decodeURIComponent(u.slice(WEB.length))); });
  const tree = () => page.locator('cdtnn-process-tree-panel');
  async function step(name, fn, wait = 8000) {
    xhr = [];
    try { await fn(); } catch (e) { log.push({ step: name, error: e.message }); }
    await page.waitForTimeout(wait);
    const entry = { step: name, url: decodeURIComponent(page.url()), xhr: [...new Set(xhr)] };
    entry.inputs = await page.locator('input:visible, textarea:visible').evaluateAll((els) => els.map((e) => ({ ph: e.placeholder, v: e.value, ro: e.readOnly, dis: e.disabled, name: e.name || e.id || e.getAttribute('formcontrolname') || '' })).slice(0, 80));
    entry.buttons = await page.locator('button:visible').evaluateAll((els) => els.map((e) => ({ t: (e.innerText || e.getAttribute('aria-label') || '').trim(), dis: e.disabled })).filter((b) => b.t).slice(-40));
    log.push(entry);
    fs.writeFileSync(path.join(OUT, name + '.txt'), await page.locator('body').innerText(), 'utf8');
    await page.screenshot({ path: path.join(OUT, name + '.png'), fullPage: true });
    console.log(name, entry.url, xhr.length);
  }
  try {
    await step('1-qd-3937', async () => { await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/3937?docCode=QDNH&mode=view&goods=VT&method=NHAP_DTHAU', { waitUntil: 'domcontentloaded' }); }, 12000);
    await step('2-nhanh-1968', async () => { await tree().getByText('QDNH/1968/2026/KV1', { exact: false }).first().click(); }, 9000);
    await step('3-node-NHVK', async () => { await tree().getByText('Nhập hàng vào kho', { exact: true }).first().click(); }, 10000);
    await step('4-chon-PNK-01', async () => { await page.locator('tr', { hasText: PNK }).first().click(); }, 10000);
  } finally {
    fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify({ steps: log, blocked: s.blocked }, null, 2), 'utf8');
    console.log('BLOCKED', JSON.stringify(s.blocked));
    await s.close();
  }
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
