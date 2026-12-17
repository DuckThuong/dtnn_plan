// In cây menu trái (chỉ đọc)
module.exports = async ({ page, log }) => {
  await page.waitForTimeout(6000);
  log('> URL', page.url());
  const items = await page.evaluate(() => [...document.querySelectorAll('a, [role=menuitem], .p-menuitem-text, li span')].filter(e => e.offsetParent).map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter(t => t && t.length < 60));
  log('> MENU', JSON.stringify([...new Set(items)]));
  await page.screenshot({ path: process.env.OUT + '/menu.png' });
};
