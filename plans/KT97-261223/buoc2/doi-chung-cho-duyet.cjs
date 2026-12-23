// #26 KT-97 BƯỚC 2 — đối chứng: nhánh còn Chờ duyệt VẪN bị chặn (pendingDocs) khi cờ Dự thảo đã tắt; popup chỉ còn bản Chờ duyệt.
// Tài khoản: admin_dtnn. QĐ 30594 `1294/QĐ-CC-HN` (NHAP_VT_DCNB): LNK 30601 `LNK/2850/2026/CC-HN/QLHDT` Chờ duyệt + PNK 37986, 38000 Dự thảo
// (kèm NHVK 37992, 38001 Dự thảo, SERIAL_PROGRESS=DangNhap). finish CHỈ gọi khi check báo Chờ duyệt ⇒ 400, không đổi dữ liệu.
const { make } = require('./lib.cjs');
const QD = Number(process.env.QD || 30594);

module.exports = async (ctx) => {
  const L = make(ctx); const { log } = ctx;
  log(`== đối chứng QĐ ${QD}`);
  const c = await L.check(QD);
  log('  check', c.status, 'blocked =', c.blocked || 'NONE', '| open =', JSON.stringify(c.open.map((o) => `${o.docTypeCode}:${o.docHeaderId}:${o.approvalStatus}`)));
  L.ok(L.isPendingBlock(c.blocked), `check ${QD} ⇒ chặn pendingDocs`, c.blocked || 'NONE');
  L.ok(c.open.length > 0 && c.open.every((o) => /^ChoDuyet/.test(o.approvalStatus)), 'popup "Không thể kết thúc" chỉ liệt kê bản Chờ duyệt (Dự thảo không còn)', JSON.stringify(c.open.map((o) => o.approvalStatus)));
  if (!L.isPendingBlock(c.blocked)) { L.info('không gọi finish vì check không báo Chờ duyệt'); L.done(`đối chứng QĐ ${QD}`); return; }
  const f = await L.finish(QD, c.shortfalls.length ? { reason: L.REASON } : {});
  if (f.status !== 'DRY') {
    L.ok(f.status === 400 && L.isPendingBlock(L.msg(f)), `finish ${QD} ⇒ 400 pendingDocs`, `${f.status} ${L.msg(f).slice(0, 200)}`);
    if (f.status === 200) { log('  !!! KẾT THÚC LỌT QUA khi còn Chờ duyệt — mở lại ngay'); const o = await L.reopen(QD); log('  reopen', o.status, L.msg(o).slice(0, 200)); }
  }
  L.done(`đối chứng QĐ ${QD}`);
};
