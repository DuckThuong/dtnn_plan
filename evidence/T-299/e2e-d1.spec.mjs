// T-299 — E2E D1 chốt tháng (5 bước). CHƯA CHẠY: chỉ chạy khi LEAD báo "đã bật".
// Chạy: node e2e-d1.spec.mjs  (env: FE_URL, API_URL, và cặp user/pass lấy từ phong/bi-mat.env — KHÔNG ghi mật khẩu vào tệp/ảnh)
// Không ghi DB, không bấm xác nhận Từ chối / Đổi người ký thật.
import { chromium } from 'playwright';
import fs from 'node:fs';

const FE = process.env.FE_URL ?? 'http://localhost:4400';
const API = process.env.API_URL ?? 'http://localhost:8104';
const OUT = new URL('./shots/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
fs.mkdirSync(OUT, { recursive: true });
const MSG = 'Dữ liệu tháng 12/2026 đã chốt, không thể thực hiện.';
const log = [];
const rec = (k, v) => { log.push({ k, v }); console.log(k, JSON.stringify(v)); };

async function login(page, user, pass) {
  await page.goto(FE);
  await page.getByLabel(/tên đăng nhập|username/i).fill(user);
  await page.getByLabel(/mật khẩu|password/i).fill(pass);
  await page.getByRole('button', { name: /đăng nhập|login/i }).click();
  await page.waitForLoadState('networkidle');
}
const token = (page) => page.evaluate(() => localStorage.getItem('access_token') ?? sessionStorage.getItem('access_token'));
async function api(page, method, path, body) {
  const t = await token(page);
  const r = await page.request.fetch(`${API}${path}`, {
    method, headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
    data: body ? JSON.stringify(body) : undefined,
  });
  let j; try { j = await r.json(); } catch { j = await r.text(); }
  return { status: r.status(), body: j };
}
const openDoc = (page, id) => page.goto(`${FE}/business-minutes/${id}`); // chỉnh route theo FE nếu khác

const browser = await chromium.launch();

// Bước 1+2+3 (KV2, người lập 37255) + bước 4 (32104, tài khoản HN)
{
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await login(page, process.env.DEV_ACC_LUONG_CHICUC2_USER, process.env.DEV_ACC_LUONG_CHICUC2_PASS);

  // B1: API kiểm nhanh
  for (const id of [37255, 32104]) {
    const r = await api(page, 'GET', `/api/business-minutes/${id}`);
    const d = r.body?.data ?? r.body;
    rec(`B1 GET ${id}`, { status: r.status, periodLockedReason: d?.periodLockedReason, canReject: d?.canReject, canChangeSigner: d?.canChangeSigner });
  }
  // B2: UI 37255
  await openDoc(page, 37255);
  await page.getByTestId('period-locked-notice').waitFor();
  rec('B2 notice', await page.getByTestId('period-locked-notice').innerText());
  rec('B2 nút Đổi người ký hiện?', await page.getByRole('button', { name: /đổi người ký/i }).count());
  rec('B2 nút Từ chối disabled?', await page.getByRole('button', { name: /từ chối/i }).first().isDisabled());
  await page.screenshot({ path: `${OUT}/b2-37255-da-chot.png`, fullPage: true });

  // B3: API chặn ở BE (HTTP 400 mong đợi)
  rec('B3 reject', await api(page, 'PUT', '/api/business-minutes/37255/reject', { reason: 'E2E D1' }));
  rec('B3 reassign', await api(page, 'PUT', '/api/business-minutes/37255/reassign', {}));
  await ctx.close();
}
{
  // B3b: admin signer-admin (400 mong đợi)
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await login(page, process.env.DTNN_ADMIN_USER, process.env.DTNN_ADMIN_PASS);
  rec('B3 signer-admin', await api(page, 'PUT', '/api/business-minutes/37255/signer-admin', {}));
  await ctx.close();
}
{
  // B4: 32104 chưa chốt — chỉ mở hộp thoại rồi HUỶ
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await login(page, process.env.DEV_ACC_HN_USER, process.env.DEV_ACC_HN_PASS);
  await openDoc(page, 32104);
  rec('B4 notice count', await page.getByTestId('period-locked-notice').count()); // mong 0
  await page.screenshot({ path: `${OUT}/b4-32104-chua-chot.png`, fullPage: true });
  const reject = page.getByRole('button', { name: /từ chối/i }).first();
  rec('B4 Từ chối enabled?', await reject.isEnabled());
  await reject.click();
  await page.screenshot({ path: `${OUT}/b4-32104-hop-thoai-tu-choi.png` });
  await page.getByRole('button', { name: /huỷ|hủy|đóng/i }).first().click(); // KHÔNG xác nhận

  // B5: AC-2 — Chi cục đi (HN) mở 37255 qua Việc của tôi
  await openDoc(page, 37255);
  await page.getByTestId('period-locked-notice').waitFor();
  rec('B5 notice', await page.getByTestId('period-locked-notice').innerText());
  rec('B5 nút Từ chối disabled?', await page.getByRole('button', { name: /từ chối/i }).first().isDisabled());
  rec('B5 nút Đổi người ký', await page.getByRole('button', { name: /đổi người ký/i }).count());
  await page.screenshot({ path: `${OUT}/b5-37255-chi-cuc-di.png`, fullPage: true });
  await ctx.close();
}
await browser.close();
fs.writeFileSync(new URL('./e2e-d1.result.json', import.meta.url), JSON.stringify(log, null, 2));
