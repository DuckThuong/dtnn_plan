// #26 KT-97 BƯỚC 2 — ca ③ serial PNK Dự thảo của nhánh đã Kết thúc chỉ xem (vòng 108 R02) + Mở lại thì nhập được.
// Chạy KHI 2 cờ đã TẮT. Tài khoản: admin_dtnn. Nhánh Vật tư: QĐ 18484 `E2E1114R2-VT-vt-khac2-GNV/QĐ-CCHN` (NHAP_VT_KHAC, CC-HN),
// PNK 18542 `PNK/1854/2026/CC-HN` Dự thảo (serialApplicable) + NHVK 18543 Dự thảo (SERIAL_PROGRESS=HoanThanh — KHÔNG phải Đang nhập).
// Mốc trước: 400 draftDocs (log-00-moc-truoc-admin.txt); vouchers PNK 18542 serialEditable=true.
// Giới hạn: không có nhánh sẵn mà NHVK "Đang nhập" lại không còn Chờ duyệt ⇒ ca này không chứng minh "serial Đang nhập không chặn".
const { make } = require('./lib.cjs');
const QD = Number(process.env.QD || 18484);
const DECISION_NO = process.env.DECISION_NO || 'E2E1114R2-VT-vt-khac2-GNV/QĐ-CCHN';
const PNK = Number(process.env.PNK || 18542);

module.exports = async (ctx) => {
  const L = make(ctx); const { log } = ctx;
  let finished = false; let reopened = false;
  const serialOf = async (label) => {
    const v = await L.vouchers(DECISION_NO);
    const row = v.rows.find((x) => Number(x.docHeaderId) === PNK);
    log(`  vouchers (${label})`, v.status, JSON.stringify(v.rows.map((x) => `${x.docNo}:${x.approvalStatus}:serialEditable=${x.serialEditable}:entered=${x.serialEnteredQty}/${x.actualQty}`)));
    return row ? row.serialEditable : undefined;
  };
  try {
    log(`== ca3 QĐ ${QD} — chờ BE local nhận cờ đã tắt`);
    const c0 = await L.waitFlagsOff(QD);
    if (!c0) { L.ok(false, 'cờ chưa tắt trên BE local — DỪNG'); return; }
    L.ok(!c0.blocked, `check ${QD} ⇒ không còn chặn`, c0.blocked || 'NONE');
    if (c0.blocked) return;
    L.ok((await serialOf('trước')) === true, `PNK ${PNK} Dự thảo trước Kết thúc ⇒ serialEditable=true`);

    log('-- a. Kết thúc nhập hàng');
    const f = await L.finish(QD, c0.shortfalls.length ? { reason: L.REASON } : {});
    if (f.status === 'DRY') return;
    finished = f.status === 200;
    L.ok(finished, `finish ${QD} ⇒ 200`, `${f.status} ${finished ? 'executionStatus=' + (f.body.data && f.body.data.executionStatus) : L.msg(f).slice(0, 220)}`);
    if (!finished) return;

    log('-- c. serial PNK Dự thảo chỉ xem');
    L.ok((await serialOf('sau Kết thúc')) === false, `PNK ${PNK} Dự thảo sau Kết thúc ⇒ serialEditable=false`);
    const r = await L.render('PNK', PNK);
    if (r.status === 200) L.ok(r.readOnlyRecord === true && r.finishedDeleteAllowed === true, `render PNK ${PNK} ⇒ readOnlyRecord=true, finishedDeleteAllowed=true`, `${r.readOnlyRecord}/${r.finishedDeleteAllowed}`);
    else L.info(`render PNK ${PNK} ${r.status} (admin_dtnn không xem được Dự thảo của người khác — bỏ qua) ${r.msg.slice(0, 120)}`);

    log('-- d. Mở lại');
    const o = await L.reopen(QD);
    reopened = o.status === 200;
    L.info(`reopen ${QD} ⇒ ${o.status} ${reopened ? '' : L.msg(o).slice(0, 220)}`);
    if (reopened) L.ok((await serialOf('sau Mở lại')) === true, `PNK ${PNK} sau Mở lại ⇒ serialEditable=true`);
  } finally {
    if (finished && !reopened && L.WRITE) {
      const o = await L.reopen(QD);
      log('  finally reopen', QD, o.status, L.msg(o).slice(0, 200), o.status === 200 ? '' : '!!! CHƯA MỞ LẠI ĐƯỢC — xem chuan-bi.md mục Khôi phục');
    }
    L.done(`ca3 QĐ ${QD}`);
  }
};
