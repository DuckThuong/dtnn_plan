// T-357 vòng 3 — AC-1 bằng chứng GIAO DIỆN (FE :4400 → config-engine LOCAL :8104), tài khoản luong_chicuc3.
// (1) BKCH 38200 (Dự thảo) → Chỉnh sửa: DOM ô "Ngày ký bảng kê" (readonly/disabled, giá trị).
// (2) Thêm mới BKCH: như trên.
// (3) DỌN=1: xoá 38200, 38201 qua API như nút Xoá của FE (DELETE /business-minutes/delete/{id}) và document 33640 (DELETE /documents/{id}).
const OUT = String.raw`C:\Users\thuongtd6\Desktop\FPT\DTNN\plans\T-357-e2e`;
module.exports = async function s({ page, ctx, log, auth, BASE }) {
  const CE = process.env.CE_LOCAL + '/api';
  const probe = async (tag) => {
    const r = await page.evaluate(() => {
      const all = [...document.querySelectorAll('label, .ant-form-item-label, span, div')];
      const lab = all.find((e) => e.children.length === 0 && /Ngày ký bảng kê/i.test(e.textContent || ''))
        || all.find((e) => /^\s*\*?\s*Ngày ký bảng kê\s*\*?\s*:?\s*$/i.test(e.textContent || ''));
      if (!lab) return { found: false };
      let box = lab; let inp = null;
      for (let i = 0; i < 8 && box && !inp; i++) { box = box.parentElement; inp = box && box.querySelector('input'); }
      if (!inp) return { found: true, label: lab.textContent.trim(), input: null };
      const picker = inp.closest('nz-date-picker, .ant-picker');
      const req = !!(box.querySelector('.ant-form-item-required, .required, [class*="required"]'));
      return { found: true, label: lab.textContent.trim(), required: req,
        input: { readOnly: inp.readOnly, disabled: inp.disabled, attrReadonly: inp.getAttribute('readonly'), attrDisabled: inp.getAttribute('disabled'),
          value: inp.value, placeholder: inp.placeholder, pickerClass: picker ? picker.className : null,
          outer: inp.outerHTML.slice(0, 400) } };
    });
    log(tag, JSON.stringify(r));
    await page.screenshot({ path: `${OUT}\\ui-ac1-${tag}.png`, fullPage: true });
    return r;
  };
  const clickText = async (re) => { const b = page.locator('button', { hasText: re }).first(); if (await b.count()) { await b.click(); return true; } return false; };

  // (1) Chỉnh sửa 38200
  await page.goto(`${BASE}/document-dynamic/import/38200?docCode=BKCH`);
  await page.waitForTimeout(12000);
  log('URL', page.url());
  log('BUTTONS', JSON.stringify(await page.$$eval('button', (bs) => bs.map((b) => b.innerText.trim()).filter(Boolean))));
  const ed = await clickText(/Chỉnh sửa|Sửa/);
  log('click Chỉnh sửa', ed);
  await page.waitForTimeout(5000);
  await probe('sua-38200');

  // (2) Thêm mới
  await page.goto(`${BASE}/document-dynamic/import/create?docCode=BKCH`);
  await page.waitForTimeout(12000);
  log('URL', page.url());
  await probe('them-moi');

  if (process.env.DON !== '1') return;
  // (3) Dọn dữ liệu
  const call = async (m, p) => { const r = await ctx.request.fetch(CE + p, { method: m, headers: { authorization: auth } }); return { s: r.status(), t: (await r.body()).toString('utf8').slice(0, 300) }; };
  for (const id of [38200, 38201]) {
    log('TRUOC', id, JSON.stringify(await call('GET', `/business-minutes/${id}`).then((x) => ({ s: x.s, t: x.t.slice(0, 160) }))));
    log('DELETE BKCH', id, JSON.stringify(await call('DELETE', `/business-minutes/delete/${id}`)));
    log('SAU', id, JSON.stringify(await call('GET', `/business-minutes/${id}`)));
  }
  log('DELETE DOCUMENT 33640', JSON.stringify(await call('DELETE', '/documents/33640')));
};
