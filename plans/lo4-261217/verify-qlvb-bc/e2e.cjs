module.exports = async ({ page, log }) => {
  const out = process.env.OUT; const R = {};
  const bc = async () => (await page.locator('[class*=breadcrumb], nav[aria-label*=readcrumb i]').first().innerText().catch(()=>'?')).replace(/\s+/g,' ');
  const title = async () => (await page.locator('.document-management-detail .text-\\[\\#CB2127\\]').first().innerText().catch(()=>'?')).trim();
  const dlg = async () => (await page.locator('[role=dialog],[role=alertdialog],.p-dialog,.p-confirmdialog').first().isVisible().catch(()=>false));
  const toList = () => /\/document-management\/?(\?.*)?$/.test(page.url());
  const back = async () => page.getByRole('button', { name: /quay l.i|back/i }).first().click();
  const openRow = async (n=0) => {
    await page.getByText(/C.n c. qu.n l. h.ng/i).first().click(); await page.waitForTimeout(3500);
    await page.locator('table tbody tr').nth(n).getByRole('button', { name: 'Xem', exact: true }).click(); await page.waitForTimeout(5000);
  };
  await page.waitForTimeout(3000);
  // AC-1
  await openRow();
  log('AC1 url', page.url()); log('AC1 breadcrumb', await bc()); log('AC1 title', await title());
  await page.screenshot({ path: out + '\\ac1-view.png' });
  await back(); await page.waitForTimeout(1500);
  log('AC1 after back: dialog=', await dlg(), 'list=', toList(), page.url());
  // AC-2
  await openRow(2);
  const edit = page.getByRole('button', { name: /ch.nh s.a/i }).first();
  log('AC2 edit btn count', await page.getByRole('button', { name: /ch.nh s.a/i }).count());
  await edit.click(); await page.waitForTimeout(2500);
  log('AC2 url', page.url()); log('AC2 breadcrumb', await bc()); log('AC2 title', await title());
  await page.screenshot({ path: out + '\\ac2-edit.png' });
  // AC-3 (chưa sửa gì) trước
  await back(); await page.waitForTimeout(1500);
  log('AC3 after back (no change): dialog=', await dlg(), 'list=', toList(), page.url());
  if (!toList()) { await page.screenshot({ path: out + '\\ac3-fail.png' }); }
  // AC-2 sửa 1 ô
  await openRow(2);
  await page.getByRole('button', { name: /ch.nh s.a/i }).first().click(); await page.waitForTimeout(2500);
  await page.waitForTimeout(3000);
  const ta = page.locator('textarea').first();
  await ta.waitFor({ timeout: 20000 });
  log('AC2 textarea readonly/disabled', await ta.isDisabled(), await ta.getAttribute('readonly'), 'value=', (await ta.inputValue()).slice(0,40));
  await ta.click(); await page.keyboard.press('Control+End'); await page.keyboard.type(' x');
  log('AC2 value after typing', (await ta.inputValue()).slice(-10));  await page.waitForTimeout(800);
  await back(); await page.waitForTimeout(1500);
  log('AC2 after back (dirty): dialog=', await dlg(), 'url', page.url());
  await page.screenshot({ path: out + '\\ac2-confirm.png' });
  log('AC2 dialog text', (await page.locator('[role=dialog],[role=alertdialog],.p-dialog,.p-confirmdialog').first().innerText().catch(()=>'')).replace(/\s+/g,' '));
  log('AC2 buttons', JSON.stringify(await page.locator('[role=dialog] button,[role=alertdialog] button,.p-dialog button').allInnerTexts()));
  await page.getByRole('button', { name: /^X.c nh.n$/ }).click(); await page.waitForTimeout(2000);
  log('AC2 after Xac nhan: list=', toList(), page.url(), 'dialog=', await dlg());
  await page.screenshot({ path: out + '\\ac2-after-confirm.png' });
};

