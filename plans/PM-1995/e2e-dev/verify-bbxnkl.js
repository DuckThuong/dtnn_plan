'use strict';
/*
 * PM-1995 — kiểm trên DEV: BBXNKL bản Dự thảo, mở Chỉnh sửa, đổi "Bên A — Họ tên" thì "Chức vụ" đổi theo.
 * CHỈ ĐỌC: chặn mọi PUT/DELETE/PATCH và POST có URL ghi dữ liệu; KHÔNG bấm Lưu/Gửi duyệt/...
 * Dùng: node verify-bbxnkl.js <DOC_HEADER_ID> <stage: explore|run>
 * Không in/ghi mật khẩu, token, header.
 */
const fs = require('fs');
const path = require('path');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://10.15.24.72:8095';
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const OUT = __dirname;

const DOC_ID = process.argv[2] || '14093';
const STAGE = process.argv[3] || 'explore';
const DEPUTY = process.env.PM_DEPUTY || 'T123 Duyệt';
const CHIEF = process.env.PM_CHIEF || 'T175 Chi cục trưởng';

function env(name) {
  const line = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(name + '='));
  if (!line) throw new Error('thiếu ' + name);
  return line.slice(name.length + 1).trim();
}

const logFile = path.join(OUT, `requests-${DOC_ID}-${STAGE}.log`);
fs.writeFileSync(logFile, `# ${new Date().toISOString()} doc=${DOC_ID} stage=${STAGE}\n`);
const log = (s) => fs.appendFileSync(logFile, s + '\n');
const WRITE_RE = /save|create|update|submit|approve|reject|cancel|delete|start|finish|sign|workflow/i;
const blocked = [];
const nonGet = [];

function pathOnly(u) {
  try { const x = new URL(u); return x.origin + x.pathname; } catch (_) { return u.split('?')[0]; }
}

async function main() {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
    await context.route('**/*', (route) => {
      const req = route.request();
      const m = req.method().toUpperCase();
      if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return route.continue();
      const p = pathOnly(req.url());
      nonGet.push(`${m} ${p}`);
      const isLogin = /\/realms\/.+\/(login-actions|protocol\/openid-connect\/token)/.test(p);
      const block = !isLogin && (['PUT', 'DELETE', 'PATCH'].includes(m) || (m === 'POST' && WRITE_RE.test(req.url())));
      log(`${block ? 'BLOCKED' : 'ALLOWED'} ${m} ${p}`);
      if (block) { blocked.push(`${m} ${p}`); return route.abort(); }
      return route.continue();
    });
    const page = await context.newPage();
    page.on('dialog', (d) => { log(`DIALOG ${d.type()}: ${d.message()}`); d.dismiss().catch(() => {}); });

    // Đăng nhập (giống dev-login.js)
    await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2500);
    if (!(await page.locator('input[name=username], #username').count())) {
      const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
      if (await btn.count()) { await btn.click(); await page.waitForTimeout(2500); }
    }
    await page.locator('input[name=username], #username').first().fill(env('DTNN_ADMIN_USER'));
    await page.locator('input[name=password], #password').first().fill(env('DTNN_ADMIN_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 30000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    await page.waitForTimeout(4000);
    log('LOGIN_DONE');

    const viewUrl = `${WEB}/document-dynamic/import/${DOC_ID}?docCode=BBXNKL&mode=view&goods=LT&method=NHAP_KHAC`;
    await page.goto(viewUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(8000);
    await page.screenshot({ path: path.join(OUT, `${DOC_ID}-00-xem.png`), fullPage: true });

    const editBtn = page.locator('button').filter({ hasText: /^\s*Chỉnh sửa\s*$/ });
    const editCount = await editBtn.count();
    log(`EDIT_BUTTON_COUNT ${editCount}`);
    let openedBy = '';
    if (editCount > 0 && await editBtn.first().isVisible()) {
      await editBtn.first().click();
      openedBy = 'nút Chỉnh sửa';
    } else {
      await page.goto(viewUrl.replace('mode=view', 'mode=edit'), { waitUntil: 'domcontentloaded' });
      openedBy = 'URL mode=edit';
    }
    await page.waitForTimeout(8000);
    log(`OPENED_BY ${openedBy} url=${pathOnly(page.url())}`);

    const readFields = async () => page.evaluate(() => {
      const res = {};
      const all = Array.from(document.querySelectorAll('label, .field-label, span, div'));
      for (const lab of all) {
        const t = (lab.childNodes.length && Array.from(lab.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim()) || '';
        if (!/^(Họ tên|Chức vụ)/.test(t)) continue;
        let box = lab.closest('[data-field-key], .field, .form-field, .p-field, .col, [class*="col-"]') || lab.parentElement;
        const key = box && (box.getAttribute('data-field-key') || '');
        const val = box ? box.innerText.replace(/\s+/g, ' ').trim() : '';
        (res[t] = res[t] || []).push({ key, val: val.slice(0, 200) });
      }
      return res;
    });

    if (STAGE === 'explore') {
      await page.screenshot({ path: path.join(OUT, `${DOC_ID}-01-sua-explore.png`), fullPage: true });
      const info = await readFields();
      fs.writeFileSync(path.join(OUT, `${DOC_ID}-explore-fields.json`), JSON.stringify(info, null, 2));
      const html = await page.evaluate(() => {
        const out = [];
        document.querySelectorAll('*').forEach((el) => {
          if (el.children.length === 0 && /Họ tên|Chức vụ|Bên A/.test(el.textContent || '')) {
            let p = el; const chain = [];
            for (let i = 0; i < 5 && p; i++) { chain.push(p.tagName + (p.id ? '#' + p.id : '') + (p.className && typeof p.className === 'string' ? '.' + p.className.trim().split(/\s+/).join('.') : '') + (p.getAttribute && p.getAttribute('data-field-key') ? `[fk=${p.getAttribute('data-field-key')}]` : '')); p = p.parentElement; }
            out.push((el.textContent || '').trim().slice(0, 60) + ' <= ' + chain.join(' < '));
          }
        });
        return out.join('\n');
      });
      fs.writeFileSync(path.join(OUT, `${DOC_ID}-explore-dom.txt`), html);
      const buttons = await page.locator('button').allInnerTexts();
      fs.writeFileSync(path.join(OUT, `${DOC_ID}-explore-buttons.txt`), buttons.map((b) => b.trim()).filter(Boolean).join('\n'));
    } else {
      await runSteps(page);
    }

    // Rời form KHÔNG lưu: đóng trang luôn.
    log('CLOSE_WITHOUT_SAVE');
  } finally {
    log('--- NON-GET (' + nonGet.length + ') ---');
    nonGet.forEach((r) => log('  ' + r));
    log('--- BLOCKED (' + blocked.length + ') ---');
    blocked.forEach((r) => log('  ' + r));
    await browser.close();
  }
}

const results = [];

function group(page, label) {
  return page.locator('div.cmm-form-group').filter({ has: page.locator('label', { hasText: new RegExp('^\\s*' + label + '\\s*\\*?\\s*$') }) }).first();
}

async function readGroup(page, label) {
  const g = group(page, label);
  return g.evaluate((el) => {
    const inp = el.querySelector('input, textarea');
    const sel = el.querySelector('.p-select-label, .p-dropdown-label, [role=combobox]');
    const text = el.innerText.replace(/\s+/g, ' ').trim();
    return { input: inp ? inp.value : null, selectLabel: sel ? (sel.innerText || sel.value || '').trim() : null, text };
  });
}

async function shot(page, name) {
  const g = group(page, 'Bên A — Họ tên');
  await g.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const row = g.locator('xpath=..');
  const file = path.join(OUT, name);
  await row.screenshot({ path: file });
  await page.screenshot({ path: file.replace('.png', '-full.png') });
  return file;
}

async function choose(page, name) {
  const g = group(page, 'Bên A — Họ tên');
  await g.scrollIntoViewIfNeeded();
  const trigger = g.locator('.p-select, .p-dropdown, [role=combobox], select').first();
  const tag = await trigger.evaluate((e) => e.tagName);
  if (tag === 'SELECT') { await trigger.selectOption({ label: name }); return; }
  await trigger.click();
  await page.waitForTimeout(1200);
  const filter = page.locator('.p-select-overlay input, .p-dropdown-panel input, .p-select-filter, .p-dropdown-filter').first();
  if (await filter.count() && await filter.isVisible()) { await filter.fill(name); await page.waitForTimeout(1200); }
  const opt = page.locator('[role=option]').filter({ hasText: new RegExp('^\\s*' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$') }).first();
  await opt.scrollIntoViewIfNeeded();
  await opt.click();
  await page.waitForTimeout(3000);
}

async function runSteps(page) {
  const dom = await group(page, 'Bên A — Họ tên').evaluate((el) => el.outerHTML.replace(/<!--.*?-->/g, '').slice(0, 3000));
  fs.writeFileSync(path.join(OUT, `${DOC_ID}-ho-ten-dom.html`), dom);
  const step = async (title, expectPos, act) => {
    if (act) await act();
    const name = await readGroup(page, 'Bên A — Họ tên');
    const pos = await readGroup(page, 'Bên A — Chức vụ');
    const posVal = pos.input !== null ? pos.input : pos.text.replace(/^Bên A — Chức vụ\s*/, '');
    const nameVal = name.selectLabel || name.input || name.text;
    const file = await shot(page, `${DOC_ID}-${String(results.length + 1).padStart(2, '0')}-${title}.png`);
    const ok = expectPos == null ? null : posVal === expectPos;
    results.push({ title, hoTen: nameVal, chucVu: posVal, expect: expectPos, ok, file: path.basename(file) });
    log(`STEP ${title}: hoTen="${nameVal}" chucVu="${posVal}" expect="${expectPos}" ok=${ok}`);
  };
  await step('truoc', null, null);
  await step('chon-pho-cct', 'Phó Chi cục trưởng', () => choose(page, DEPUTY));
  await step('chon-lai-cct', 'Chi cục trưởng', () => choose(page, CHIEF));
  await step('chon-lai-pho-cct', 'Phó Chi cục trưởng', () => choose(page, DEPUTY));
  fs.writeFileSync(path.join(OUT, `${DOC_ID}-results.json`), JSON.stringify(results, null, 2));
}

main().then(() => console.log('XONG; log: ' + logFile)).catch((e) => { console.error('LỖI: ' + e.message); log('ERROR ' + e.message); process.exit(1); });
