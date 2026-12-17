'use strict';
// Do UI: node ex2.cjs <USER_PREFIX> <url> action... ; action: tab:<text> | click:<text> | btn:<text> | shot:<name> | wait:<s> | dump
const { open, OUT } = require('./lib.cjs');
const path = require('path');
(async () => {
  const [uk, url, ...acts] = process.argv.slice(2);
  const { b, page, BASE } = await open(uk);
  try {
    await page.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(6000);
    for (const a of acts) {
      const i = a.indexOf(':'); const k = a.slice(0, i), v = a.slice(i + 1);
      if (k === 'tab') await page.locator('p-tab', { hasText: v }).first().click();
      else if (k === 'click') await page.getByText(v, { exact: true }).first().click();
      else if (k === 'btn') await page.locator('button', { hasText: v }).first().click();
      else if (k === 'xy') { const [x,y]=v.split(',').map(Number); await page.mouse.click(x,y); }
      else if (k === 'wait') { await page.waitForTimeout(+v * 1000); continue; }
      else if (k === 'full') { await page.screenshot({ path: path.join(OUT, v + '.png'), fullPage: true }); continue; }
      else if (k === 'form') { const L = await page.evaluate(() => Array.from(document.querySelectorAll('label')).map((l) => { const g = l.closest('.cmm-form-group') || l.parentElement; const i = g.querySelector('input,textarea,.p-select,.p-datepicker'); return l.innerText.trim().replace(/\s+/g,' ')+' | '+(i?i.tagName+'.'+String(i.className).slice(0,25)+(i.value?'='+i.value:''):'-'); })); console.log(L.join('\n')); continue; }
      else if (k === 'shot') { await page.screenshot({ path: path.join(OUT, v + '.png') }); continue; }
      else if (k === 'dump') {
        const t = await page.evaluate(() => Array.from(document.querySelectorAll('main button, p-tab, main a, [role=menuitem], [role=option]')).map((e) => (e.innerText || '').trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 60));
        console.log(t.join(' | ')); continue;
      }
      await page.waitForTimeout(4000);
    }
    console.log('URL', page.url());
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });



