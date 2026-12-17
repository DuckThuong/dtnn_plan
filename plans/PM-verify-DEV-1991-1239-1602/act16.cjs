module.exports = async (page) => {
  const g = page.locator('table').filter({ hasText: 'Thành tiền' }).first();
  await g.scrollIntoViewIfNeeded();
  await page.evaluate(() => { document.querySelectorAll('*').forEach((e) => { if (e.scrollWidth > e.clientWidth + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowX)) e.scrollLeft = e.scrollWidth; }); });
  await page.waitForTimeout(800);
  await page.screenshot({path:'anh/bosung/pnk-37511-view-day-du-cot-thanh-tien.png'});
};
