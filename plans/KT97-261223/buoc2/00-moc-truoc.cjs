// #26 KT-97 BƯỚC 1 — mốc "trước" (cờ FINISH_BLOCK_DRAFT / FINISH_BLOCK_SERIAL_IN_PROGRESS còn BẬT).
// QD=<id>[,<id>...] : với mỗi QĐ, GET check; CHỈ khi check báo chặn bởi Dự thảo / serial mới POST finish-execution (kỳ vọng 400 cùng câu).
// Lỡ 200 (không có Dự thảo chặn) ⇒ Mở lại NGAY và báo. Cần KT97_WRITE=1 để gọi POST (không có ⇒ chỉ check).
const { make } = require('./lib.cjs');
module.exports = async (ctx) => {
  const L = make(ctx); const { log } = ctx;
  for (const id of (process.env.QD || '').split(',').filter(Boolean)) {
    log(`-- QĐ ${id}`);
    const c = await L.check(id);
    log('  check', c.status, 'blocked =', c.blocked || 'NONE', '| open =', JSON.stringify(c.open.map((o) => `${o.docTypeCode}:${o.docHeaderId}:${o.approvalStatus}`)), '| thiếu chỉ tiêu =', c.shortfalls.length);
    if (!(L.isDraftBlock(c.blocked) || L.isSerialBlock(c.blocked))) { L.info(`QĐ ${id} KHÔNG bị chặn bởi Dự thảo/serial ⇒ không gọi finish`); continue; }
    const f = await L.finish(id, c.shortfalls.length ? { reason: L.REASON } : {});
    if (f.status === 'DRY') continue;
    L.ok(f.status === 400 && (L.isDraftBlock(L.msg(f)) || L.isSerialBlock(L.msg(f))), `finish ${id} ⇒ 400 draftDocs/serialInProgress (mốc trước)`, `${f.status} ${L.msg(f).slice(0, 220)}`);
    if (f.status === 200) {
      log('  !!! KẾT THÚC THÀNH CÔNG khi cờ còn bật — mở lại ngay');
      const r = await L.reopen(id);
      log('  reopen', r.status, L.msg(r).slice(0, 200));
    }
  }
  L.done('00-moc-truoc');
};
