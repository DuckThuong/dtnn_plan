'use strict';
/* T-310 AC-3/AC-5 E2E (CHỈ ĐỌC — chặn create/update/submit/delete/save): FE local :4400, SSO thật DTNN_ADMIN.
 * BE local :8114 KHÔNG lên (gradlew lỗi) => chuyển /config-engine/api/* sang BE DEV web 10.15.24.72:8095 (cùng DB DEV) bằng route của trình duyệt.
 * Mở chứng từ gốc cây (view), bấm "+" trên node cây có tên BBĐC / LNK, chụp form tạo mới, đọc DOM ô "Năm kế hoạch".
 * node ui-ac3-ac5.js <docId:docCode> <outDir>. KHÔNG ghi token / mật khẩu. */
const fs = require('fs');
const path = require('path');
const { env } = require('../../T-308/e2e/lib');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://localhost:4400';
const DEVBE = 'http://10.15.24.72:8095';

(async () => {
  const [docArg, out] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1700, height: 1100 } });
  const blocked = [];
  const net = [];
  await ctx.route('**/*', async (route) => {
    const r = route.request();
    const u = r.url();
    const m = r.method();
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(m) && /\/(create|update|submit|delete|save|approve|cancel)(\?|$|\/)/i.test(u)) {
      blocked.push(m + ' ' + u);
      return route.abort();
    }
    if (u.startsWith(WEB + '/config-engine/api/')) {
      const target = DEVBE + u.slice(WEB.length);
      try {
        const resp = await route.fetch({ url: target });
        net.push(`${m} ${resp.status()} ${u.slice(WEB.length).slice(0, 200)}`);
        return route.fulfill({ response: resp });
      } catch (e) { net.push(`${m} ERR ${u.slice(WEB.length)} ${e.message}`); return route.abort(); }
    }
    return route.continue();
  });
  const page = await ctx.newPage();
  await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  for (let i = 0; i < 20 && !(await page.locator('input[name=username], #username').count()); i++) {
    const btn0 = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn0.count()) break;
    await page.waitForTimeout(1000);
  }
  await page.screenshot({ path: path.join(out, '_login.png') });
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(3000); }
  }
  await page.locator('input[name=username], #username').first().fill(env('DTNN_ADMIN_USER'));
  await page.locator('input[name=password], #password').first().fill(env('DTNN_ADMIN_PASSWORD'));
  await Promise.all([
    page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 40000 }),
    page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
  ]);
  await page.waitForTimeout(4000);
  const [id, code] = docArg.split(':');
  await page.goto(`${WEB}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=${code}&mode=view`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(14000);
  await page.screenshot({ path: path.join(out, `00-goc-${id}.png`) });
  const addTitles = await page.locator('.wf-tree-addicon').evaluateAll((els) => els.map((e) => e.getAttribute('title')));
  const result = { at: new Date().toISOString(), doc: docArg, addTitles, forms: [] };
  console.log('ADD', JSON.stringify(addTitles));
  for (const [tag, re] of [['BBDC', /đối chiếu/i], ['LNK', /lệnh nhập kho/i]]) {
    const idx = addTitles.findIndex((t) => t && re.test(t));
    if (idx < 0) { result.forms.push({ tag, note: 'không thấy nút + trên cây' }); continue; }
    const from = net.length;
    await page.locator('.wf-tree-addicon').nth(idx).click();
    await page.waitForTimeout(12000);
    const info = await page.evaluate(() => {
      const labels = [...document.querySelectorAll('label, span, div')].filter((e) => e.children.length === 0 && /^\s*Năm kế hoạch\s*\*?\s*$/.test(e.textContent || ''));
      return labels.slice(0, 3).map((lab) => {
        let box = lab;
        for (let i = 0; i < 5 && box; i++) {
          box = box.parentElement;
          if (box && box.querySelector('input, textarea, select, [readonly], .p-inputtext, .label-value')) break;
        }
        const ctl = box ? box.querySelector('input, textarea, select') : null;
        const visible = (lab.offsetParent !== null);
        return {
          labelText: lab.textContent.trim(), visible,
          containerText: box ? box.innerText.replace(/\s+/g, ' ').trim().slice(0, 200) : null,
          control: ctl ? {
            tag: ctl.tagName, value: ctl.value, disabled: ctl.disabled, readOnly: ctl.readOnly,
            attrDisabled: ctl.getAttribute('disabled'), attrReadonly: ctl.getAttribute('readonly'), ariaDisabled: ctl.getAttribute('aria-disabled'),
          } : null,
          containerHtml: box ? box.outerHTML.slice(0, 1500) : null,
        };
      });
    });
    const file = `${tag}-tao-moi.png`;
    await page.screenshot({ path: path.join(out, file) });
    const el = page.locator('text=/^\\s*Năm kế hoạch/').first();
    if (await el.count()) { await el.scrollIntoViewIfNeeded().catch(() => {}); await page.screenshot({ path: path.join(out, `${tag}-tao-moi-o-nam-kh.png`) }); }
    result.forms.push({ tag, addTitle: addTitles[idx], url: page.url(), info, file, requests: net.slice(from).filter((s) => /source|option|field|PLAN|template|tree|form/i.test(s)).slice(0, 40) });
    console.log(tag, JSON.stringify(info).slice(0, 1500));
    // đóng form: quay lại trang gốc
    await page.goto(`${WEB}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=${code}&mode=view`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
  }
  result.blocked = blocked;
  fs.writeFileSync(path.join(out, 'ui-log.json'), JSON.stringify(result, null, 1), 'utf8');
  await browser.close();
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
