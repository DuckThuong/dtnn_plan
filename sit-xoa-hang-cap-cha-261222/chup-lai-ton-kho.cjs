// Chạy lại job StockSnapshot trên SIT cho các ngày bị ảnh hưởng bởi đợt xoá 22/12 — DÙNG NGUYÊN SQL của
// jobrunr-service StockSnapshotThread (đọc thẳng từ file Java, không chép tay). Một giao dịch cho mọi ngày.
// Khác job ở MỘT điểm: chụp bù ngày cũ job để HOLD_QTY trống; ở đây giữ HOLD_QTY cũ của ngày đó (trừ phần giữ chỗ đã bị xoá).
//   MODE=dry|run node chup-lai-ton-kho.cjs   (FROM / TO = yyyy-MM-dd, mặc định 2026-12-13 .. 2026-12-21)
const fs = require('node:fs');
const path = require('node:path');
const oracledb = require(String.raw`C:\Users\thuongtd6\.claude\mcp\oracle-mcp\node_modules\oracledb`);
const MODE = process.env.MODE || 'dry';
const FROM = process.env.FROM || '2026-12-13';
const TO = process.env.TO || '2026-12-21';
const JAVA = String.raw`C:\Users\thuongtd6\Desktop\FPT\DTNN\code\backend\jobrunr-service\src\main\java\vn\gov\gdsr\speccore\jobrunr\thread\StockSnapshotThread.java`;
const BACKUP = path.join(__dirname, 'backup-2026-12-22T06-32-44-282Z');

const src = fs.readFileSync(JAVA, 'utf8').replace(/\r\n/g, '\n');
const block = (name) => {
  const m = src.match(new RegExp(`static final String ${name} = ("[^"\\n]*");\\n`)) || src.match(new RegExp(`static final String ${name} = ("""[\\s\\S]*?""");\\n`));
  if (!m) throw new Error('Không thấy hằng ' + name);
  const raw = m[1];
  if (raw.startsWith('"') && !raw.startsWith('"""')) return raw.slice(1, -1);
  // ghép đúng chỗ """ + LOTS_CTE + """ (SQL có dấu + riêng như ":d + 1" — không tách theo +)
  const parts = raw.replace(/^"""\n/, '').replace(/"""$/, '').split(/"""\s*\+\s*LOTS_CTE\s*\+\s*"""\n?/);
  return parts.length === 1 ? parts[0] : parts.join('\n' + block('LOTS_CTE') + '\n');
};
const SQL = { DELETE_DETAIL: block('DELETE_DETAIL'), DELETE_PARENT: block('DELETE_PARENT'), INSERT_PARENT: block('INSERT_PARENT'), INSERT_DETAIL: block('INSERT_DETAIL') };
const USER = (src.match(/AUDIT_USER = "([^"]+)"/) || [])[1];

(async () => {
  const conn = await oracledb.getConnection({ user: process.env.ORA_USER, password: process.env.ORA_PASSWORD, connectString: process.env.ORA_CONNECT });
  try {
    // Lượt giữ chỗ đã xoá (để trừ khỏi HOLD_QTY cũ)
    const holds = JSON.parse(fs.readFileSync(path.join(BACKUP, '04-STOCK_MOVEMENT-delete.json'), 'utf8'))
      .filter((m) => m.MOVEMENT_STATUS === 'HOLD')
      .map((m) => ({ wh: m.WAREHOUSE_ID, goods: m.GOODS_ID, qty: Math.abs(m.TOTAL_QTY), from: String(m.MOVEMENT_DATE || m.CREATED_AT).slice(0, 10) }));
    console.log('Giữ chỗ đã xoá:', JSON.stringify(holds));
    const dates = [];
    for (let d = new Date(FROM + 'T00:00:00Z'); d <= new Date(TO + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) dates.push(d.toISOString().slice(0, 10));
    const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
    const outDir = path.join(__dirname, 'backup-snapshot-' + new Date().toISOString().replace(/[:.]/g, '-'));
    fs.mkdirSync(outDir, { recursive: true });
    for (const day of dates) {
      const d = new Date(day + 'T00:00:00');
      const old = (await conn.execute(`SELECT * FROM STOCK_SNAPSHOT WHERE SNAPSHOT_DATE = :d`, { d }, { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows;
      const oldDet = (await conn.execute(`SELECT * FROM STOCK_SNAPSHOT_DETAIL WHERE SNAPSHOT_ID IN (SELECT SNAPSHOT_ID FROM STOCK_SNAPSHOT WHERE SNAPSHOT_DATE = :d)`, { d }, { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows;
      fs.writeFileSync(path.join(outDir, `${day}.json`), JSON.stringify({ parent: old, detail: oldDet }));
      if (!old.length) { console.log(`${day}: không có ảnh chụp cũ — bỏ qua (không tạo ngày mới)`); continue; }
      const withHold = day === new Date(Date.parse(today) - 864e5).toISOString().slice(0, 10) ? 1 : 0;
      if (MODE !== 'run' && MODE !== 'test') {
        console.log(`${day}: hiện ${old.length} dòng kho×hàng (tổng ${old.reduce((s, r) => s + Number(r.QTY || 0), 0)}), ${oldDet.length} lô | withHold=${withHold}`);
        continue;
      }
      const p = { d, usr: USER, withHold };
      const pick = (sql) => Object.fromEntries(Object.entries(p).filter(([k]) => new RegExp(':' + k + '\\b').test(sql)));
      const removed = (await conn.execute(SQL.DELETE_DETAIL, pick(SQL.DELETE_DETAIL))).rowsAffected + (await conn.execute(SQL.DELETE_PARENT, pick(SQL.DELETE_PARENT))).rowsAffected;
      const parents = (await conn.execute(SQL.INSERT_PARENT, pick(SQL.INSERT_PARENT))).rowsAffected;
      const details = (await conn.execute(SQL.INSERT_DETAIL, pick(SQL.INSERT_DETAIL))).rowsAffected;
      let held = 0;
      if (!withHold) {
        // giữ HOLD_QTY cũ của ngày (job để trống khi chụp bù) — trừ lượt giữ chỗ đã xoá kể từ ngày giữ chỗ
        for (const o of old.filter((r) => r.HOLD_QTY !== null)) {
          const minus = holds.filter((h) => h.wh === o.WAREHOUSE_ID && h.goods === o.GOODS_ID && day >= h.from).reduce((s, h) => s + h.qty, 0);
          held += (await conn.execute(`UPDATE STOCK_SNAPSHOT SET HOLD_QTY = :h WHERE SNAPSHOT_DATE = :d AND WAREHOUSE_ID = :w AND GOODS_ID = :g`,
            { h: Math.max(0, Number(o.HOLD_QTY) - minus), d, w: o.WAREHOUSE_ID, g: o.GOODS_ID })).rowsAffected;
        }
      }
      const tot = (await conn.execute(`SELECT COUNT(*), NVL(SUM(QTY),0) FROM STOCK_SNAPSHOT WHERE SNAPSHOT_DATE = :d`, { d })).rows[0];
      console.log(`${day}: xoá cũ ${removed} | ghi ${parents} kho×hàng (tổng ${tot[1]}, trước ${old.reduce((s, r) => s + Number(r.QTY || 0), 0)}), ${details} lô | giữ HOLD cũ ${held} dòng | withHold=${withHold}`);
    }
    console.log('Sao lưu ảnh chụp cũ:', outDir);
    if (MODE === 'run') { await conn.commit(); console.log('ĐÃ COMMIT.'); } else { await conn.rollback(); console.log('MODE=' + MODE + ' — đã ROLLBACK, không ghi gì.'); }
  } catch (e) {
    try { await conn.rollback(); } catch {}
    console.error('ROLLBACK:', e.message);
    process.exitCode = 1;
  } finally {
    await conn.close();
  }
})();
