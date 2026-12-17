// T-299 / T-287 D1 — E2E chốt tháng. CHƯA CHẠY: chờ LEAD báo "đã bật".
// Chạy: node e2e-d1.playwright.js   (cần: npm i playwright; env bên dưới, KHÔNG ghi mật khẩu vào tệp/log)
// Không ghi DB: chỉ GET, 2 PUT bị BE chặn (400), ca "chưa chốt" mở hộp thoại rồi Huỷ.
const { chromium } = require('playwright');
const fs = require('fs');

const FE = process.env.FE_URL || 'http://localhost:4400';
const BE = process.env.BE_URL || 'http://localhost:8104';
const OUT = __dirname + '/shots';
const LOCKED_MSG = 'Dữ liệu tháng 12/2026 đã chốt, không thể thực hiện.';
const ACCS = {
  kv2:   { u: process.env.DEV_ACC_LUONG_CHICUC2_USER, p: process.env.DEV_ACC_LUONG_CHICUC2_PASS },
  admin: { u: process.env.DTNN_ADMIN_USER,            p: process.env.DTNN_ADMIN_PASS },
  hn:    { u: process.env.DEV_ACC_HN_USER,            p: process.env.DEV_ACC_HN_PASS },
};
const log = [];
const rec = (k, v) => { log.push({ k, v }); console.log(k, JSON.stringify(v)); };

async function login(page, acc) {
  await page.goto(FE);
  await page.locator('input[type="text"],input[name*="user" i]').first().fill(acc.u);
  await page.locator('input[type="password"]').first().fill(acc.p);
  await page.keyboard.press('Enter');
  await page.waitForLoadState('networkidle');
}
const token = (page) => page.evaluate(() =>
  localStorage.getItem('access_token') || sessionStorage.getItem('access_token') || localStorage.getItem('token'));
async function api(page, method, path, body) {
  const t = await token(page);
  const r = await page.request.fetch(BE + path, {
    method, headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
    data: body ? JSON.stringify(body) : undefined,
  });
  let j = null; try { j = await r.json(); } catch (_) {}
  return { status: r.status(), body: j };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();

  // Bước 1+2+3: KV2 — kiểm nhanh, UI 37255, API chặn
  let ctx = await browser.newContext(); let page = await ctx.newPage();
  await login(page, ACCS.kv2);
  for (const id of [37255, 32104]) {
    const r = await api(page, 'GET', `/api/business-minutes/${id}`);
    const d = r.body && (r.body.data || r.body);
    rec('B1 GET ' + id, { status: r.status, periodLockedReason: d?.periodLockedReason, canReject: d?.canReject, canChangeSigner: d?.canChangeSigner });
  }
  await page.goto(`${FE}/business-minutes/37255`); // [chỉnh route theo FE nếu khác]
  await page.waitForSelector('[data-testid=period-locked-notice]');
  rec('B2 notice', await page.locator('[data-testid=period-locked-notice]').innerText());
  await page.screenshot({ path: OUT + '/b2-37255-locked.png', fullPage: true });

  const rej = await api(page, 'PUT', '/api/business-minutes/37255/reject', { reason: 'E2E D1' });
  rec('B3 reject 37255', rej); // mong đợi 400 + LOCKED_MSG
  await ctx.close();

  // B3 (tiếp): reassign / signer-admin bằng Quản trị
  ctx = await browser.newContext(); page = await ctx.newPage();
  await login(page, ACCS.admin);
  for (const p of ['reassign', 'signer-admin']) {
    rec('B3 ' + p + ' 37255', await api(page, 'PUT', `/api/business-minutes/37255/${p}`, {}));
  }
  // B4: chưa chốt 32104 — chỉ mở hộp thoại rồi Huỷ
  await page.goto(`${FE}/business-minutes/32104`);
  await page.waitForLoadState('networkidle');
  rec('B4 notice count', await page.locator('[data-testid=period-locked-notice]').count()); // mong đợi 0
  await page.screenshot({ path: OUT + '/b4-32104-open.png', fullPage: true });
  const rejBtn = page.getByRole('button', { name: /Từ chối/ });
  if (await rejBtn.isEnabled()) {
    await rejBtn.click();
    await page.screenshot({ path: OUT + '/b4-32104-dialog.png' });
    await page.getByRole('button', { name: /Huỷ|Hủy/ }).click(); // KHÔNG bấm xác nhận
  }
  await ctx.close();

  // B5: AC-2 — tài khoản Chi cục đi (HN) mở 37255
  ctx = await browser.newContext(); page = await ctx.newPage();
  await login(page, ACCS.hn);
  await page.goto(`${FE}/business-minutes/37255`);
  await page.waitForSelector('[data-testid=period-locked-notice]');
  rec('B5 notice', await page.locator('[data-testid=period-locked-notice]').innerText());
  await page.screenshot({ path: OUT + '/b5-37255-hn.png', fullPage: true });
  rec('B5 reject HN', await api(page, 'PUT', '/api/business-minutes/37255/reject', { reason: 'E2E D1' }));
  await ctx.close();

  fs.writeFileSync(OUT + '/ket-qua.json', JSON.stringify(log, null, 2));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
