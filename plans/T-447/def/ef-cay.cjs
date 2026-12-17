// T-449 ca E, F (CHỈ ĐỌC): mở từng QĐ trên cây Quản lý nhập hàng, đọc DOM cây. TREE="Loại hàng|Hình thức|Số QĐ|id;..."
module.exports = async ({ page, log, BASE }) => {
  for (const c of (process.env.TREE || '').split(';').filter(Boolean)) {
    const [goods, method, no, id] = c.split('|'); log('\n### CÂY', no, id);
    try {
      await page.goto(BASE + '/'); const t = (x) => page.getByText(x, { exact: true }).first();
      await t('Quản lý nhập hàng').waitFor({ timeout: 180000 }); await page.waitForTimeout(3000);
      for (const x of ['Quản lý nhập hàng', 'Nhập hàng', goods, method]) { await t(x).click(); await page.waitForTimeout(3500); }
      const s = page.locator('input[placeholder*="Tìm"]').first();
      if (!(await t(no).count()) && await s.count()) { await s.fill(no); await s.press('Enter'); await page.waitForTimeout(6000); }
      log('Số dòng khớp số QĐ trên lưới:', await page.getByText(no, { exact: true }).count());
      await t(no).click(); await page.waitForTimeout(12000); log('URL', page.url().replace(BASE, ''), 'khớp id', page.url().includes(id));
      const tree = page.locator('cdtnn-process-tree').first();
      if (await tree.count()) {
        log('CÂY', (await tree.innerText()).replace(/\n+/g, ' | ').slice(0, 1500));
      } else log('KHÔNG có cdtnn-process-tree');
      await page.screenshot({ path: `${__dirname}/cay-${id}.png` });
    } catch (e) { log('LỖI', e.message.split('\n').slice(0, 3).join(' ')); await page.screenshot({ path: `${__dirname}/err-cay-${id}.png` }); }
  }
};
