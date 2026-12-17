module.exports = async ({ page, log, BASE }) => {
  const id = process.env.ID || '37470';
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/' + id + '?docCode=TBNH&mode=edit&goods=LT&method=NHAP_DTHAU');
  await page.getByText('Số hợp đồng', { exact: true }).first().waitFor({ timeout: 90000 });
  await page.waitForTimeout(8000);
  const grp = (t) => page.locator('div.cmm-form-group', { has: page.locator('label', { hasText: t }) }).first();
  const state = async (tag) => {
    for (const t of ['Số hợp đồng', 'Ngày ký hợp đồng']) {
      const g = grp(t);
      const r = await g.evaluate((el) => { const ps = el.querySelector('p-select'); const cb = el.querySelector('[role=combobox]'); const lab = el.querySelector('.p-select-label'); const inp = el.querySelector('input'); return { pSelectClass: ps && ps.className, ariaDisabled: cb && cb.getAttribute('aria-disabled'), tabindex: cb && cb.getAttribute('tabindex'), labelText: lab && lab.innerText.trim(), labelClass: lab && lab.className, inputDisabled: inp && inp.disabled, inputReadOnly: inp && inp.readOnly, hasClear: !!el.querySelector('.p-select-clear-icon,[data-pc-section=clearicon]') }; });
      log('STATE', tag, '|', t, JSON.stringify(r));
    }
  };
  await state('a0-ban-dau');
  await grp('Số hợp đồng').locator('[role=combobox]').first().click(); await page.waitForTimeout(2500);
  await page.getByRole('option', { name: 'QA1201-TBNH2-02/HĐMB' }).first().click(); await page.waitForTimeout(4000);
  await state('a-sau-chon-HD');
  // thử gõ/click vào ô Ngày ký
  await grp('Ngày ký hợp đồng').locator('[role=combobox]').first().click({ force: true, timeout: 3000 }).catch(e => log('click Ngày ký:', e.message.split('\n')[0]));
  await page.waitForTimeout(1500);
  log('Ô Ngày ký mở dropdown?', await page.locator('[role=option]').count());
  await page.screenshot({ path: __dirname + '/t406-a70-a-chon-HD.png' });
  // b: bỏ chọn bằng nút x
  const clr = grp('Số hợp đồng').locator('.p-select-clear-icon, [data-pc-section=clearicon]').first();
  log('nút x count', await clr.count());
  await clr.click(); await page.waitForTimeout(4000);
  await state('b-sau-bo-chon');
  await page.screenshot({ path: __dirname + '/t406-a70-b-bo-chon.png' });
  // Huỷ/thoát, không lưu
  await page.getByRole('button', { name: /Hủy/ }).first().click().catch(e => log('Huỷ:', e.message.split('\n')[0])); await page.waitForTimeout(2000);
  log('URL sau Huỷ', page.url());
  log('Dialog xác nhận:', (await page.locator('[role=dialog]').allInnerTexts()).join(' | ').replace(/\s+/g,' '));
};
