// T-392 (D25, D33) — 2 DDL trên DEV bằng user DTNN_BPM (trigger SYS.TRG_DTNN_DDL_TABLE_GUARD chặn DDL từ DTNN_BUSINESS).
// Anh OK 17/12/2026 11:21; anh thêm biến DTNN_DB_*_BPM vào bi-mat.env lúc 11:27.
// Mặc định DRY-RUN (chỉ in việc sẽ làm). Chạy thật: node ddl-bpm-261217.cjs --execute
// ROLLBACK: node ddl-bpm-261217.cjs --rollback [--execute]  (DROP COLUMN — mất dữ liệu đã nhập ở 2 cột)
// Không in mật khẩu. Chỉ chấp nhận DEV 10.15.24.105, chỉ đụng DTNN_BUSINESS.STOCK_CARD / STOCK_LEDGER.
const fs = require('fs');
const path = require('path');
const oracledb = require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');

const OWNER = 'DTNN_BUSINESS';
const COLS = [
  { table: 'STOCK_CARD', col: 'BUDGET_REL_CODE', type: 'VARCHAR2(20 CHAR)',
    comment: 'Mã QHNS nhập tay của Thẻ kho / Thẻ kiểm kê (≤20), sửa được khi Dự thảo; in ở đầu bản in. Thẻ cũ để trống' },
  { table: 'STOCK_LEDGER', col: 'LINE_NOTE', type: 'VARCHAR2(500 CHAR)',
    comment: 'Ghi chú từng dòng của Thẻ kiểm kê (≤500), chỉ sửa ở Dự thảo; in ở cột Ghi chú' },
];

function env() {
  const f = path.join(process.env.AAT_PHONG_DIR || '', 'phong', 'bi-mat.env');
  const h = {};
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = /^([A-Z_0-9]+)=(.*)$/.exec(line);
    if (m) h[m[1]] = m[2];
  }
  const url = h.DTNN_DB_URL || '';
  if (!url.includes('10.15.24.105')) throw new Error('DTNN_DB_URL không phải DEV 10.15.24.105 — từ chối');
  if (String(h.DTNN_DB_USER_BPM || '').toUpperCase() !== 'DTNN_BPM') throw new Error('DTNN_DB_USER_BPM không phải DTNN_BPM — từ chối');
  return { user: h.DTNN_DB_USER_BPM, password: h.DTNN_DB_PASSWORD_BPM,
    connectString: url.replace(/^jdbc:oracle:thin:@/, '').replace(/^\/\//, '') };
}

(async () => {
  const exec = process.argv.includes('--execute');
  const rollback = process.argv.includes('--rollback');
  const conn = await oracledb.getConnection(env());
  const q = async (sql, b = {}) => (await conn.execute(sql, b, { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows;
  try {
    const who = await q("SELECT USER U, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') NOW FROM DUAL");
    console.log('Kết nối:', JSON.stringify(who[0]), exec ? '(CHẠY THẬT)' : '(DRY-RUN)', rollback ? 'ROLLBACK' : 'ADD');
    for (const c of COLS) {
      const has = (await q('SELECT COUNT(*) N FROM ALL_TAB_COLUMNS WHERE OWNER=:o AND TABLE_NAME=:t AND COLUMN_NAME=:c',
        { o: OWNER, t: c.table, c: c.col }))[0].N;
      const full = `${OWNER}.${c.table}`;
      if (!rollback && has === 0) {
        const ddl = `ALTER TABLE ${full} ADD (${c.col} ${c.type})`;
        console.log(exec ? 'Chạy:' : '[DRY-RUN] sẽ chạy:', ddl);
        if (exec) {
          // DTNN_BPM không có quyền SELECT trên bảng DTNN_BUSINESS nên ALL_TAB_COLUMNS không thấy cột ⇒ guard bằng ORA-01430
          try {
            await conn.execute(ddl);
          } catch (e) {
            if (/ORA-01430/.test(e.message)) { console.log(`  đã có cột ${full}.${c.col} — bỏ qua`); continue; }
            throw e;
          }
          // DTNN_BPM có ALTER ANY TABLE nhưng không có COMMENT ANY TABLE (ORA-01031, đo 17/12 11:28) ⇒ bỏ qua comment
          try {
            await conn.execute(`COMMENT ON COLUMN ${full}.${c.col} IS '${c.comment.replace(/'/g, "''")}'`);
          } catch (e) {
            console.log(`  (bỏ qua COMMENT ${full}.${c.col}: ${e.message.split('\n')[0]})`);
          }
        }
      } else if (rollback) {
        // has luôn 0 với DTNN_BPM (không thấy cột bảng DTNN_BUSINESS) ⇒ thử DROP, cột không có thì ORA-00904
        const ddl = `ALTER TABLE ${full} DROP COLUMN ${c.col}`;
        console.log(exec ? 'Chạy:' : '[DRY-RUN] sẽ chạy:', ddl);
        if (exec) {
          try { await conn.execute(ddl); } catch (e) {
            if (/ORA-00904/.test(e.message)) { console.log(`  không có cột ${full}.${c.col} — bỏ qua`); continue; }
            throw e;
          }
        }
      } else {
        console.log(`Bỏ qua ${full}.${c.col}: ${has ? 'đã có' : 'chưa có'} cột`);
      }
    }
    const after = await q(`SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE, CHAR_LENGTH, NULLABLE FROM ALL_TAB_COLUMNS
      WHERE OWNER=:o AND ((TABLE_NAME='STOCK_CARD' AND COLUMN_NAME='BUDGET_REL_CODE') OR (TABLE_NAME='STOCK_LEDGER' AND COLUMN_NAME='LINE_NOTE'))`, { o: OWNER });
    console.log('Kiểm sau:', JSON.stringify(after));
  } finally {
    await conn.close();
  }
})().catch((e) => { console.error('LỖI:', e.message); process.exit(1); });
