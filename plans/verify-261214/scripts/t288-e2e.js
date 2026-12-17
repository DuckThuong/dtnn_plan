'use strict';
/* T-288 (D4) E2E local: BBĐC/BBGN hình thức khác — Gửi duyệt người lập KHÔNG ký, bên nhận là cấp Chờ duyệt duy nhất;
 * regression ĐCNB (PM-1990/1947/1988) không đổi.
 * Token: Keycloak password grant (tài khoản theo TÊN biến trong bi-mat.env). Không in/ghi token, mật khẩu.
 * BE LOCAL :8114. Dữ liệu: bản Dự thảo mới dựng từ chi tiết phiếu mẫu (nhập hàng không có Nhân bản), dấu E2E-261215.
 * Dùng: node t288-e2e.js PREP | CREATE | SUBMIT <ca> | CLEAN
 *   PREP   — chỉ đọc chi tiết phiếu mẫu, ghi ../T-288/mau-<ca>.json
 *   CREATE — tạo Dự thảo (KHÔNG Gửi duyệt), ghi ../T-288/e2e-state.json
 *   SUBMIT — CHỈ chạy sau khi LEAD báo đã chạy script update-nhap-hang-261215 + refresh-cache
 *   CLEAN  — xoá các bản đã tạo còn Dự thảo (DELETE /business-minutes/delete/{id}) */
const fs = require('fs');
const path = require('path');

const LOCAL = 'http://localhost:' + (process.env.BE_PORT || '8114') + '/api';
const TOKEN_URL = 'http://10.15.24.36:7080/realms/dtnn/protocol/openid-connect/token';
const ROOT = path.resolve(__dirname, '..', '..', '..');
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const BACKEND_YML = path.join(ROOT, 'code', 'backend', 'category-service', 'src', 'main', 'resources', 'backend.yml');
const OUT = path.resolve(__dirname, '..', 'T-288');
const STATE = path.join(OUT, 'e2e-state.json');
const TAG = 'E2E-261215';

// ca → phiếu mẫu (DEV) + tài khoản người lập (bên nhận) theo tên biến bi-mat.env
const CASES = {
  'ac1-bbdc-khac': { src: 38030, code: 'BBDC', who: 'DTNN_CHICUC3', expect: 'AC-1: Chờ duyệt, 0 chữ ký lúc Gửi duyệt, 1 bước mở BBDC_k1 (bên nhận)' },
  'ac1-bbgn-khac': { src: 38033, code: 'BBGN', who: 'DTNN_CHICUC3', expect: 'AC-1: Chờ duyệt, 0 chữ ký lúc Gửi duyệt, 1 bước mở BBGN_k1 (bên nhận)' },
  'ac2-bbdc-dcnb': { src: 37537, code: 'BBDC', who: 'DTNN_CHICUC3', expect: 'AC-2: như cũ — người lập ký khối của mình lúc Gửi duyệt' },
  'ac2-bbgn-dcnb': { src: 37512, code: 'BBGN', who: 'DTNN_THUKHO_KV3', expect: 'AC-2: như cũ — người lập ký khối của mình lúc Gửi duyệt' },
};

function env(name) {
  const line = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(name + '='));
  if (!line) throw new Error('thiếu ' + name);
  return line.slice(name.length + 1).trim();
}
const tokens = {};
async function token(prefix) {
  if (tokens[prefix] && tokens[prefix].exp > Date.now() + 30000) return tokens[prefix].t;
  const m = /KEYCLOAK_CLIENT_SECRET:([^}]+)\}/.exec(fs.readFileSync(BACKEND_YML, 'utf8'));
  const body = new URLSearchParams({ grant_type: 'password', client_id: 'dtnn-client-id', client_secret: m ? m[1].trim() : '',
    username: env(prefix + '_USER'), password: env(prefix + '_PASSWORD') });
  const r = await fetch(TOKEN_URL, { method: 'POST', body });
  if (r.ok) {
    const j = await r.json();
    tokens[prefix] = { t: j.access_token, exp: Date.now() + (j.expires_in || 300) * 1000 };
    return tokens[prefix].t;
  }
  // Secret trong repo không khớp Keycloak DEV (401) ⇒ đăng nhập web DEV bằng Chrome ẩn (common.js) lấy token
  const s = await require('./common.js').open(prefix);
  try {
    if (!s.state.token) throw new Error('token ' + prefix + ': password grant HTTP ' + r.status + ', đăng nhập web không bắt được token');
    tokens[prefix] = { t: s.state.token, exp: Date.now() + 240000 };
  } finally { await s.browser.close(); }
  return tokens[prefix].t;
}
async function call(who, method, p, body) {
  const r = await fetch(LOCAL + p, { method, headers: { Authorization: 'Bearer ' + (await token(who)), 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (_) { /* */ }
  return { status: r.status, json, text };
}
const readState = () => (fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {});
const writeState = (s) => fs.writeFileSync(STATE, JSON.stringify(s, null, 2), 'utf8');
const save = (name, rec) => fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify(rec, null, 2), 'utf8');

/** Payload tạo mới từ chi tiết phiếu mẫu: bỏ id/số/trạng thái/ký, giữ attrs + gridAttrs + crossRefs; ghi chú mang dấu E2E. */
function toCreate(d) {
  const drop = ['docHeaderId', 'docNo', 'approvalStatus', 'approvedDate', 'signSubmitMode', 'extApprovalNo', 'extApprovalDate',
    'extSendRef', 'extSentAt', 'createdBy', 'createdAt', 'updatedBy', 'updatedAt', 'processInstanceId', 'signatures', 'document',
    'rejectedAt', 'rejectedBy', 'cancelReason', 'cancelledBy', 'cancelledAt', 'completedAt'];
  const p = {};
  for (const [k, v] of Object.entries(d)) if (!drop.includes(k) && v !== null && v !== undefined) p[k] = v;
  p.approvalStatus = 'DuThao';
  p.note = TAG + ' T-288 (nguồn ' + d.docHeaderId + ' ' + d.docNo + ')';
  if (Array.isArray(p.crossRefs)) p.crossRefs = p.crossRefs.map((c) => { const o = Object.assign({}, c); delete o.docCrossRefId; delete o.docHeaderId; return o; });
  return p;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const phase = process.argv[2];
  const only = (process.argv[3] || '').split(',').filter(Boolean);
  const want = (k) => !only.length || only.includes(k);
  const st = readState();

  if (phase === 'PREP' || phase === 'CREATE') {
    for (const [ca, c] of Object.entries(CASES)) {
      if (!want(ca)) continue;
      const r = await call(c.who, 'GET', '/business-minutes/' + c.src);
      const d = r.json && r.json.data;
      if (!d) { console.log(ca, 'GET mẫu', c.src, 'http=' + r.status, (r.text || '').slice(0, 300)); continue; }
      const body = toCreate(d);
      save('mau-' + ca, { ca, src: c.src, http: r.status, method: d.method, docNo: d.docNo, keys: Object.keys(d), payload: body });
      console.log(ca, 'mẫu', c.src, d.docNo, d.method, 'attrs=' + Object.keys(d.attrs || {}).length,
        'grids=' + Object.keys(d.gridAttrs || {}).join('|'), 'refs=' + (d.crossRefs || []).length);
      if (phase !== 'CREATE') continue;
      if (st[ca]) { console.log(ca, 'đã có', st[ca].docHeaderId, '— bỏ qua'); continue; }
      const cr = await call(c.who, 'POST', '/business-minutes/create', body);
      const j = cr.json || {}; const nd = j.data || {};
      const rec = { ca, expect: c.expect, at: new Date().toISOString(), who: c.who, http: cr.status, docHeaderId: nd.docHeaderId || null,
        docNo: nd.docNo || null, message: j.detail || j.message || null, traceId: j.traceId || null };
      save('tao-' + ca, rec);
      console.log(ca, 'create http=' + cr.status, rec.docHeaderId || '', rec.docNo || '', (rec.message || '').slice(0, 300));
      if (rec.docHeaderId) { st[ca] = { docHeaderId: rec.docHeaderId, docNo: rec.docNo, who: c.who, src: c.src }; writeState(st); }
    }
  }
  if (phase === 'SUBMIT') {
    throw new Error('SUBMIT chưa mở: chờ LEAD báo đã chạy update-nhap-hang-261215 + refresh-cache');
  }
  if (phase === 'CLEAN') {
    const res = [];
    for (const [ca, v] of Object.entries(st)) {
      if (!want(ca)) continue;
      const r = await call(v.who, 'DELETE', '/business-minutes/delete/' + v.docHeaderId);
      res.push({ ca, docHeaderId: v.docHeaderId, docNo: v.docNo, http: r.status, msg: (r.json && (r.json.detail || r.json.message)) || null });
      if (r.status === 200) delete st[ca];
    }
    writeState(st); save('dondep', { at: new Date().toISOString(), res }); console.log(JSON.stringify(res));
  }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
