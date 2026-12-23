// #26 KT-97 bước 2 — hàm dùng chung cho các kịch bản (harness e2e1223.cjs truyền { api, log }).
// LƯU Ý: api() của harness đi thẳng BE (ctx.request) — KHÔNG qua ctx.route nên ALLOW_WRITE không chặn được nó.
// Vì vậy mọi lệnh GHI ở đây chỉ chạy khi KT97_WRITE=1; thiếu biến ⇒ chỉ in "DRY" và bỏ qua.
const P = '/config-engine/api/business-minutes';
const WRITE = process.env.KT97_WRITE === '1';
const REASON = 'E2E KT97 261223 - thu Ket thuc khi con Du thao (se Mo lai ngay)';

function make({ api, log }) {
  const res = { pass: 0, fail: 0, info: 0 };
  const msg = (r) => (r.body && (r.body.detail || r.body.message || (r.body.data && r.body.data.message))) || '';
  const ok = (cond, label, extra) => { if (cond) res.pass++; else res.fail++; log(cond ? '  PASS' : '  FAIL', label, extra === undefined ? '' : extra); return cond; };
  const info = (...a) => { res.info++; log('  INFO', ...a); };

  async function check(id, bu) {
    const r = await api('GET', `${P}/${id}/finish-execution/check${bu ? `?branchUnitId=${bu}` : ''}`);
    const d = (r.body && r.body.data) || {};
    return { status: r.status, blocked: d.blockedReason || null, open: d.openDocs || [], shortfalls: d.shortfalls || [], missing: d.missingDocs, raw: r };
  }
  const isDraftBlock = (s) => !!s && /trạng thái Dự thảo/.test(s);
  const isSerialBlock = (s) => !!s && /đang nhập serial/.test(s);
  const isPendingBlock = (s) => !!s && /đang chờ duyệt/.test(s);

  /** Chờ cache AP_DOMAIN (DocBranchKinds 60 s) của BE local nhận cờ đã tắt: check không còn câu Dự thảo / serial. */
  async function waitFlagsOff(id, bu, maxSec = Number(process.env.KT97_WAIT || 90)) {
    const t0 = Date.now();
    for (;;) {
      const c = await check(id, bu);
      if (!isDraftBlock(c.blocked) && !isSerialBlock(c.blocked)) { log('  cờ đã tắt trên BE local sau', Math.round((Date.now() - t0) / 1000), 's; blocked =', c.blocked || 'NONE'); return c; }
      if ((Date.now() - t0) / 1000 > maxSec) { log('  HẾT GIỜ chờ cờ tắt — BE local vẫn báo:', c.blocked); return null; }
      await new Promise((s) => setTimeout(s, 5000));
    }
  }

  async function finish(id, body) {
    if (!WRITE) { log('  DRY finish', id, JSON.stringify(body || {})); return { status: 'DRY', body: null }; }
    return api('POST', `${P}/${id}/finish-execution`, body || {});
  }
  async function reopen(id) {
    if (!WRITE) { log('  DRY reopen', id); return { status: 'DRY', body: null }; }
    return api('POST', `${P}/${id}/reopen-execution`, {});
  }
  async function render(code, id) {
    const r = await api('GET', `${P}/render?code=${encodeURIComponent(code)}&id=${id}`);
    const d = (r.body && r.body.data) || {};
    return { status: r.status, readOnlyRecord: d.readOnlyRecord, finishedDeleteAllowed: d.finishedDeleteAllowed, approvalStatus: d.approvalStatus, docNo: d.docNo, msg: msg(r) };
  }
  async function detail(id) {
    const r = await api('GET', `${P}/${id}`);
    return { status: r.status, data: (r.body && r.body.data) || null, msg: msg(r) };
  }
  async function vouchers(decisionNo) {
    const r = await api('GET', `${P}/import-serial/vouchers?decisionNo=${encodeURIComponent(decisionNo)}`);
    return { status: r.status, rows: (r.body && Array.isArray(r.body.data)) ? r.body.data : [], msg: msg(r) };
  }

  /**
   * Thử Sửa (PUT update, gửi nguyên bản đang lưu) rồi Gửi duyệt — CHỈ khi render đã báo readOnlyRecord=true và finishedDeleteAllowed=true
   * (cùng điều kiện mà guard requireNotFinishedNotice dùng) ⇒ chắc chắn bị chặn. Gửi duyệt chỉ gọi khi PUT đã bị chặn đúng câu.
   */
  async function tryEditSubmitBlocked(code, id) {
    const rd = await render(code, id);
    if (!(rd.readOnlyRecord === true && rd.finishedDeleteAllowed === true)) { info(`bỏ qua Sửa/Gửi duyệt ${code} ${id}: render chưa báo chỉ xem (readOnlyRecord=${rd.readOnlyRecord}, finishedDeleteAllowed=${rd.finishedDeleteAllowed})`); return; }
    const dt = await detail(id);
    if (dt.status !== 200 || !dt.data) { info(`bỏ qua Sửa ${id}: GET chi tiết ${dt.status} ${dt.msg}`); return; }
    if (!WRITE) { log('  DRY PUT update / PUT submit', id); return; }
    const u = await api('PUT', `${P}/update`, dt.data);
    const uBlocked = ok(u.status === 400 && /đã kết thúc thực hiện/.test(msg(u)), `PUT update ${code} ${id} ⇒ 400 finishedReadOnly`, `${u.status} ${msg(u).slice(0, 160)}`);
    if (!uBlocked) { info(`KHÔNG gọi Gửi duyệt ${id} vì Sửa không bị chặn đúng câu`); return; }
    const s = await api('PUT', `${P}/${id}/submit`, { signSubmitMode: 'INTERNAL' });
    ok(s.status === 400, `PUT submit ${code} ${id} ⇒ 400 (chặn Gửi duyệt)`, `${s.status} ${msg(s).slice(0, 160)}`);
    if (s.status === 200) log('  !!! GỬI DUYỆT LỌT QUA — báo LEAD ngay', id);
  }

  const done = (name) => log(`== KẾT QUẢ ${name}: PASS ${res.pass} · FAIL ${res.fail} · INFO ${res.info} · ghi=${WRITE ? 'BẬT' : 'DRY'}`);
  return { P, WRITE, REASON, res, msg, ok, info, check, isDraftBlock, isSerialBlock, isPendingBlock, waitFlagsOff, finish, reopen, render, detail, vouchers, tryEditSubmitBlocked, done };
}
module.exports = { make };
