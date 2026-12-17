'use strict';
/* T-312 D36: chụp cây tiến trình DEV (chỉ đọc — common.js chặn request ghi) cho 2 nhánh QĐ xử lý CLKK Đã duyệt có sẵn.
 *   node d36-cay.js <PREFIX>
 * Ra: d36-<qd>.png + d36-cay.json (chữ trên node QĐ xử lý + phản hồi API có trạng thái thực hiện). Không ghi token/mật khẩu. */
const fs = require('fs');
const path = require('path');
const { open, WEB } = require('../../verify-261214/scripts/common.js');

const OUT = __dirname;
const CASES = [
  { root: 38006, goods: 'MUOI', qdxl: '398/QĐ-CDTNN', expect: 'Hoàn thành (⊕ tại chính QĐ xử lý: EXEC_STARTED_BRANCHES=90055 14/12 14:38; Kết thúc nhập hàng ở QĐ 38006: EXEC_FINISHED_AT 14/12 15:58)' },
  { root: 36754, goods: 'LT', qdxl: '314/QĐ-DTNN', expect: 'Đang thực hiện theo luật dữ liệu cũ: ⊕ ghi trên QĐ căn cứ 36754 (EXEC_STARTED_BRANCHES=6, 03/12 09:41)' },
  { root: 17184, goods: 'MUOI', qdxl: '58/QĐ-HNN', expect: 'Chưa thực hiện (2 BBKK, không có cờ ⊕/Kết thúc ở QĐ xử lý lẫn QĐ gốc) — trừ khi rơi vào luật dữ liệu cũ (chứng từ lập trước mốc legacy)' },
];

(async () => {
  const prefix = process.argv[2] || 'DTNN_ADMIN';
  const s = await open(prefix);
  const out = { at: new Date().toISOString(), account: prefix + '_USER', web: WEB, cases: [] };
  try {
    for (const c of CASES) {
      const apis = [];
      const onResp = async (r) => {
        const u = r.url();
        if (!/\/api\//.test(u) || r.request().method() !== 'GET') return;
        try {
          const t = await r.text();
          if (t.includes(c.qdxl)) apis.push({ url: u.replace(WEB, ''), http: r.status(), snippet: t.slice(Math.max(0, t.indexOf(c.qdxl) - 600), t.indexOf(c.qdxl) + 900) });
        } catch (_) { /* bỏ qua */ }
      };
      s.page.on('response', onResp);
      const url = `/document-dynamic/menu/NHAP_HANG_QT/${c.root}?docCode=QDNH&mode=view&goods=${c.goods}&method=NHAP_CLKK_DK`;
      await s.page.goto(WEB + url, { waitUntil: 'domcontentloaded' });
      await s.page.waitForTimeout(9000);
      const node = s.page.locator('*', { hasText: c.qdxl }).last();
      let nodeText = null;
      try {
        await node.scrollIntoViewIfNeeded({ timeout: 5000 });
        // lấy khối node gần nhất có chứa số QĐ xử lý (leo lên 3 cấp để lấy cả badge)
        nodeText = await node.evaluate((el) => {
          let e = el;
          for (let i = 0; i < 4 && e.parentElement; i++) e = e.parentElement;
          return e.innerText;
        });
      } catch (e) { nodeText = 'không thấy node: ' + e.message; }
      const png = path.join(OUT, `d36-cay-${c.root}.png`);
      await s.page.screenshot({ path: png, fullPage: true });
      s.page.off('response', onResp);
      out.cases.push({ ...c, url, png: path.basename(png), nodeText, apis: apis.slice(0, 4) });
      console.log('==', c.root, c.qdxl, '| kỳ vọng:', c.expect);
      console.log(nodeText);
      console.log('API khớp:', apis.length, apis.map((a) => a.http + ' ' + a.url.slice(0, 140)).join(' ; '));
    }
    out.blockedWrites = s.blocked;
    fs.writeFileSync(path.join(OUT, 'd36-cay.json'), JSON.stringify(out, null, 2), 'utf8');
    console.log('blocked ghi:', s.blocked.length);
  } finally { await s.browser.close(); }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
