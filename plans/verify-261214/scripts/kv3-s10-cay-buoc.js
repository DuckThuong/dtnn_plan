'use strict';
/* T-253 bước 10+: luong_chicuc3 trên cây QĐ 38008 (VT Nhập khác): bấm nút/node theo tham số, dò form, tùy chọn bấm nút hành động.
 * node kv3-s10-cay-buoc.js <tag> <mode dry|write> <allowCsv> <bước...>
 *   bước: "btn:<regex>" bấm button; "node:<text>" bấm chữ trên cây; "fill:<nhãn>=<giá trị>"; "pick:<nhãn>=<regex>"; "date:<nhãn>=dd/mm/yyyy"; "ok:<regex>" bấm nút trong dialog; "wait:<ms>"; "shot:<tên>". */
const fs = require('fs'); const path = require('path');
const { run } = require('./kv3-lib.js');
const ui = require('./kv3-ui.js');
const [, , TAG, MODE = 'dry', ALLOW = '', ...STEPS] = process.argv;

run({
  step: 's10-' + TAG + '-' + MODE, userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD',
  allow: MODE === 'write' && ALLOW && ALLOW !== '-' ? ALLOW.split(',') : [],
  fn: async (h) => {
    const { page, WEB } = h;
    await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/38008?docCode=QDNH&mode=view&goods=VT&method=NHAP_KHAC&tab=grp_KHU_VUC', { waitUntil: 'domcontentloaded' });
    await h.wait(7000);
    await h.shot('cay');
    for (const st of STEPS) {
      const i = st.indexOf(':'); const k = st.slice(0, i); const v = st.slice(i + 1);
      let r = null;
      if (k === 'btn') {
        const found = await page.evaluate((v) => {
          const re = new RegExp(v);
          const b = [...document.querySelectorAll('button')].filter((e) => e.offsetParent).find((e) => re.test(((e.innerText || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('title') || '')).trim()));
          document.querySelectorAll('[data-kv3="btn"]').forEach((x) => x.removeAttribute('data-kv3'));
          if (!b) return false; b.setAttribute('data-kv3', 'btn'); return true;
        }, v);
        if (!found) r = 'không thấy nút'; else { await page.locator('[data-kv3="btn"]').click({ timeout: 10000 }); await h.wait(4000); r = 'ok'; }
      } else if (k === 'node') {
        await page.getByText(v, { exact: false }).first().click({ timeout: 10000 }); await h.wait(5000); r = 'ok';
      } else if (k === 'fill') { const [l, val] = v.split('='); r = await ui.fill(page, l, val); }
      else if (k === 'pick') { const [l, re] = v.split('='); r = await ui.pick(page, l, re); }
      else if (k === 'date') {
        const [l, d] = v.split('='); await ui.markField(page, l, 'dt'); const x = page.locator('[data-kv3="dt"]').locator('input').first();
        await x.click(); await x.fill(d); await page.keyboard.press('Escape'); await h.wait(800); r = await x.inputValue();
      } else if (k === 'ok') {
        const b = page.locator('.p-dialog:visible button, .p-confirmdialog:visible button').filter({ hasText: new RegExp(v) }).last();
        await b.click({ timeout: 10000 }); await h.wait(5000); r = 'ok';
      } else if (k === 'probe') {
        const m = await ui.markField(page, v, 'pb'); r = { m };
        if (m.ok) {
          const el = page.locator('[data-kv3="pb"]'); await el.scrollIntoViewIfNeeded(); await el.click({ timeout: 8000 }).catch((e) => { r.clickErr = e.message.slice(0, 200); });
          await h.wait(2500); r.opts = (await ui.optionTexts(page)).slice(0, 30);
          r.shot = await h.shot('probe');
          r.dlgText = (await page.locator('.p-dialog:visible').first().innerText().catch(() => '')).slice(0, 2000);
        }
      } else if (k === 'css') {
        // css:<selector>@<index> — bấm phần tử theo CSS (index mặc định 0)
        const [sel, ix = '0'] = v.split('@'); await page.locator(sel).nth(Number(ix)).click({ timeout: 8000 }); await h.wait(1500); r = 'ok';
      } else if (k === 'grid') {
        // grid:<chỉ số cột td từ 0>=<giá trị> — điền ô input dòng đầu của lưới "Chi tiết hàng hóa" (bảng đầu tiên có chữ Tên, quy cách hàng hóa)
        const [ci, val] = v.split('=');
        const cell = page.locator('table').filter({ hasText: /Tên, (nhãn hiệu, )?quy cách/ }).first().locator('tbody tr').first().locator('td').nth(Number(ci));
        const inp = cell.locator('input').first();
        await inp.click({ timeout: 8000 }); await inp.fill(val); await page.keyboard.press('Tab'); await h.wait(800); r = await inp.inputValue().catch(() => 'n/a');
      } else if (k === 'esc') { await page.keyboard.press('Escape'); await h.wait(800); r = 'ok'; }
      else if (k === 'wait') { await h.wait(Number(v)); r = 'ok'; }
      else if (k === 'shot') { r = await h.shot(v, true); await h.dump(v); }
      h.ev({ st, r, url: page.url(), toasts: await h.toasts(), errs: await page.locator('.p-error:visible, small.text-red-500:visible, .text-red-500:visible, .invalid-feedback:visible, .error-message:visible').allInnerTexts().catch(() => []), dlg: (await page.locator('.p-dialog:visible').allInnerTexts().catch(() => [])).map((x) => x.slice(0, 1200)) });
    }
    await h.shot('cuoi', true);
    await h.dump('cuoi');
    fs.writeFileSync(path.join(h.OUT, 'tables.txt'), await page.evaluate(() => [...document.querySelectorAll('table')].map((x) => x.innerText.slice(0, 2500)).join('\n=====\n')), 'utf8');
    h.ev({ url: page.url(), buttons: await h.buttons(), labels: await page.locator('label:visible').allInnerTexts() });
    const tree = await page.locator('p-tree, .p-tree, [class*=tree]').first().innerText().catch(() => '');
    h.ev({ tree: tree.slice(0, 2000) });
  },
});

