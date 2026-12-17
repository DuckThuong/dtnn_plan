// T-405 AC-3: form PNK không còn ô Nợ/Có (kể cả phiếu cũ có giá trị), PXK/PHH vẫn còn. Chỉ đọc (dev.cjs chặn ghi qua UI).
module.exports = async ({ page, api, log, BASE }) => {
  const rc = await api('PUT', '/category/api/doc-type/refresh-cache');
  log('refresh-cache', rc.status);
  const cases = [
    { id: 38118, no: 'PNK/11348/2026/CC-HN', code: 'PNK', menu: 'NHAP_HANG_QT', goods: 'VT', method: 'NHAP_DCNB', expect: false, note: 'PNK mới 15/12, Dự thảo' },
    { id: 37877, no: 'PNK/11344/2026/CC-HN', code: 'PNK', menu: 'NHAP_HANG_QT', goods: 'LT', method: 'NHAP_DTHAU', expect: false, note: 'PNK cũ có DOC_ATTR Nợ=1561/Có=3311' },
    { id: 37912, no: 'PXK/2784/2026/CC-HN', code: 'PXK', menu: 'XUAT_HANG_QT', goods: 'LT', method: 'XUAT_VTRO', expect: true, note: 'PXK đã duyệt' },
    { id: 36751, no: 'PHH/0645/2026/CC-HN', code: 'PHH', menu: 'XUAT_HANG_QT', goods: 'LT', method: 'XUAT_XBAN', expect: true, note: 'PHH dự thảo' },
  ];
  // API cấu hình form: DEBIT/CREDIT có trong danh sách trường của loại chứng từ không
  for (const c of cases) {
    for (const mode of (process.env.MODES || 'view,edit').split(',')) {
      await page.goto(`${BASE}/document-dynamic/menu/${c.menu}/${c.id}?docCode=${c.code}&mode=${mode}&goods=${c.goods}&method=${c.method}`);
      await page.getByText(c.no).first().waitFor({ timeout: 120000 }).catch(() => {});
      await page.getByText('Đang xử lý').first().waitFor({ state: 'hidden', timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(6000);
      const res = await page.evaluate(() => {
        const leaf = [...document.querySelectorAll('label, span, div, th')].filter((e) => e.children.length === 0);
        const find = (lb) => leaf.filter((e) => e.textContent.trim().replace(/\s*\*$/, '') === lb).map((l) => {
          let w = l; for (let i = 0; i < 5 && w.parentElement; i++) { w = w.parentElement; if (w.querySelector('input, textarea')) break; }
          const inp = w.querySelector('input, textarea'); return inp ? (inp.value || '(rỗng)') : '(không có input)';
        });
        const ph = [...document.querySelectorAll('input[placeholder="Tài khoản Nợ"], input[placeholder="Tài khoản Có"]')].map((i) => i.placeholder + '=' + (i.value || '(rỗng)'));
        return { no: find('Nợ'), co: find('Có'), ph, hasDocNo: document.body.innerText.length };
      });
      const has = res.no.length > 0 || res.co.length > 0 || res.ph.length > 0;
      const ok = has === c.expect;
      log(`${ok ? 'ĐẠT' : 'KHÔNG ĐẠT'} | ${c.no} (#${c.id}, ${c.note}) | mode=${mode} | ô Nợ: ${JSON.stringify(res.no)} | ô Có: ${JSON.stringify(res.co)} | input placeholder: ${JSON.stringify(res.ph)} | kỳ vọng ${c.expect ? 'CÒN' : 'KHÔNG CÒN'} ô`);
      await page.screenshot({ path: `${__dirname}/t405-ac3-${c.code}-${c.id}-${mode}.png`, fullPage: true });
    }
  }
};
