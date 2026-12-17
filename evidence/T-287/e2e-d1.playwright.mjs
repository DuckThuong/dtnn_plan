// T-299 / T-287 D1 — E2E chốt tháng (CHƯA CHẠY — chờ LEAD báo "đã bật").
// Không commit FE, không ghi DB. Mật khẩu chỉ đọc từ biến môi trường (không ghi ra tệp/log).
// Chạy:  node e2e-d1.playwright.mjs <buoc>   với buoc = 1..5  (mỗi bước độc lập, ≤ cửa sổ 20 phút)
// Biến môi trường:
//   FE_URL (mặc định http://localhost:4400)   BE_URL (mặc định http://localhost:8104/api)
//   DOC_PATH (mặc định /business-minutes)     — đường dẫn REST của chứng từ, chỉnh nếu khác
//   USER_KV2 / PASS_KV2   (DEV_ACC_LUONG_CHICUC2_*)
//   USER_ADMIN / PASS_ADMIN (DTNN_ADMIN_*)
//   USER_HN / PASS_HN     (tài khoản HN xem BKCH kho 6)
//   TOKEN_<KV2|ADMIN|HN>  — nếu đã có sẵn bearer token thì bỏ qua đăng nhập UI
//   OUT_DIR (mặc định ./ảnh)
import { chromium } from 'playwright';
import fs from 'node:fs';

const FE = process.env.FE_URL ?? 'http://localhost:4400';
const BE = process.env.BE_URL ?? 'http://localhost:8104/api';
const DOC = process.env.DOC_PATH ?? '/business-minutes';
const OUT = process.env.OUT_DIR ?? './anh';
const LOCKED_MSG = 'Dữ liệu tháng 12/2026 đã chốt, không thể thực hiện.';
const ID_LOCKED = 37255, ID_OPEN = 32104;
fs.mkdirSync(OUT, { recursive: true });

const acc = (k) => ({ user: process.env[`USER_${k}`], pass: process.env[`PASS_${k}`], token: process.env[`TOKEN_${k}`] });
const log = (...a) => console.log(new Date().toISOString(), ...a);
const check = (ok, what) => { log(ok ? 'PASS' : 'FAIL', what); if (!ok) process.exitCode = 1; };

// Đăng nhập UI (Keycloak). Selector chung; chỉnh nếu trang đăng nhập khác.
async function login(page, a) {
  await page.goto(FE);
  const u = page.locator('input[name="username"], #username').first();
  if (await u.waitFor({ state: 'visible', timeout: 20000 }).then(() => true).catch(() => false)) {
    await u.fill(a.user);
    await page.locator('input[name="password"], #password').first().fill(a.pass);
    await page.locator('button[type="submit"], #kc-login').first().click();
  }
  await page.waitForLoadState('networkidle');
}

// Lấy bearer token từ chính request FE gửi lên BE (không in ra log).
async function captureToken(page) {
  for (let i = 0; i < 30; i++) {
    const c = (await page.context().cookies()).find((x) => x.name === 'access_token');
    if (c) return `Bearer ${decodeURIComponent(c.value).replace(/^"|"$/g, '')}`;
    const ls = await page.evaluate(() => localStorage.getItem('access_token') || sessionStorage.getItem('access_token')).catch(() => null);
    if (ls) return `Bearer ${ls}`;
    await page.waitForTimeout(1000);
  }
  log('KHÔNG lấy được token; URL hiện tại:', page.url());
  return await new Promise((res) => {
    const h = (r) => { const t = r.headers()['authorization']; if (t && r.url().includes('/api/')) { page.off('request', h); res(t); } };
    page.on('request', h);
    page.reload();
  });
}

async function api(ctx, token, method, path, body) {
  let r;
  try {
    r = await ctx.request.fetch(`${BE}${DOC}${path}`, {
      method, headers: { Authorization: token, 'Content-Type': 'application/json' },
      data: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) { throw new Error(`fetch ${method} ${path} lỗi: ${String(e.message).split('\n')[0]}`); } // không in call log (có token)
  let j = null; try { j = await r.json(); } catch {}
  return { status: r.status(), j };
}

async function session(browser, key) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const a = acc(key);
  let token = a.token;
  if (!token) { await login(page, a); token = await captureToken(page); }
  return { ctx, page, token };
}

const unwrap = (j) => j?.data ?? j;
const openDoc = async (page, id) => {
  // Mở thẳng chứng từ theo id; nếu FE dùng route khác, chỉnh DOC_ROUTE.
  const route = (process.env.DOC_ROUTE ?? '/document-dynamic/:id').replace(':id', id);
  await page.goto(`${FE}${route}`); await page.waitForLoadState('networkidle');
};

const steps = {
  // T+0..T+2 — kiểm nhanh GET
  async 1(b) {
    const s = await session(b, 'HN');
    for (const [id, locked] of [[ID_LOCKED, true], [ID_OPEN, false]]) {
      const r = await api(s.ctx, s.token, 'GET', `/${id}`);
      const d = unwrap(r.j);
      log(id, 'HTTP', r.status, r.status >= 400 ? JSON.stringify(r.j ?? '').slice(0, 300) : '', 'periodLockedReason=', d?.periodLockedReason, 'canReject=', d?.canReject, 'canChangeSigner=', d?.canChangeSigner);
      if (locked) { check(d?.periodLockedReason === LOCKED_MSG && d?.canReject === false && d?.canChangeSigner === false, `37255 bị chặn`); }
      else check(!d?.periodLockedReason, `32104 không bị chặn`);
    }
  },
  // T+2..T+7 — AC-1 đã chốt, UI
  async 2(b) {
    const s = await session(b, 'KV2');
    await openDoc(s.page, ID_LOCKED);
    const n = s.page.locator('[data-testid="period-locked-notice"]');
    await n.waitFor({ timeout: 15000 });
    check((await n.innerText()).includes(LOCKED_MSG), 'hiện khung cảnh báo đúng câu');
    check(await s.page.getByRole('button', { name: /Đổi người ký/ }).count() === 0, 'không có nút Đổi người ký');
    const rej = s.page.getByRole('button', { name: /Từ chối/ });
    check(await rej.count() === 0 || await rej.first().isDisabled(), 'nút Từ chối bị khoá/ẩn');
    await s.page.screenshot({ path: `${OUT}/b2-37255-da-chot.png`, fullPage: true });
  },
  // T+7..T+10 — AC-1 đã chốt, API (BE chặn dù bỏ qua FE). Chỉ gọi 37255 (đã chốt ⇒ không ghi được).
  async 3(b) {
    const s = await session(b, 'ADMIN');
    const calls = [
      ['PUT', `/${ID_LOCKED}/reject`, { reason: 'E2E D1' }],
      ['PUT', `/${ID_LOCKED}/reassign`, { username: process.env.REASSIGN_TO ?? 'e2e', reason: 'E2E D1' }],
      ['PUT', `/${ID_LOCKED}/signer-admin`, { username: process.env.REASSIGN_TO ?? 'e2e' }],
    ];
    // reassign/signer-admin nằm ở DocSignerController — đường dẫn cùng DOC_PATH
    for (const [m, p, body] of calls) {
      const r = await api(s.ctx, s.token, m, p, body);
      const msg = JSON.stringify(r.j ?? '').slice(0, 400);
      log(m, p, 'HTTP', r.status, msg);
      check(r.status === 400 && String(msg).includes(LOCKED_MSG), `${p} ⇒ 400 + câu chốt`);
    }
    const g = unwrap((await api(s.ctx, s.token, 'GET', `/${ID_LOCKED}`)).j);
    log('37255 approvalStatus =', g?.approvalStatus); // mong đợi ChoDuyet
    check(g?.approvalStatus === 'ChoDuyet', '37255 vẫn ChoDuyet');
  },
  // T+10..T+14 — AC-1 chưa chốt. Chỉ mở hộp thoại rồi HUỶ, KHÔNG xác nhận.
  async 4(b) {
    const s = await session(b, 'ADMIN');
    await openDoc(s.page, ID_OPEN);
    check(await s.page.locator('[data-testid="period-locked-notice"]').count() === 0, '32104 không có cảnh báo');
    const rej = s.page.getByRole('button', { name: /Từ chối/ }).first();
    check(await rej.isEnabled(), 'nút Từ chối bật');
    const chg = s.page.getByRole('button', { name: /Đổi người ký/ }).first();
    check(await chg.isVisible().catch(() => false), 'nút Đổi người ký hiện');
    await rej.click();
    await s.page.screenshot({ path: `${OUT}/b4-32104-hop-thoai-tu-choi.png` });
    await s.page.getByRole('button', { name: /Huỷ|Hủy|Đóng/ }).first().click(); // KHÔNG bấm xác nhận
    await chg.click();
    await s.page.screenshot({ path: `${OUT}/b4-32104-hop-thoai-doi-nguoi-ky.png` });
    await s.page.getByRole('button', { name: /Huỷ|Hủy|Đóng/ }).first().click();
  },
  // T+14..T+17 — AC-2 liên đơn vị: tài khoản Chi cục đi (HN) mở 37255 vẫn bị chặn.
  async 5(b) {
    const s = await session(b, 'HN');
    await openDoc(s.page, ID_LOCKED);
    const n = s.page.locator('[data-testid="period-locked-notice"]');
    await n.waitFor({ timeout: 15000 });
    check((await n.innerText()).includes(LOCKED_MSG), 'HN thấy cùng câu báo 12/2026');
    check(await s.page.getByRole('button', { name: /Đổi người ký/ }).count() === 0, 'không có Đổi người ký');
    const rej = s.page.getByRole('button', { name: /Từ chối/ });
    check(await rej.count() === 0 || await rej.first().isDisabled(), 'Từ chối bị khoá/ẩn');
    await s.page.screenshot({ path: `${OUT}/b5-37255-HN-lien-don-vi.png`, fullPage: true });
  },
};

const n = process.argv[2];
if (!steps[n]) { console.error('Dùng: node e2e-d1.playwright.mjs <1..5>'); process.exit(2); }
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
try { await steps[n](browser); } finally { await browser.close(); }
