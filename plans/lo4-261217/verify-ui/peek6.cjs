module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + process.env.URL); await page.waitForTimeout(8000);
  await page.locator('.p-select').nth(3).click(); await page.waitForTimeout(1200); await page.locator('[role=option]').first().click(); await page.waitForTimeout(5000);
  const f = await page.evaluate(() => [...document.querySelectorAll('label')].filter((l) => l.offsetParent).map((l) => { const w = l.closest('div'); const c = w && w.parentElement; const el = c && c.querySelector('input,textarea,.p-select,.p-datepicker,.p-autocomplete,.p-multiselect'); return (l.innerText || '').replace(/\s+/g, ' ').trim() + ' => ' + (el ? (el.tagName + (el.className && /p-select|datepicker|autocomplete/.test(el.className) ? '[' + (el.className.match(/p-(select|datepicker|autocomplete|multiselect)/)||[''])[0] + ']' : '') + ':' + (el.getAttribute('formcontrolname') || el.id || '') + (el.disabled || (el.className||'').includes('p-disabled') ? ' DIS' : '') + ' v=' + (el.value ?? (el.innerText||'').slice(0,30))) : '-'); }));
  log(f.join('\n'));
  log('GRID hdr', JSON.stringify(await page.locator('th').evaluateAll((a) => a.filter((x) => x.offsetParent).map((x) => (x.innerText || '').trim()))));
  log('BTN', JSON.stringify(await page.locator('button').evaluateAll((a) => a.filter((x) => x.offsetParent).map((x) => (x.innerText || '').trim()).filter(Boolean))));
};
