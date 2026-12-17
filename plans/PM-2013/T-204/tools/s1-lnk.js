module.exports = async (page, { WEB, outDir, log }) => {
  await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&goodsGroup=VT', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(8000);
  await page.screenshot({ path: outDir + '/s1-lnk-form.png', fullPage: true });
  const info = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('nz-select, ng-select, input, textarea, select, [role=combobox]').forEach((el) => {
      const lab = el.closest('nz-form-item, .ant-form-item, .form-group, div')?.querySelector('label, nz-form-label')?.innerText || '';
      out.push([el.tagName, el.getAttribute('formcontrolname') || el.getAttribute('name') || '', lab.trim().slice(0, 40),
        el.hasAttribute('disabled') || el.classList.contains('ant-select-disabled') ? 'DIS' : '', (el.value || el.innerText || '').slice(0, 40)].join(' | '));
    });
    return out;
  });
  info.forEach((l) => log(l));
};
