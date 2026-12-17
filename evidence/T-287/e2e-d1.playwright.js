// T-299 / T-287 D1 — E2E chốt tháng (CHƯA CHẠY tới khi LEAD báo "đã bật").
// Không ghi DB, không commit FE. Mật khẩu lấy từ biến môi trường, không ghi ra tệp/ảnh.
// Chạy: node -I e2e-d1.playwright.js   (cần: npm i playwright ở thư mục khác, NODE_PATH trỏ tới đó)
// Biến: FE_URL (mặc định http://localhost:4400), API_URL (http://localhost:8104),
//   KV2_USER/KV2_PASS, ADMIN_USER/ADMIN_PASS, HN_USER/HN_PASS, OUT (thư mục ảnh)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const FE = process.env.FE_URL || 'http://localhost:4400';
const API = process.env.API_URL || 'http://localhost:8104';
const OUT = process.env.OUT || path.join(__dirname, 'anh-d1');
fs.mkdirSync(OUT, { recursive: true });
const LOCKED_MSG = 'Dữ liệu tháng 12/2026 đã chốt, không thể thực hiện.';
const log = [];
const rec = (k, v) => { log.push({ k, v }); console.log(k, JSON.stringify(v)); };

async function login(page, user, pass) {
  // [Unverified] selector đăng nhập chưa kiểm — chỉnh theo trang login thực tế khi chạy.
  await page.goto(FE);
  await page.fill('input[type="text"], input[name="username"]', user);
  await page.fill('input[type="password"]', pass);
  await page.keyboard.press('Enter');
  await page.waitForLoadState('networkidle');
}
// Lấy token từ localStorage/sessionStorage sau đăng nhập ([Unverified] tên khoá — dò theo "token").
async function token(page) {
  return page.evaluate(() => {
    for (const s of [localStorage, sessionStorage])
      for (let i = 0; i < s.length; i++) {
        const v = s.getItem(s.key(i));
        if (/token/i.test(s.key(i)) && v) return v.replace(/^"|"$/g, '');
      }
    return null;
  });
}
async function api(page, method, url, body) {
  const t = await token(page);
  return page.evaluate(async ([m, u, b, t]) => {
    const r = await fetch(u, { method: m, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: b ? JSON.stringify(b) : undefined });
    let j = null; try { j = await r.json(); } catch {}
    return { status: r.status, body: j };
  }, [method, url, body || null, t]);
}
async function openDoc(page, id) {
  // [Unverified] route chi tiết chứng từ — chỉnh khi chạy (qua "Việc của tôi"/danh sách BKCH).
  await page.goto(`${FE}/document-dynamic/${id}`);
  await page.waitForLoadState('networkidle');
}

(async () => {
  const br = await chromium.launch();
  const ctx = async (u, p) => { const c = await br.newContext(); const pg = await c.newPage(); await login(pg, u, p); return pg; };

  // Bước 1 — GET nhanh (người xem = KV2)
  const kv2 = await ctx(process.env.KV2_USER, process.env.KV2_PASS);
  for (const id of [37255, 32104]) {
    const r = await api(kv2, 'GET', `${API}/api/business-minutes/${id}`);
    rec(`b1_get_${id}`, { status: r.status, periodLockedReason: r.body?.periodLockedReason, canReject: r.body?.canReject, canChangeSigner: r.body?.canChangeSigner });
  }

  // Bước 2 — UI đã chốt
  await openDoc(kv2, 37255);
  rec('b2_notice_visible', await kv2.locator('[data-testid=period-locked-notice]').isVisible());
  await kv2.screenshot({ path: path.join(OUT, 'b2-37255-da-chot.png'), fullPage: true });

  // Bước 3 — API chặn ở BE (400). Đường dẫn reassign/signer-admin: [Unverified], thử cả hai.
  const rj = await api(kv2, 'PUT', `${API}/api/business-minutes/37255/reject`, { reason: 'E2E D1' });
  rec('b3_reject', rj);
  const admin = await ctx(process.env.ADMIN_USER, process.env.ADMIN_PASS);
  for (const ep of ['reassign', 'signer-admin']) {
    rec(`b3_${ep}`, await api(admin, 'PUT', `${API}/api/business-minutes/37255/${ep}`, {}));
  }
  // [Unverified] body reassign rỗng có thể trả 400 vì validate chứ không phải khoá — đối chiếu message = LOCKED_MSG.

  // Bước 4 — chưa chốt: chỉ mở hộp thoại rồi Huỷ, KHÔNG xác nhận
  await openDoc(kv2, 32104);
  rec('b4_notice_visible', await kv2.locator('[data-testid=period-locked-notice]').isVisible());
  await kv2.screenshot({ path: path.join(OUT, 'b4-32104-chua-chot.png'), fullPage: true });
  const btnReject = kv2.getByRole('button', { name: /Từ chối/ });
  if (await btnReject.isEnabled().catch(() => false)) {
    await btnReject.click();
    await kv2.screenshot({ path: path.join(OUT, 'b4-hop-thoai-tu-choi.png') });
    await kv2.getByRole('button', { name: /Huỷ|Hủy/ }).click(); // KHÔNG bấm xác nhận
  }

  // Bước 5 — liên đơn vị: tài khoản Chi cục đi (HN) mở 37255
  const hn = await ctx(process.env.HN_USER, process.env.HN_PASS);
  await openDoc(hn, 37255);
  rec('b5_notice_visible', await hn.locator('[data-testid=period-locked-notice]').isVisible());
  await hn.screenshot({ path: path.join(OUT, 'b5-37255-chi-cuc-di-HN.png'), fullPage: true });
  rec('b5_get', await api(hn, 'GET', `${API}/api/business-minutes/37255`).then(r => ({ status: r.status, reason: r.body?.periodLockedReason })));

  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ LOCKED_MSG, log }, null, 2));
  await br.close();
})();
