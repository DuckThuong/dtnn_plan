'use strict';
/* T-288 (D4) E2E trên DEV (web 10.15.24.72:8095, BE DEV qua gateway) — sau khi LEAD chạy script luật 14221/14222 + refresh-cache.
 * Token: đăng nhập SSO thật qua trang web DEV (cùng cách tools/dev-sql-runner/dev-login.js, tài khoản theo TÊN biến bi-mat.env).
 * KHÔNG dùng admin-cli. Không in/ghi token, mật khẩu.
 * Dữ liệu: bản Dự thảo mới dựng từ chi tiết phiếu mẫu, ghi chú mang dấu E2E-261215 (ghi vào tao-moi.tsv).
 * Dùng: node t288-e2e-dev.js CREATE [ca,...]      — tạo Dự thảo qua API (POST /create)
 *       node t288-e2e-dev.js UI <ca> dry|write     — mở bản Dự thảo trên web DEV, bấm Gửi duyệt, chụp từng popup.
 *                                                    dry: chặn mọi ghi (chỉ xem popup) · write: cho PUT /{id}/submit
 *       node t288-e2e-dev.js API <ca>               — đọc chi tiết + signer-plan (sau Gửi duyệt) */
const fs = require('fs');
const path = require('path');
const { env } = require('./common.js');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = process.env.T288_WEB || 'http://10.15.24.72:8095'; // local: http://localhost:4400 (proxy config-engine -> BE local :8114)
const API = WEB + '/config-engine/api';
const OUT = path.resolve(__dirname, '..', 'T-288', process.env.T288_SUB || 'dev');
const STATE = path.join(OUT, 'e2e-state.json');
const TSV = path.resolve(__dirname, '..', 'tao-moi.tsv');
const TAG = 'E2E-261215';

const CASES = {
  // Luật UNIQUE_SCOPED: BBDC (CONTRACT_GOODS_ID, RECEIVER_WAREHOUSE_ID), BBGN (WAREHOUSE_ID, CONTRACT_NO) — bản mẫu đã Đã duyệt nên
  // bản E2E đổi khoá bộ: BBDC đổi CONTRACT_GOODS_ID (dòng hàng giả, dấu E2E), BBGN đổi sang lô 92272 cùng ngăn 91890 / nhà kho 91889.
  // 38030/38033 (QĐ 398) đã "kết thúc thực hiện" ⇒ không lập mới được; dùng bộ QĐ 20/QĐ-CC-KV3 (37878, NHAP_KHAC, còn mở):
  //   BBDC mẫu 38131 (đã Chờ duyệt ⇒ đổi CONTRACT_GOODS_ID), BBGN 38133 là Dự thảo sẵn có ghi chú "T-288 E2E D4" (gắn bằng ATTACH).
  'ac1-bbdc-khac': { src: 38131, code: 'BBDC', who: 'DEV_ACC_THUKHO_KV3', attrs: { CONTRACT_GOODS_ID: '9500000000261215' },
    expect: 'AC-1: không hỏi PIN, Chờ duyệt, 0 chữ ký người lập, 1 cấp Chờ duyệt BBDC_k1 (bên nhận)' },
  'ac1-bbgn-khac': { src: 38033, code: 'BBGN', who: 'DEV_ACC_LUONG_CHICUC3', attrs: { LOT_ID: '92272' }, warehouseId: 92272,
    expect: 'AC-1: không hỏi PIN, Chờ duyệt, 0 chữ ký người lập, 1 cấp Chờ duyệt BBGN_k1 (bên nhận)' },
  'ac2-bbdc-dcnb': { src: 37537, code: 'BBDC', who: 'DEV_ACC_LUONG_CHICUC3', expect: 'AC-2: như cũ — Gửi duyệt hỏi PIN ký khối người lập (submitSignPin)' },
  // Vòng 2 (15/12 chiều): regression ĐCNB dựng MỚI trên QĐ 15/QĐ-CC-KV3 (37675, hàng VT, PNK 37726/37785 Đã duyệt, lô 92272)
  'ac2-bbgn-dcnb15': { src: 37512, code: 'BBGN', who: 'DEV_ACC_THUKHO_KV3', decision: { id: 37675, no: '15/QĐ-CC-KV3' }, warehouseId: 92272,
    top: { processKey: 'NHAP_VT_DCNB', contractSignDate: '2026-12-11', startDate: '2026-12-11', endDate: '2026-12-15', cancelUser: undefined },
    attrs: { DECISION_NO: '15/QĐ-CC-KV3', CONTRACT_NO: 'TEST_390-QĐ-CDTNN/HĐVC', SOURCE_CONTRACT_NO: 'TEST_390-QĐ-CDTNN/HĐVC', CONTRACT_SIGN_DATE: '2026-12-11',
      STOREHOUSE_ID: '91889', COMPARTMENT_ID: '91890', LOT_ID: '92272', WAREHOUSE_ID: '92272', NH_SELECTED_SITE: '90056', RECEIVER_WAREHOUSE_ID: '90056',
      GOODS_CATEGORY_CODE: 'VT', TOTAL_QTY: '5000', UOM: '2', UNIT_PRICE: '15000000', AMOUNT: '75000000000', DOC_DATE: '2026-12-15', START_DATE: '2026-12-11', END_DATE: '2026-12-15' },
    gridFromSource: ['GOODS'],
    dropAttrs: ['SUPPLIER_NAME', 'DELIVERER_ORG', 'WAREHOUSE_ADDRESS', 'NH_GOODS_UOM_COUNT', 'GOODS_CLASS_TITLE'],
    goods: 'VT', expect: 'AC-2: như cũ — Gửi duyệt hỏi PIN, người lập ký khối của mình (submitSignPin)' },
  'ac2-bbdc-dcnb15': { src: 37537, code: 'BBDC', who: 'DEV_ACC_THUKHO_KV3', decision: { id: 37675, no: '15/QĐ-CC-KV3' }, warehouseId: 91889,
    top: { processKey: 'NHAP_VT_DCNB', contractSignDate: '2026-12-11', startDate: '2026-12-11', endDate: '2026-12-15' },
    attrs: { DECISION_NO: '15/QĐ-CC-KV3', CONTRACT_NO: 'TEST_390-QĐ-CDTNN/HĐVC', CONTRACT_SIGN_DATE: '2026-12-11', STOREHOUSE_ID: '91889', WAREHOUSE_ID: '91889',
      RECEIVER_WAREHOUSE_ID: '90056', GOODS_CATEGORY_CODE: 'VT', CONTRACT_GOODS_ID: '4508', GOODS_ID: '28', GOODS_NAME: 'Máy phát điện 30kVA', UOM: '2',
      UNIT_PRICE: '15000000', TOTAL_QTY: '5000', AMOUNT: '75000000000', NH_SUM_RECONCILE_LINES_CONTRACT_QTY: '5000', DOC_DATE: '2026-12-15', START_DATE: '2026-12-11', END_DATE: '2026-12-15' },
    gridFromSource: ['RECONCILE_LINES'],
    dropAttrs: ['BID_PACKAGE_NO'],
    goods: 'VT', expect: 'AC-2: như cũ — Gửi duyệt hỏi PIN, người lập ký khối của mình (submitSignPin)' },
  // Vòng 3 (15/12, E2E giao diện với code MỚI: FE local :4400 + BE local :8114): Dự thảo mới, đổi lô để tránh UNIQUE_SCOPED (WAREHOUSE_ID, CONTRACT_NO)
  'loc-ac1-bbgn-khac': { src: 38133, code: 'BBGN', who: 'DEV_ACC_THUKHO_KV3', attrs: { LOT_ID: '92274', WAREHOUSE_ID: '92274' }, warehouseId: 92274, dropAttrs: ['WAREHOUSE_ADDRESS'], gridFromSource: ['GOODS'],
    expect: 'AC-1 (local): Gửi duyệt KHÔNG hỏi PIN, Chờ duyệt, 0 DOC_SIGNATURE, chỉ BBGN_k1' },
  'loc-ac2-bbgn-dcnb': { src: 38145, code: 'BBGN', who: 'DEV_ACC_THUKHO_KV3', attrs: { LOT_ID: '92274', WAREHOUSE_ID: '92274' }, warehouseId: 92274, dropAttrs: ['WAREHOUSE_ADDRESS'], gridFromSource: ['GOODS'],
    goods: 'VT', expect: 'AC-2 (local): Gửi duyệt VẪN hỏi PIN (submitSignPin)' },
  'ac2-bbgn-dcnb': { src: 37512, code: 'BBGN', who: 'DEV_ACC_THUKHO_KV3', expect: 'AC-2: như cũ — Gửi duyệt hỏi PIN ký khối người lập (submitSignPin)' },
};

const readState = () => (fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {});
const writeState = (s) => fs.writeFileSync(STATE, JSON.stringify(s, null, 2), 'utf8');
const save = (name, rec) => fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify(rec, null, 2), 'utf8');
const WRITE_RE = /(save|create|update|submit|approve|reject|delete|sign|start|finish|import|upload|cancel)/i;
const READ_POST = /(field-options|grid-rows|search|render|preview|export|template|download|lookup|ref-links|count-by-status|row-flags|unique-check|submitter-check|approval-methods|list-status-options|check|openid-connect)/i;

/** Đăng nhập SSO thật trên web DEV; allowSubmit = cho PUT/POST …/{id}/submit (và signers) của đúng bản ghi. */
async function login(prefix, { allowIds = [] } = {}) {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({ viewport: { width: 1600, height: 950 } });
  const page = await context.newPage();
  const state = { token: null, blocked: [], writes: [] };
  await context.route('**/*', (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    const isWrite = ['PUT', 'PATCH', 'DELETE'].includes(m) || (m === 'POST' && WRITE_RE.test(u) && !READ_POST.test(u));
    if (!isWrite || u.includes('/protocol/openid-connect/')) return r.continue();
    const ok = allowIds.some((id) => new RegExp('/business-minutes/' + id + '/(submit|signers)(\\?|$)').test(u));
    (ok ? state.writes : state.blocked).push(m + ' ' + u.replace(WEB, ''));
    return ok ? r.continue() : r.abort();
  });
  state.netlog = [];
  page.on('response', async (res) => { const u = res.url(); if (u.includes('/api/') && !/\.(js|css|png|svg)/.test(u)) state.netlog.push(res.request().method() + ' ' + res.status() + ' ' + u.replace(WEB, '').slice(0, 160)); });
  page.on('request', (req) => {
    const h = req.headers().authorization;
    if (h && /^Bearer eyJ/.test(h) && req.url().startsWith(WEB)) state.token = h.slice(7);
  });
  await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(2500); }
  }
  await page.locator('input[name=username], #username').first().fill(env(prefix + '_USER'));
  await page.locator('input[name=password], #password').first().fill(env(prefix + '_PASSWORD'));
  await Promise.all([
    page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 30000 }),
    page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
  ]);
  for (let i = 0; i < 30 && !state.token; i++) await page.waitForTimeout(500);
  if (!state.token) throw new Error('đăng nhập SSO ' + prefix + ': không bắt được token');
  const call = async (method, p, body) => {
    const r = await fetch(API + p, { method, headers: { Authorization: 'Bearer ' + state.token, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (_) { /* */ }
    return { status: r.status, json, text };
  };
  return { browser, page, state, call };
}

function toCreate(d) {
  const drop = ['docHeaderId', 'docNo', 'approvalStatus', 'approvedDate', 'signSubmitMode', 'extApprovalNo', 'extApprovalDate',
    'extSendRef', 'extSentAt', 'createdBy', 'createdAt', 'updatedBy', 'updatedAt', 'processInstanceId', 'signatures', 'document',
    'rejectedAt', 'rejectedBy', 'cancelReason', 'cancelledBy', 'cancelledAt', 'completedAt', 'currentFileKey'];
  const p = {};
  for (const [k, v] of Object.entries(d)) if (!drop.includes(k) && v !== null && v !== undefined) p[k] = v;
  p.approvalStatus = 'DuThao';
  p.note = TAG + ' T-288 (nguồn ' + d.docHeaderId + ' ' + d.docNo + ')';
  if (Array.isArray(p.crossRefs)) p.crossRefs = p.crossRefs.map((c) => { const o = Object.assign({}, c); delete o.docCrossRefId; delete o.docHeaderId; return o; });
  return p;
}

async function dialogText(page) {
  const d = page.locator('[role=dialog]:visible, .p-dialog:visible, mat-dialog-container:visible, .cdk-overlay-pane:visible, .p-toast-message:visible, [role=alert]:visible');
  const n = await d.count();
  const out = [];
  for (let i = 0; i < n; i++) out.push((await d.nth(i).innerText().catch(() => '')).replace(/\s+/g, ' ').trim().slice(0, 600));
  return out.filter(Boolean);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const [phase, arg, mode] = process.argv.slice(2);
  const st = readState();

  if (phase === 'CREATE') {
    const only = (arg || '').split(',').filter(Boolean);
    for (const [ca, c] of Object.entries(CASES)) {
      if ((only.length && !only.includes(ca)) || st[ca]) { if (st[ca]) console.log(ca, 'đã có', st[ca].docHeaderId); continue; }
      const s = await login(c.who);
      try {
        const g = await s.call('GET', '/business-minutes/' + c.src);
        const d = g.json && g.json.data;
        if (!d) { console.log(ca, 'GET mẫu http=' + g.status, g.text.slice(0, 300)); continue; }
        const body = toCreate(d);
        if (c.attrs) body.attrs = Object.assign({}, body.attrs, c.attrs);
        if (c.warehouseId) body.warehouseId = c.warehouseId;
        if (c.top) Object.assign(body, c.top);
        if (c.grids) body.gridAttrs = Object.assign({}, body.gridAttrs, c.grids);
        if (c.decision) body.crossRefs = [{ linkDocHeaderId: c.decision.id, linkDocNo: c.decision.no, linkType: 'DECISION', seqNo: 1 }];
        for (const k of ['DOC_NO', 'SIGN_SUBMIT_MODE', ...(c.dropAttrs || [])]) if (body.attrs) delete body.attrs[k];
        for (const g of c.gridFromSource || []) { // dòng lưới lấy từ nguồn SQL của lưới (BE không nhận dòng gõ tay)
          const params = Object.assign({}, body.attrs, { DIRECTION: body.direction, METHOD: body.method, PROCESS_KEY: body.processKey });
          const gr = await s.call('POST', '/business-minutes/grid-rows', { code: c.code, gridKey: g, params });
          const rows = gr.json && gr.json.data;
          console.log(ca, 'grid-rows', g, 'http=' + gr.status, Array.isArray(rows) ? rows.length + ' dòng' : gr.text.slice(0, 300));
          if (Array.isArray(rows)) { body.gridAttrs = Object.assign({}, body.gridAttrs, { [g]: rows }); }
        }
        save('payload-' + ca, { warehouseId: body.warehouseId, attrs: body.attrs, gridKeys: Object.keys(body.gridAttrs || {}) });
        const cr = await s.call('POST', '/business-minutes/create', body);
        const j = cr.json || {}; const nd = j.data || {};
        const rec = { ca, expect: c.expect, at: new Date().toISOString(), who: env(c.who + '_USER'), src: c.src, srcNo: d.docNo, method: d.method,
          http: cr.status, docHeaderId: nd.docHeaderId || null, docNo: nd.docNo || null, approvalStatus: nd.approvalStatus || null,
          message: j.detail || j.message || null, traceId: j.traceId || null };
        save('tao-' + ca, rec);
        console.log(ca, 'create http=' + cr.status, rec.docHeaderId || '', rec.docNo || '', rec.method, (rec.message || '').slice(0, 300));
        if (rec.docHeaderId) {
          st[ca] = { docHeaderId: rec.docHeaderId, docNo: rec.docNo, who: c.who, src: c.src, method: d.method, code: c.code, menu: d.attrs && d.attrs.MENU_CODE };
          writeState(st);
          fs.appendFileSync(TSV, [new Date().toISOString(), 'T-288', 'DOC_HEADER', rec.docHeaderId, rec.docNo, c.code + ' ' + d.method + ' Dự thảo (' + TAG + ', nguồn ' + c.src + ')', rec.who, 'DEV'].join('\t') + '\n', 'utf8');
        }
      } finally { await s.browser.close(); }
    }
  }

  if (phase === 'ATTACH') { // ATTACH <ca> <docHeaderId> <prefix> <method> — gắn bản Dự thảo sẵn có (không tạo mới)
    const [, , , , id, who, method] = process.argv;
    st[arg] = { docHeaderId: Number(id), who, method, code: CASES[arg].code, attached: true };
    writeState(st); console.log('gắn', arg, id, who, method);
  }

  if (phase === 'OPTS') { // OPTS <fieldKey> <prefix> k=v ... — chỉ đọc field-options của BBDC
    const s = await login(process.argv[4]);
    try {
      const qs = new URLSearchParams({ code: 'BBDC', fieldKey: arg });
      for (const kv of process.argv.slice(5)) { const i = kv.indexOf('='); qs.append('p.' + kv.slice(0, i), kv.slice(i + 1)); }
      const r = await s.call('GET', '/business-minutes/field-options?' + qs.toString());
      console.log('http=' + r.status, r.text.slice(0, 3000));
    } finally { await s.browser.close(); }
  }

  if (phase === 'GET') { // GET <path> <prefix> — đọc 1 API
    const s = await login(process.argv[4]);
    try {
      const r = await s.call('GET', arg);
      if (process.env.T288_OUT) fs.writeFileSync(process.env.T288_OUT, r.text, 'utf8');
      console.log('http=' + r.status, r.text.slice(0, 2500));
    } finally { await s.browser.close(); }
  }

  if (phase === 'UI') {
    const v = st[arg]; const c = CASES[arg];
    if (!v) throw new Error('chưa CREATE ' + arg);
    const write = mode === 'write';
    const s = await login(v.who || c.who, { allowIds: write ? [v.docHeaderId] : [] });
    const steps = [];
    const shot = async (label) => {
      const f = 'ui-' + arg + '-' + (write ? 'w' : 'd') + '-' + String(steps.length).padStart(2, '0') + '-' + label + '.png';
      await s.page.screenshot({ path: path.join(OUT, f) });
      const rec = { label, file: f, url: s.page.url().replace(WEB, ''), dialogs: await dialogText(s.page) };
      steps.push(rec); console.log(JSON.stringify(rec).slice(0, 900));
    };
    try {
      const q = 'docCode=' + c.code + '&mode=view&goods=' + (c.goods || 'MUOI') + '&method=' + v.method;
      await s.page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/' + v.docHeaderId + '?' + q, { waitUntil: 'domcontentloaded' });
      await s.page.waitForTimeout(10000);
      await shot('mo-chung-tu');
      const btn = s.page.locator('button:visible').filter({ hasText: /^\s*Gửi duyệt\s*$/ }).first();
      if (!(await btn.count())) throw new Error('không thấy nút Gửi duyệt');
      await btn.click(); await s.page.waitForTimeout(8000);
      await shot('sau-bam-gui-duyet');
      let pinAsked = false;
      for (let i = 0; i < 6; i++) {
        const texts = await dialogText(s.page);
        if (!texts.length) break;
        const all = texts.join(' || ');
        if (/PIN|Ký số khối|Gửi duyệt — Ký số/i.test(all) || (await s.page.locator('input[type=password]:visible').count())) {
          pinAsked = true; await shot('popup-pin');
          if (write && arg.startsWith('ac2') && process.env.T288_PIN) { // AC-2: nhập PIN thử của DEV (biến môi trường, không ghi tệp), ký và gửi
            await s.page.locator('input[type=password]:visible').first().fill(process.env.T288_PIN);
            await s.page.locator('[role=dialog] button:visible, .p-dialog button:visible').filter({ hasText: /Ký số và gửi duyệt/ }).first().click();
            await s.page.waitForTimeout(8000); await shot('sau-ky-so-gui-duyet');
            break;
          }
          if (!write || arg.startsWith('ac2')) { // AC-2: chỉ xác nhận còn hỏi PIN rồi Hủy, không ký
            const cancel = s.page.locator('[role=dialog] button:visible, .p-dialog button:visible').filter({ hasText: /Hủy|Đóng/ }).first();
            if (await cancel.count()) await cancel.click();
            await s.page.waitForTimeout(1500); await shot('huy-pin');
            break;
          }
        }
        // Hình thức gửi duyệt: chọn Trong hệ thống nếu có
        const internal = s.page.locator('label:visible, .p-radiobutton-label:visible, span:visible').filter({ hasText: /Trong hệ thống/ }).first();
        if (await internal.count()) { await internal.click().catch(() => {}); await s.page.waitForTimeout(500); }
        const ok = s.page.locator('[role=dialog] button:visible, .p-dialog button:visible, .p-dialog-footer button:visible')
          .filter({ hasText: /^\s*(Gửi duyệt|Xác nhận|Đồng ý|Tiếp tục|Lưu|Có)\s*$/ }).last();
        if (!(await ok.count())) { await shot('khong-thay-nut'); break; }
        if (!write) { await shot('dry-dung-truoc-nut-' + (await ok.innerText()).trim().replace(/\s+/g, '_')); }
        await ok.click(); await s.page.waitForTimeout(4000);
        await shot('sau-bam-' + i);
      }
      await s.page.waitForTimeout(3000);
      await shot('ket-thuc');
      const rec = { ca: arg, mode: write ? 'write' : 'dry', at: new Date().toISOString(), docHeaderId: v.docHeaderId, docNo: v.docNo, pinAsked,
        writes: s.state.writes, blocked: s.state.blocked, steps, netlog: s.state.netlog };
      save('ui-' + arg + '-' + rec.mode, rec);
      console.log('pinAsked=' + pinAsked, 'writes=' + JSON.stringify(s.state.writes), 'blocked=' + JSON.stringify(s.state.blocked));
    } finally { await s.browser.close(); }
  }

  if (phase === 'SUBMIT') { // SUBMIT <ca> — Gửi duyệt TRONG hệ thống qua API, KHÔNG gửi PIN (AC-1: hình thức khác không ký)
    const v = st[arg]; const c = CASES[arg];
    const s = await login(v.who || c.who);
    try {
      const r = await s.call('PUT', '/business-minutes/' + v.docHeaderId + '/submit', { signSubmitMode: 'INTERNAL' });
      const j = r.json || {};
      const rec = { ca: arg, at: new Date().toISOString(), docHeaderId: v.docHeaderId, http: r.status,
        approvalStatus: j.data && j.data.approvalStatus, message: j.detail || j.message || null, traceId: j.traceId || null };
      save('submit-' + arg, rec);
      console.log(JSON.stringify(rec));
    } finally { await s.browser.close(); }
  }

  if (phase === 'REJECT') { // REJECT <docHeaderId> <prefix> — bên đang giữ cấp Từ chối bản E2E của chính T-288 (giải phóng khoá bộ để lập Dự thảo mới)
    const s = await login(process.argv[4]);
    try {
      const plan = await s.call('GET', '/business-minutes/' + arg + '/signer-plan');
      const r = await s.call('PUT', '/business-minutes/' + arg + '/reject', { reason: TAG + ' T-288: từ chối bản E2E cũ để lập Dự thảo mới cho E2E giao diện local' });
      const j = r.json || {};
      const rec = { at: new Date().toISOString(), docHeaderId: Number(arg), who: env(process.argv[4] + '_USER'), http: r.status,
        approvalStatus: j.data && j.data.approvalStatus, message: j.detail || j.message || null, traceId: j.traceId || null,
        planSteps: ((plan.json && plan.json.data && plan.json.data.steps) || []).map((x) => [x.stepKey, x.signRole, x.state || x.status, x.chosenUsername || x.defaultUsername]) };
      save('reject-' + arg, rec); console.log(JSON.stringify(rec));
    } finally { await s.browser.close(); }
  }

  if (phase === 'API') {
    const v = st[arg]; const c = CASES[arg];
    const s = await login(v.who || c.who);
    try {
      const det = await s.call('GET', '/business-minutes/' + v.docHeaderId);
      const plan = await s.call('GET', '/business-minutes/' + v.docHeaderId + '/signer-plan');
      const d = (det.json && det.json.data) || {};
      const rec = { ca: arg, at: new Date().toISOString(), docHeaderId: v.docHeaderId, docNo: d.docNo, approvalStatus: d.approvalStatus,
        signSubmitMode: d.signSubmitMode, signatures: d.signatures || null, planHttp: plan.status, plan: plan.json && plan.json.data };
      save('api-' + arg, rec);
      console.log(JSON.stringify({ docNo: rec.docNo, approvalStatus: rec.approvalStatus, signSubmitMode: rec.signSubmitMode,
        steps: ((rec.plan && rec.plan.steps) || []).map((x) => [x.stepKey || x.taskKey, x.signRole, x.state || x.status, x.chosenUsername || x.defaultUsername]) }));
    } finally { await s.browser.close(); }
  }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
