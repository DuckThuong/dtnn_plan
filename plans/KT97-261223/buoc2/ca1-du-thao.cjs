// #26 KT-97 BƯỚC 2 — ca ① Kết thúc khi còn Dự thảo + ② Dự thảo còn lại chỉ Xem · Xóa + ④ Mở lại thì bình thường.
// Chạy KHI 2 cờ FINISH_BLOCK_DRAFT / FINISH_BLOCK_SERIAL_IN_PROGRESS đã TẮT. Tài khoản: luong_chicuc3 (Chi cục KV3, người lập các Dự thảo).
// Nhánh: QĐ 35575 `01/QĐ-CC-KV3` (NHAP_LTM_DTHAU, nhánh 90055, cha 35571 SYNC-011226-NH-LT-KV3/QĐ-CDTNN). Mốc trước: 400 draftDocs (log-00-moc-truoc-kv3.txt).
const { make } = require('./lib.cjs');
const QD = Number(process.env.QD || 35575);
const DRAFTS = (process.env.DRAFTS || 'LNK:35579,LNK:36093,PNK:38385').split(',').map((s) => { const [c, i] = s.split(':'); return [c, Number(i)]; });
const EDIT_TRY = (process.env.EDIT_TRY || 'LNK:35579,PNK:38385').split(',').filter(Boolean).map((s) => { const [c, i] = s.split(':'); return [c, Number(i)]; });

module.exports = async (ctx) => {
  const L = make(ctx); const { log } = ctx;
  let finished = false; let reopened = false;
  try {
    log(`== ca1 QĐ ${QD} — chờ BE local nhận cờ đã tắt (cache 60 s)`);
    const c0 = await L.waitFlagsOff(QD);
    if (!c0) { L.ok(false, 'cờ chưa tắt trên BE local — DỪNG, không Kết thúc'); return; }
    L.ok(!c0.blocked, `check ${QD} ⇒ không còn chặn`, c0.blocked || 'NONE');
    if (c0.blocked) return;

    log('-- trước Kết thúc: Dự thảo vẫn sửa được');
    for (const [code, id] of DRAFTS) {
      const r = await L.render(code, id);
      L.ok(r.status === 200 && r.readOnlyRecord === false && r.finishedDeleteAllowed === false, `render ${code} ${id} (${r.docNo}, ${r.approvalStatus}) ⇒ readOnlyRecord=false, finishedDeleteAllowed=false`, `${r.status} ${r.readOnlyRecord}/${r.finishedDeleteAllowed} ${r.msg}`);
    }

    log('-- a. Kết thúc nhập hàng');
    const f = await L.finish(QD, c0.shortfalls.length ? { reason: L.REASON } : {});
    if (f.status === 'DRY') return;
    finished = f.status === 200;
    L.ok(finished, `finish ${QD} ⇒ 200`, `${f.status} ${finished ? 'executionStatus=' + (f.body.data && f.body.data.executionStatus) : L.msg(f).slice(0, 220)}`);
    if (!finished) return;

    log('-- b. Dự thảo còn lại chỉ Xem · Xóa');
    for (const [code, id] of DRAFTS) {
      const r = await L.render(code, id);
      L.ok(r.status === 200 && r.readOnlyRecord === true && r.finishedDeleteAllowed === true, `render ${code} ${id} ⇒ readOnlyRecord=true, finishedDeleteAllowed=true`, `${r.status} ${r.readOnlyRecord}/${r.finishedDeleteAllowed} ${r.msg}`);
    }
    for (const [code, id] of EDIT_TRY) await L.tryEditSubmitBlocked(code, id);

    log('-- d. Mở lại');
    const o = await L.reopen(QD);
    reopened = o.status === 200;
    L.info(`reopen ${QD} ⇒ ${o.status} ${reopened ? 'executionStatus=' + (o.body.data && o.body.data.executionStatus) : L.msg(o).slice(0, 220)}`);
    if (reopened) {
      for (const [code, id] of DRAFTS) {
        const r = await L.render(code, id);
        L.ok(r.status === 200 && r.readOnlyRecord === false && r.finishedDeleteAllowed === false, `sau Mở lại render ${code} ${id} ⇒ readOnlyRecord=false`, `${r.status} ${r.readOnlyRecord}/${r.finishedDeleteAllowed}`);
      }
    }
  } finally {
    if (finished && !reopened && L.WRITE) {
      const o = await L.reopen(QD);
      log('  finally reopen', QD, o.status, L.msg(o).slice(0, 200), o.status === 200 ? '' : '!!! CHƯA MỞ LẠI ĐƯỢC — xem chuan-bi.md mục Khôi phục');
    }
    L.done(`ca1 QĐ ${QD}`);
  }
};
