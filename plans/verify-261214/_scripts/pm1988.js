'use strict';
const path = require('path');
const fs = require('fs');
const { open, WEB } = require('./pw');
const OUT = 'C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261214/PM-1988';

const CASES = [
  ['13106-view', '/document-dynamic/menu/NHAP_HANG_QT/13106?docCode=BBDC&mode=view'],
  ['37537-view', '/document-dynamic/menu/NHAP_HANG_QT/37537?docCode=BBDC&mode=view&goods=MUOI&method=NHAP_DCNB&treeRoot=37342'],
  ['37277-edit', '/document-dynamic/menu/NHAP_HANG_QT/37277?docCode=BBDC&mode=edit'],
  ['16338-edit', '/document-dynamic/menu/NHAP_HANG_QT/16338?docCode=BBDC&mode=edit'],
];

(async () => {
  const s = await open({ outDir: OUT });
  const rows = [];
  try {
    for (const [label, url] of CASES) {
      await s.page.goto(WEB + url, { waitUntil: 'domcontentloaded' });
      await s.page.waitForTimeout(12000);
      const info = await s.page.evaluate(() => {
        const header = [...document.querySelectorAll('th')].find((th) => /Số chứng từ nhập/i.test(th.textContent || ''));
        const cells = [...document.querySelectorAll('td.doc-grid-expanded-text')];
        const out = cells.map((td) => {
          const inner = td.querySelector('.cdtnn-cell') || td;
          const cs = getComputedStyle(inner);
          const r = td.getBoundingClientRect();
          return {
            text: (td.innerText || '').trim(), whiteSpace: cs.whiteSpace, textOverflow: cs.textOverflow,
            scrollWidth: inner.scrollWidth, clientWidth: inner.clientWidth, scrollHeight: inner.scrollHeight, clientHeight: inner.clientHeight,
            width: Math.round(r.width), height: Math.round(r.height), title: td.getAttribute('title') || inner.getAttribute('title'),
          };
        });
        const inputs = [...document.querySelectorAll('input')].filter((i) => /PNK\//.test(i.value || '')).map((i) => ({ value: i.value, sw: i.scrollWidth, cw: i.clientWidth }));
        return { url: location.href, hasHeader: !!header, cells: out, pnkInputs: inputs, mode: (location.search.match(/mode=(\w+)/) || [])[1] };
      });
      const td = s.page.locator('td.doc-grid-expanded-text').first();
      if (await td.count()) {
        await td.scrollIntoViewIfNeeded();
        await s.page.waitForTimeout(500);
        await s.page.screenshot({ path: path.join(OUT, 'ui-' + label + '.png') });
        const row = td.locator('xpath=ancestor::tr[1]');
        await row.screenshot({ path: path.join(OUT, 'ui-' + label + '-dong.png') }).catch(() => {});
      } else {
        await s.page.screenshot({ path: path.join(OUT, 'ui-' + label + '.png') });
      }
      rows.push({ label, ...info });
      console.log(label, JSON.stringify(info).slice(0, 900));
    }
  } finally {
    fs.writeFileSync(path.join(OUT, 'dom.json'), JSON.stringify(rows, null, 2));
    await s.close();
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
