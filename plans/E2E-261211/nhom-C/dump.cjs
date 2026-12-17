const { open } = require('./lib.cjs');
(async () => {
  const { b, page, BASE } = await open('DTNN_ADMIN');
  try {
    await page.goto(BASE + process.argv[2], { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(8000);
    const t = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll('input,textarea,p-select,p-datepicker,[role=combobox]'));
      return els.map((e) => { const g = e.closest('.cmm-form-group, [class*=form-group], .field') || e.parentElement.parentElement; const lab = g && g.querySelector('label'); return (lab ? lab.innerText.replace(/\s+/g,' ').trim() : '?') + ' | ' + e.tagName + ' ' + (e.getAttribute('placeholder')||'') + ' = ' + (e.value||''); });
    });
    console.log(t.join('\n'));
  } finally { await b.close(); }
})();
