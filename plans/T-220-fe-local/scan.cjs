'use strict';
// Quét cây tiến trình (chỉ đọc). argv[2]=LT|MUOI|VT. Chọn chip theo text, chờ chip active, rồi mới quét danh sách.
const fs = require('fs'), path = require('path');
const { open } = require('./lib.cjs');
const G = process.argv[2];
const GOODS_TXT = { LT: 'Lương thực', MUOI: 'Muối', VT: 'Vật tư' };
const ALL = [['NHAP_DTHAU', 'Nhập theo kế hoạch'], ['NHAP_TTIEP', 'Mua trực tiếp rộng rãi cho mọi đối tượng'], ['NHAP_DCNB', 'Điều chuyển nội bộ'], ['NHAP_CLKK_DK', 'Nhập chênh lệch kiểm kê'], ['NHAP_KHAC', 'Nhập khác']];
const METHODS = G === 'VT' ? ALL.filter((m) => ['NHAP_DTHAU', 'NHAP_DCNB', 'NHAP_KHAC'].includes(m[0])) : ALL;
const ONLY = process.argv[3] ? process.argv[3].split(',') : null;
const OUT = path.join(__dirname, 'anh'); fs.mkdirSync(OUT, { recursive: true });
const MAXREC = 2;

const activeChips = (page) => page.evaluate(() => [...document.querySelectorAll('button.p-button-rounded')].filter((e) => !e.classList.contains('p-button-outlined')).map((e) => e.innerText.trim()));
const readRows = (page) => page.evaluate(() => [...document.querySelectorAll('table tbody tr')].map((r) => [...r.children].map((c) => c.innerText.replace(/\s+/g, ' ').trim())));

async function selectChip(page, text) {
  const btn = page.locator('button.p-button-rounded', { hasText: new RegExp('^\\s*' + text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$') }).first();
  const cls = await btn.getAttribute('class');
  if (cls.includes('p-button-outlined')) await btn.click();
  for (let i = 0; i < 30; i++) { if ((await activeChips(page)).includes(text)) break; await page.waitForTimeout(400); }
  if (!(await activeChips(page)).includes(text)) throw new Error('chip không active: ' + text);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(2500);
}
async function stableRows(page) {
  let prev = null;
  for (let i = 0; i < 8; i++) { const r = JSON.stringify(await readRows(page)); if (r === prev) break; prev = r; await page.waitForTimeout(1200); }
  return readRows(page);
}

(async () => {
  const { b, page, blocked, BASE } = await open();
  const result = [];
  for (const [m, label] of METHODS) {
    if (ONLY && !ONLY.includes(m)) continue;
    const listUrl = BASE + `/document-dynamic/menu/NHAP_HANG_QT?goods=${G}&method=${m}`;
    await page.goto(listUrl, { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(3000);
    await selectChip(page, GOODS_TXT[G]);
    await selectChip(page, label);
    const act = await activeChips(page);
    const rows = await stableRows(page);
    const types = {}; rows.forEach((r, i) => { (types[r[2]] = types[r[2]] || []).push(i); });
    // Tab Tổng kết
    const tk = { tabs: null, img: `tk-${G}-${m}.png` };
    try {
      await page.getByText('Tổng kết nhập hàng', { exact: true }).first().click();
      await page.waitForTimeout(5000);
      tk.tabs = await page.evaluate(() => [...document.querySelectorAll('[role=tab], .p-tab, .p-tablist-tab-list *')].map((e) => e.innerText.trim()).filter(Boolean));
      tk.active = await activeChips(page);
      await page.screenshot({ path: path.join(OUT, tk.img) });
      await page.getByText('Quyết định/công văn nhập hàng', { exact: true }).first().click();
      await page.waitForTimeout(3500);
    } catch (e) { tk.err = e.message; }
    const entry = { goods: G, method: m, chip: label, activeChips: act, rowsCount: rows.length, types: Object.fromEntries(Object.entries(types).map(([k, v]) => [k, v.length])), tongKet: tk, records: [] };
    // chọn bản ghi đại diện: mỗi loại tối đa 2 (ưu tiên Hoàn thành / Đang thực hiện)
    const picks = [];
    for (const [t, idxs] of Object.entries(types)) {
      const done = idxs.find((i) => /Hoàn thành/.test(rows[i][10])), run = idxs.find((i) => /Đang thực hiện/.test(rows[i][10]));
      [done, run].filter((x) => x !== undefined).forEach((x) => picks.push(x));
      if (done === undefined && run === undefined) picks.push(idxs[0]);
    }
    for (const idx of picks.slice(0, MAXREC)) {
      const r = rows[idx];
      try {
        await page.locator('table tbody tr').nth(idx).locator('button:has(.pi-eye)').click();
        await page.waitForSelector('cdtnn-process-tree-panel', { timeout: 20000 });
        await page.waitForTimeout(6000);
        const tree = await page.evaluate(() => document.querySelector('cdtnn-process-tree-panel').innerText.split('\n').map((s) => s.trim()).filter(Boolean));
        const chipAct = await activeChips(page);
        const png = `tree-${G}-${m}-${entry.records.length}.png`;
        await page.screenshot({ path: path.join(OUT, png) });
        entry.records.push({ png, soVB: r[1], loai: r[2], status: r[10], url: page.url().replace(BASE, '').split('&returnUrl')[0], chipActive: chipAct, tree, hasBBGN: tree.some((x) => /BB giao nhận|Biên bản giao nhận/i.test(x)) });
        await page.goBack({ waitUntil: 'networkidle' }).catch(() => {});
        await page.waitForTimeout(3000);
        await selectChip(page, GOODS_TXT[G]); await selectChip(page, label);
        await stableRows(page);
      } catch (e) {
        entry.records.push({ soVB: r[1], loai: r[2], err: e.message });
        await page.goto(listUrl, { waitUntil: 'networkidle' }).catch(() => {}); await page.waitForTimeout(3000);
        await selectChip(page, GOODS_TXT[G]); await selectChip(page, label); await stableRows(page);
      }
    }
    result.push(entry);
    fs.writeFileSync(path.join(__dirname, `scan-${G}-${m}.json`), JSON.stringify(result, null, 1));
    console.log(m, 'rows', rows.length, 'types', JSON.stringify(entry.types), 'rec', entry.records.length);
  }
  console.log('blocked', blocked.length, [...new Set(blocked.map((x) => x.replace(/\d+/g, 'N')))].join(' ; '));
  await b.close();
})().catch((e) => { console.error('LOI', e); process.exit(1); });
