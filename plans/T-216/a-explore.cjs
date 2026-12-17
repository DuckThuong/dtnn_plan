module.exports = async (page, h) => {
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(6000);
  await h.shot('explore1');
  console.log(page.url());
  console.log((await page.evaluate(() => document.body.innerText)).slice(0, 2500));
};
