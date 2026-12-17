const tag = async (page, label, id) => page.evaluate(([label, id]) => {
  const lab = [...document.querySelectorAll('label, nz-form-label, span, div')].find((e) => e.children.length <= 2 && e.innerText && e.innerText.trim().replace(/\s*\*$/, '') === label);
  if (!lab) return 'no-label';
  let p = lab;
  for (let i = 0; i < 6 && p; i++) { p = p.parentElement; const s = p && p.querySelector('nz-select, .ant-select'); if (s) { s.setAttribute('data-pm', id); return s.className; } }
  return 'no-select';
}, [label, id]);
module.exports = async (page, { WEB, outDir, log }) => {
  await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&goodsGroup=VT', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(7000);
  await page.getByText('Vật tư', { exact: true }).first().click();
  await page.waitForTimeout(5000);
  for (const [lb, id] of [['Số QĐ giao NV nhập hàng', 'qd'], ['Số hợp đồng', 'hd']]) {
    log(lb + ' -> ' + await tag(page, lb, id));
    try {
      await page.locator(`[data-pm=${id}]`).click({ timeout: 5000 }); await page.waitForTimeout(3000);
      const opts = await page.locator('nz-option-item, .ant-select-item-option').allInnerTexts();
      log('  options(' + opts.length + '): ' + opts.slice(0, 15).join(' || '));
      await page.keyboard.press('Escape');
    } catch (e) { log('  click lỗi: ' + e.message.split('\n')[0]); }
  }
  await page.screenshot({ path: outDir + '/s2-lnk-vt.png', fullPage: true });
};
