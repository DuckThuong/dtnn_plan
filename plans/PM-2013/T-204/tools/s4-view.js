const dumpGrid = async (page, re) => page.evaluate((src) => {
  const re = new RegExp(src);
  const th = [...document.querySelectorAll('th')].find((e) => re.test(e.innerText.trim()));
  if (!th) return null;
  th.scrollIntoView({ block: 'center' });
  return th.closest('table').innerText.slice(0, 1500);
}, re);
module.exports = async (page, { WEB, outDir, log }) => {
  page.on('response', async (r) => {
    if (r.status() >= 400 && /\/api\//.test(r.url())) {
      let b = ''; try { b = (await r.text()).slice(0, 300); } catch (_) {}
      log('  HTTP ' + r.status() + ' ' + r.request().method() + ' ' + r.url().replace(WEB, '') + ' :: ' + b);
    }
  });
  for (const [nm, id, docNo, node] of [['pnk-879', 879, 'PNK/0017/2026/CC-HN', null], ['lnk-845', 845, 'LNK/0005/2026/CC-HN', 'Lệnh nhập kho']]) {
    await page.goto(`${WEB}/document-dynamic/menu/NHAP_HANG_QT/${id}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(9000);
    if (!(await page.getByText(docNo).count()) && node) { await page.getByText(node, { exact: true }).first().click(); await page.waitForTimeout(3000); }
    const n = await page.getByText(docNo).count();
    log(nm + ' node ' + docNo + ' count=' + n);
    if (!n) { await page.screenshot({ path: `${outDir}/form-${nm}.png` }); continue; }
    await page.getByText(docNo).first().click();
    await page.waitForTimeout(9000);
    const t = await dumpGrid(page, '^(Mã số|Ký hiệu)');
    log(nm + ' bảng: ' + (t ? t.replace(/\t/g, ' | ') : 'KHÔNG thấy cột'));
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${outDir}/form-${nm}.png` });
  }
};
