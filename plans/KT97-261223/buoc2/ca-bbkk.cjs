// #26 KT-97 BƯỚC 2 — ca BB kiểm kê Dự thảo KHÔNG chặn Kết thúc (vòng 111 R01, chi-cuc-bb-kk.md:83) + Mở lại.
// Chạy KHI 2 cờ đã TẮT. Tài khoản: admin_dtnn. Nhánh kiểm kê: QĐ 9111 `T8-QDKK-MU-A` (NHAP_LTM_CLKK_DK, CC-HN) — chỉ có 4 BBKK Dự thảo
// (13133, 13136, 13140, 13141; người lập t7_test8_lap), không BB Đã duyệt ⇒ không cần Báo cáo kiểm kê / QĐ xử lý; không PNK.
// Mốc trước: 400 draftDocs (log-00-moc-truoc-admin.txt). BE cũ (trước #26) dù tắt cờ vẫn chặn ở requireStocktakeResolved (BB chưa Đã duyệt).
const { make } = require('./lib.cjs');
const QD = Number(process.env.QD || 9111);

module.exports = async (ctx) => {
  const L = make(ctx); const { log } = ctx;
  let finished = false; let reopened = false;
  try {
    log(`== ca BBKK QĐ ${QD} — chờ BE local nhận cờ đã tắt`);
    const c0 = await L.waitFlagsOff(QD);
    if (!c0) { L.ok(false, 'cờ chưa tắt trên BE local — DỪNG'); return; }
    L.ok(!c0.blocked, `check ${QD} ⇒ không còn chặn (BBKK Dự thảo không chặn)`, c0.blocked || 'NONE');
    if (c0.blocked) return;

    log('-- a. Kết thúc nhập hàng');
    const f = await L.finish(QD, c0.shortfalls.length ? { reason: L.REASON } : {});
    if (f.status === 'DRY') return;
    finished = f.status === 200;
    L.ok(finished, `finish ${QD} ⇒ 200`, `${f.status} ${finished ? 'executionStatus=' + (f.body.data && f.body.data.executionStatus) : L.msg(f).slice(0, 220)}`);
    if (!finished) return;

    log('-- d. Mở lại');
    const o = await L.reopen(QD);
    reopened = o.status === 200;
    L.info(`reopen ${QD} ⇒ ${o.status} ${reopened ? '' : L.msg(o).slice(0, 220)}`);
    if (reopened) { const c1 = await L.check(QD); L.info(`check sau Mở lại: ${c1.blocked || 'NONE'}`); }
  } finally {
    if (finished && !reopened && L.WRITE) {
      const o = await L.reopen(QD);
      log('  finally reopen', QD, o.status, L.msg(o).slice(0, 200), o.status === 200 ? '' : '!!! CHƯA MỞ LẠI ĐƯỢC — xem chuan-bi.md mục Khôi phục');
    }
    L.done(`ca BBKK QĐ ${QD}`);
  }
};
