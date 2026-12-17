// T-299 — E2E D1 (chuẩn bị sẵn, CHƯA CHẠY tới khi LEAD báo "đã bật").
// Chạy: node e2e-d1.mjs   (cần: npm i playwright trong thư mục KHÁC thư mục này nếu chưa có)
// Biến môi trường (không ghi mật khẩu vào tệp): FE_URL, BE_URL, USER_KV2, PASS_KV2, USER_ADMIN, PASS_ADMIN, USER_HN, PASS_HN
// Không commit FE, không ghi DB. Ca "chưa chốt" chỉ mở hộp thoại rồi Huỷ.
import { chromium } from 'playwright';
import fs from 'node:fs';

const FE = process.env.FE_URL ?? 'http://localhost:4400';
const BE = process.env.BE_URL ?? 'http://localhost:8104';
const OUT = new URL('./shots/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
fs.mkdirSync(OUT, { recursive: true });
const LOCK_MSG = 'Dữ liệu tháng 12/2026 đã chốt, không thể thực hiện.';
const log = [];
const rec = (k, v) => { log.push({ k, v }); console.log(k, JSON.stringify(v)); };

async function login(page, user, pass) {
  await page.goto(FE);
  await page.getByRole('textbox').first().fill(user);
  await page.locator('input[type=password]').fill(pass);
  await page.keyboard.press('Enter');
  await page.waitForLoadState('networkidle');
}
// Token: lấy từ localStorage/sessionStorage sau đăng nhập (tên khoá cần xác nhận khi chạy thật)
async function token(page) {
  return page.evaluate(() => {
    for (const s of [localStorage, sessionStorage])
      for (const k of Object.keys(s)) { const v = s.getItem(k); if (/^eyJ/.test(v ?? '')) return v; }
    return null;
  });
}
const api = async (page, method, path, body) => {
  const t = await token(page);
  const r = await page.request.fetch(`${BE}/api/business-minutes/${path}`, {
    method, headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
    data: body ? JSON.stringify(body) : undefined,
  });
  let j = null; try { j = await r.json(); } catch {}
  return { status: r.status(), body: j };
};

const browser = await chromium.launch();

// Bước 1 + 2 + 3: KV2 (người lập 37255) — API, UI đã chốt, reject/reassign
{
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await login(page, process.env.USER_KV2, process.env.PASS_KV2);
  for (const id of [37255, 32104]) {
    const r = await api(page, 'GET', String(id));
    rec(`B1 GET ${id}`, { status: r.status, periodLockedReason: r.body?.periodLockedReason, canReject: r.body?.canReject, canChangeSigner: r.body?.canChangeSigner });
  }
  await page.goto(`${FE}/business-minutes/37255`); // [cần xác nhận route chi tiết khi chạy thật]
  await page.waitForSelector('[data-testid=period-locked-notice]', { timeout: 15000 });
  rec('B2 notice', await page.getByTestId('period-locked-notice').innerText());
  rec('B2 nút Đổi người ký hiện?', await page.getByRole('button', { name: /Đổi người ký/ }).count());
  rec('B2 nút Từ chối disabled?', await page.getByRole('button', { name: /Từ chối/ }).first().isDisabled());
  await page.screenshot({ path: `${OUT}/b2-37255-chot.png`, fullPage: true });

  const rj = await api(page, 'PUT', '37255/reject', { reason: 'E2E D1' });
  rec('B3 reject 37255', rj);
  await ctx.close();
}
// Bước 3b: admin — reassign / signer-admin
{
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await login(page, process.env.USER_ADMIN, process.env.PASS_ADMIN);
  rec('B3 reassign 37255', await api(page, 'PUT', '37255/reassign', {}));
  rec('B3 signer-admin 37255', await api(page, 'PUT', '37255/signer-admin', {}));
  await ctx.close();
}
// Bước 4: 32104 chưa chốt — chỉ mở hộp thoại rồi Huỷ
{
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await login(page, process.env.USER_HN, process.env.PASS_HN);
  await page.goto(`${FE}/business-minutes/32104`);
  await page.waitForLoadState('networkidle');
  rec('B4 notice?', await page.getByTestId('period-locked-notice').count());
  const bt = page.getByRole('button', { name: /Từ chối/ }).first();
  rec('B4 Từ chối disabled?', await bt.isDisabled());
  await bt.click();
  await page.screenshot({ path: `${OUT}/b4-32104-hop-thoai.png`, fullPage: true });
  await page.getByRole('button', { name: /Huỷ|Hủy/ }).first().click(); // KHÔNG bấm xác nhận
  // Bước 5: Chi cục đi (HN) mở 37255
  await page.goto(`${FE}/business-minutes/37255`);
  await page.waitForSelector('[data-testid=period-locked-notice]', { timeout: 15000 });
  rec('B5 notice', await page.getByTestId('period-locked-notice').innerText());
  rec('B5 Đổi người ký?', await page.getByRole('button', { name: /Đổi người ký/ }).count());
  await page.screenshot({ path: `${OUT}/b5-37255-hn.png`, fullPage: true });
  await ctx.close();
}
await browser.close();
fs.writeFileSync(new URL('./ket-qua.json', import.meta.url), JSON.stringify({ LOCK_MSG, log }, null, 2));
