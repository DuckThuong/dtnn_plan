// KHÔI PHỤC đợt xoá issue 27 (SIT, 22/12/2026) từ thư mục sao lưu do xoa-hang-cap-cha.cjs ghi (MODE=run).
//   MODE=test node khoi-phuc.cjs <thư-mục-backup>  → chạy TOÀN BỘ khôi phục trong một giao dịch rồi ROLLBACK (chứng minh khôi phục được)
//   MODE=run  node khoi-phuc.cjs <thư-mục-backup>  → khôi phục thật, COMMIT
// Thứ tự: chèn lại theo thứ tự NGƯỢC lúc xoá (cha trước con), rồi trả giá trị cũ cho các dòng đã sửa (tồn kho).
const fs = require('fs');
const path = require('path');
const oracledb = require(String.raw`C:\Users\thuongtd6\.claude\mcp\oracle-mcp\node_modules\oracledb`);
const MODE = process.env.MODE || 'test';
const DIR = process.argv[2];
if (!DIR || !fs.existsSync(DIR)) { console.error('Thiếu thư mục backup'); process.exit(1); }

(async () => {
  const conn = await oracledb.getConnection({ user: process.env.ORA_USER, password: process.env.ORA_PASSWORD, connectString: process.env.ORA_CONNECT });
  try {
    const files = fs.readdirSync(DIR).filter((f) => /^\d\d-.*\.json$/.test(f)).sort();
    const meta = async (table) => {
      const r = await conn.execute(`SELECT COLUMN_NAME, DATA_TYPE FROM USER_TAB_COLUMNS WHERE TABLE_NAME = :t ORDER BY COLUMN_ID`, { t: table });
      return r.rows.map(([name, type]) => ({ name, type }));
    };
    const value = (v, type) => {
      if (v === null || v === undefined) return null;
      if (type === 'DATE' || type.startsWith('TIMESTAMP')) return new Date(v);
      return v;
    };
    const bindType = (type) => (type === 'CLOB' ? { type: oracledb.CLOB } : type === 'NUMBER' ? { type: oracledb.NUMBER }
      : type === 'DATE' || type.startsWith('TIMESTAMP') ? { type: oracledb.DATE } : { type: oracledb.STRING, maxSize: 32767 });
    // 1) chèn lại các dòng đã xoá — ngược thứ tự (DOC_HEADER trước, bảng con sau)
    for (const f of [...files].reverse().filter((x) => x.endsWith('-delete.json'))) {
      const table = f.replace(/^\d\d-/, '').replace(/-delete\.json$/, '');
      let rows = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
      if (!rows.length) continue;
      if (table === 'ACT_RU_EXECUTION') {
        // Execution tự tham chiếu (PARENT_ID_, SUPER_EXEC_, PROC_INST_ID_) ⇒ chèn cha trước con theo độ sâu
        const byId = new Map(rows.map((r) => [r.ID_, r]));
        const depth = (r, seen = new Set()) => {
          if (seen.has(r.ID_)) return 0;
          seen.add(r.ID_);
          const up = [r.PARENT_ID_, r.SUPER_EXEC_, r.PROC_INST_ID_ !== r.ID_ ? r.PROC_INST_ID_ : null].filter((x) => x && byId.has(x));
          return up.length ? 1 + Math.max(...up.map((x) => depth(byId.get(x), seen))) : 0;
        };
        rows = rows.map((r) => [depth(r), r]).sort((a, b) => a[0] - b[0]).map(([, r]) => r);
      }
      const cols = (await meta(table)).filter((c) => c.name in rows[0]);
      const sql = `INSERT INTO ${table} (${cols.map((c) => c.name).join(',')}) VALUES (${cols.map((_, i) => ':' + (i + 1)).join(',')})`;
      const data = rows.map((r) => cols.map((c) => value(r[c.name], c.type)));
      const r = await conn.executeMany(sql, data, { bindDefs: cols.map((c) => bindType(c.type)) });
      if (r.rowsAffected !== rows.length) throw new Error(`${table}: chèn ${r.rowsAffected}/${rows.length}`);
      console.log(`chèn lại ${table.padEnd(24)} ${rows.length}`);
    }
    // 2) trả giá trị cũ cho dòng đã sửa (khoá = cột đầu tiên của bảng, *_ID)
    for (const f of files.filter((x) => x.endsWith('-update.json'))) {
      const table = f.replace(/^\d\d-/, '').replace(/(-HOLD)?-update\.json$/, '');
      const rows = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
      if (!rows.length) continue;
      const cols = await meta(table);
      const pk = cols[0].name;
      const sets = cols.slice(1).filter((c) => c.name in rows[0] && c.type !== 'CLOB');
      const sql = `UPDATE ${table} SET ${sets.map((c, i) => `${c.name} = :${i + 1}`).join(', ')} WHERE ${pk} = :${sets.length + 1}`;
      const data = rows.map((r) => [...sets.map((c) => value(r[c.name], c.type)), r[pk]]);
      const r = await conn.executeMany(sql, data, { bindDefs: [...sets.map((c) => bindType(c.type)), { type: oracledb.NUMBER }] });
      if (r.rowsAffected !== rows.length) throw new Error(`${table}: sửa ${r.rowsAffected}/${rows.length}`);
      console.log(`trả lại   ${table.padEnd(24)} ${rows.length}`);
    }
    const n = (await conn.execute(`SELECT COUNT(*) FROM DOC_HEADER`)).rows[0][0];
    console.log(`DOC_HEADER sau khôi phục (trong giao dịch): ${n}`);
    if (MODE === 'run') { await conn.commit(); console.log('ĐÃ COMMIT khôi phục.'); }
    else { await conn.rollback(); console.log('MODE=test — đã ROLLBACK, SIT không đổi.'); }
  } catch (e) {
    try { await conn.rollback(); } catch {}
    console.error('ROLLBACK:', e.message);
    process.exitCode = 1;
  } finally {
    await conn.close();
  }
})();
