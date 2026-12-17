// T-439 AC-3/AC-5 chạy THẬT trên bản Dự thảo tự tạo: tạo → Xem (mẫu) → Tải lên Word → Xem ra bản tải lên → Gỡ → Xem + Tải file về bản mẫu → xoá.
// Ghi DEV chỉ trên bản vừa tạo; mọi lệnh submit / approve / cancel bị chặn cứng.
const fs = require('fs'), cp = require('child_process'), crypto = require('crypto'), { pathToFileURL } = require('url');
const MARK = 'T439 BAN TAI LEN';
const OUT = __dirname + '/out';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 12);
const pdfText = async (buf) => {
  const lib = await import(pathToFileURL('C:/Users/thuongtd6/Desktop/FPT/DTNN/code/fe-angular/node_modules/pdfjs-dist/legacy/build/pdf.mjs').href);
  const d = await lib.getDocument({ data: new Uint8Array(buf), verbosity: 0 }).promise; let s = '';
  for (let i = 1; i <= d.numPages; i++) s += (await (await d.getPage(i)).getTextContent()).items.map((x) => x.str).join(' ') + ' ';
  return s.replace(/\s+/g, ' ');
};
const docxHasMark = (f) => cp.execFileSync('powershell', ['-NoProfile', '-Command', `Add-Type -AssemblyName System.IO.Compression.FileSystem; $z=[IO.Compression.ZipFile]::OpenRead('${f}'); $r=New-Object IO.StreamReader($z.GetEntry('word/document.xml').Open()); $r.ReadToEnd().Contains('${MARK}'); $z.Dispose()`]).toString().trim();
module.exports = async ({ page, ctx, api, log, BASE, auth }) => {
  fs.mkdirSync(OUT, { recursive: true });
  // Chặn gửi duyệt và chuyển hướng BE local nằm ở proxy.cjs (không dùng ctx.route: làm rơi nội dung tệp tải lên).
  let id = null, last = null;
  page.on('response', async (r) => {
    const u = r.url(), m = r.request().method();
    if (m === 'POST' && /business-minutes\/create/.test(u)) log('CREATE', r.status(), (await r.text()).slice(0, 300));
    if (id && new RegExp(`/${id}/(render|draft-word)`).test(u)) { log('  API', m, r.status(), u.replace(BASE, '')); if (/\/render/.test(u) && /pdf/.test(r.headers()['content-type'] || '')) last = await r.body().catch(() => null); }
  });
  const dd = (lab) => page.locator('label', { hasText: new RegExp('^\\s*' + lab) }).first().locator('xpath=following::*[contains(@class,"p-select") or contains(@class,"p-dropdown")][1]');
  const pick = async (lab, rx) => { await dd(lab).click({ timeout: 8000 }); await page.waitForTimeout(800); await page.locator('[role=option]').filter({ hasText: rx }).first().click({ timeout: 8000 }); await page.waitForTimeout(1500); };
  const dlg = () => page.locator('.doc-print-dialog').last();
  const btns = async () => JSON.stringify((await dlg().locator('button:visible').evaluateAll((b) => b.map((x) => (x.innerText || '').trim()))).filter(Boolean));
  const open = async () => {
    last = null; await page.goto(`${BASE}/document-management/${id}`);
    const b = page.locator('button', { hasText: /^\s*Xem văn bản\s*$/ }).first(); await b.waitFor({ timeout: 120000 }); await page.waitForTimeout(5000); await b.click();
    await dlg().waitFor({ timeout: 30000 }); await page.waitForTimeout(12000);
  };
  const seen = async (tag) => { if (!last) { log(tag, 'KHÔNG bắt được PDF'); return; } fs.writeFileSync(`${OUT}/${tag}.pdf`, last); const t = await pdfText(last); log(tag, 'PDF', last.length, 'byte, có dấu tải lên =', t.includes(MARK), '| nút', await btns()); await page.screenshot({ path: `${OUT}/${tag}.png` }); };
  const down = async (tag) => { const [f] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), dlg().getByTestId('preview-download-word').click()]); const p = `${OUT}/${tag}.docx`; await f.saveAs(p); log(tag, 'TẢI', f.suggestedFilename(), fs.statSync(p).size, 'byte sha', sha(fs.readFileSync(p)), 'có dấu =', docxHasMark(p)); await page.waitForTimeout(1500); return p; };
  try {
    if (process.env.ID) { id = process.env.ID; log('DÙNG LẠI BẢN TỰ TẠO', id); } else {
    await page.waitForTimeout(3000); await page.goto(BASE + '/document-management/create');
    await page.locator('label', { hasText: /^\s*Loại hàng/ }).first().waitFor({ timeout: 120000 }); await page.waitForTimeout(15000);
    await pick('Loại hàng', /Lương thực/); await pick('Hình thức', /Nhập khác/);
    await page.locator('label', { hasText: /^\s*Trích yếu/ }).first().locator('xpath=following::textarea[1]').fill('E2E T-439 go Word');
    await page.locator('label', { hasText: /^\s*Lý do nhập/ }).first().locator('xpath=following::*[self::textarea or self::input][1]').fill('E2E T-439 kiem thu').catch(() => log('không có ô Lý do nhập'));
    await page.getByRole('button', { name: /Thêm dòng/ }).first().click({ timeout: 8000 }); await page.waitForTimeout(1500);
    const row = page.locator('tbody tr').filter({ has: page.locator('.p-select') }).first();
    await row.locator('.p-select').nth(0).click(); await page.waitForTimeout(1000); await page.locator('[role=option]').filter({ hasText: /khu vực I\s*$/ }).first().click(); await page.waitForTimeout(1200);
    await row.locator('.p-select').nth(1).click(); await page.waitForTimeout(1200); await page.locator('[role=option]').first().click(); await page.waitForTimeout(1200);
    const inp = row.locator('input').filter({ visible: true }).last(); await inp.click(); await inp.fill('100'); await page.keyboard.press('Tab');
    const di = page.locator('label', { hasText: /^\s*Ngày ban hành\s*\*?\s*$/ }).first().locator('xpath=following::input[1]');
    await di.click(); await page.keyboard.type('17/12/2026', { delay: 60 }); await page.keyboard.press('Enter'); await page.waitForTimeout(500); await page.keyboard.press('Tab'); await page.waitForTimeout(800);
    const rp = page.waitForResponse((r) => /business-minutes\/create/.test(r.url()) && r.request().method() === 'POST', { timeout: 60000 });
    await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click();
    const j = await (await rp).json(); const d = j.data; id = typeof d === 'object' && d ? (d.docHeaderId || d.id) : d;
    if (!id) { await page.waitForTimeout(4000); id = (page.url().match(/document-management\/(\d+)/) || [])[1]; }
    log('ID TỰ TẠO', id); if (!id) throw new Error('không có id');
    await page.waitForTimeout(4000);
    }

    log('\n# 1. Bản dựng theo mẫu'); await open(); await seen('1-mau'); const tpl = await down('1-mau');
    cp.execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', __dirname + '/chen-dau.ps1', tpl, OUT + '/2-da-sua.docx', MARK]);
    log('Tệp sẽ tải lên sha', sha(fs.readFileSync(OUT + '/2-da-sua.docx')), 'có dấu =', docxHasMark(OUT + '/2-da-sua.docx'));
    log('\n# 2. Tải lên'); last = null; await page.locator('[data-testid=preview-upload-word-input]').setInputFiles(OUT + '/2-da-sua.docx'); await page.waitForTimeout(15000);
    await seen('2-sau-tai-len'); await down('2-sau-tai-len');
    log('\n# 2b. Mở lại trang'); await open(); await seen('2b-mo-lai');
    log('\n# 3. Gỡ'); last = null; await dlg().getByTestId('preview-remove-word').click(); await page.waitForTimeout(15000);
    await seen('3-sau-go'); log('số nút Gỡ', await dlg().getByTestId('preview-remove-word').count()); await down('3-sau-go');
    log('\n# 3b. Mở lại trang'); await open(); await seen('3b-mo-lai'); log('số nút Gỡ', await dlg().getByTestId('preview-remove-word').count());
    log('trạng thái', JSON.stringify((await api('GET', `/config-engine/api/business-minutes/${id}`)).body.data.approvalStatus), 'draft-word/status', JSON.stringify((await api('GET', `/config-engine/api/business-minutes/${id}/draft-word/status`)).body.data));
  } catch (e) { log('LỖI', e.message.split('\n').slice(0, 3).join(' ')); await page.screenshot({ path: OUT + '/loi.png', fullPage: true }); log('TOAST', JSON.stringify(await page.locator('.p-toast-message, .p-error').allTextContents())); } finally {
    if (id) { const r = await ctx.request.fetch(BASE + '/config-engine/api/business-minutes/delete/' + id, { method: 'DELETE', headers: { authorization: auth, 'x-doc-screen': 'DOCUMENT_MANAGEMENT' } }); log('\nXOÁ', id, r.status(), (await r.text()).slice(0, 200)); }
  }
};
