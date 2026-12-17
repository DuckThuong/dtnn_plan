module.exports = async (page, { WEB, outDir, log }) => {
  await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&goodsGroup=VT', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(7000);
  await page.getByText('Vật tư', { exact: true }).first().click();
  await page.waitForTimeout(5000);
  for (const [nm, y] of [['QD', 497], ['HD', 568]]) {
    await page.mouse.click(920, y); await page.waitForTimeout(3000);
    const el = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e.tagName + '.' + e.className + ' < ' + e.parentElement.tagName + '.' + e.parentElement.className; }, [920, y]);
    log(nm + ' elem: ' + el);
    const ov = await page.evaluate(() => [...document.querySelectorAll('.ng-dropdown-panel, .cdk-overlay-pane, .ant-select-dropdown, [role=listbox]')].map((e) => e.innerText.slice(0, 600)));
    log(nm + ' overlay: ' + JSON.stringify(ov));
    await page.screenshot({ path: `${outDir}/s3-${nm}.png` });
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  }
};
