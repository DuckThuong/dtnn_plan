// Issue 27 (Excel lỗi DTNN, 22/12/2026) — SIT: xoá QĐ/chứng từ dùng ID hàng hoá KHÔNG phải cấp con cuối (+ cả cây chứng từ liên
// kết vào, + sổ kho/biến động/lô/chữ ký/phân công/quy trình Flowable), hoàn ngược tồn kho phần biến động bị xoá.
// Anh ThuongTD chốt 22/12: cả nhập + xuất; "cấp cuối" = GOODS không có con nào (kể cả con đã ngừng); xoá cả cây; xoá sổ kho.
//
//   MODE=dry node xoa-hang-cap-cha.cjs   → chỉ đếm + sao lưu JSON, KHÔNG ghi DB
//   MODE=run node xoa-hang-cap-cha.cjs   → sao lưu, chạy MỘT giao dịch, kiểm số dòng + tồn kho; đạt mới COMMIT, không thì ROLLBACK
// Kết nối: ORA_USER/ORA_PASSWORD/ORA_CONNECT (SIT spec_core).
const fs = require('fs');
const path = require('path');
const oracledb = require(String.raw`C:\Users\thuongtd6\.claude\mcp\oracle-mcp\node_modules\oracledb`);
oracledb.fetchAsString = [oracledb.CLOB];
const MODE = process.env.MODE || 'dry';
const BY = 'xoa-hang-cap-cha-261222';
const OUT = path.join(__dirname, 'backup-' + new Date().toISOString().replace(/[:.]/g, '-'));

const SQL_DOCS = `WITH nl AS (SELECT g.GOODS_ID FROM GOODS g WHERE EXISTS (SELECT 1 FROM GOODS c WHERE c.PARENT_ID = g.GOODS_ID)),
 d0 AS (SELECT DISTINCT a.DOC_HEADER_ID FROM DOC_GRID_ATTR a JOIN nl ON TO_CHAR(nl.GOODS_ID) = TO_CHAR(a.VALUE)
          WHERE a.FIELD_KEY IN ('GOODS_ID','ATTACH_GOODS_ID')
        UNION SELECT a.DOC_HEADER_ID FROM DOC_ATTR a JOIN nl ON TO_CHAR(nl.GOODS_ID) = TO_CHAR(a.VALUE) WHERE a.FIELD_KEY = 'GOODS_ID'),
 t (ID, LVL) AS (SELECT DOC_HEADER_ID, 0 FROM d0
                 UNION ALL SELECT r.DOC_HEADER_ID, t.LVL + 1 FROM t JOIN DOC_CROSS_REF r ON r.LINK_DOC_HEADER_ID = t.ID WHERE t.LVL < 15)
 SELECT h.DOC_HEADER_ID, h.DOC_NO, MAX(t.LVL) LVL, MAX(CASE WHEN t.ID IN (SELECT DOC_HEADER_ID FROM d0) THEN 1 ELSE 0 END) GOC
   FROM t JOIN DOC_HEADER h ON h.DOC_HEADER_ID = t.ID GROUP BY h.DOC_HEADER_ID, h.DOC_NO`;

(async () => {
  const conn = await oracledb.getConnection({ user: process.env.ORA_USER, password: process.env.ORA_PASSWORD, connectString: process.env.ORA_CONNECT });
  const log = (...a) => console.log(...a);
  try {
    const NumList = await conn.getDbObjectClass('SYS.ODCINUMBERLIST');
    const StrList = await conn.getDbObjectClass('SYS.ODCIVARCHAR2LIST');
    const docs = (await conn.execute(SQL_DOCS, [], { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows;
    const ids = docs.map((r) => r.DOC_HEADER_ID);
    const nos = docs.map((r) => r.DOC_NO).filter(Boolean);
    log(`Tập chứng từ: ${ids.length} (gốc ${docs.filter((r) => r.GOC).length}, độ sâu cây tối đa ${Math.max(...docs.map((r) => r.LVL))})`);
    const B = { ids: new NumList(ids) };
    const ID = '(SELECT COLUMN_VALUE FROM TABLE(:ids))';
    const mvIds = (await conn.execute(`SELECT MOVEMENT_ID FROM STOCK_MOVEMENT WHERE VOUCHER_ID IN ${ID} OR ORDER_ID IN ${ID} OR DECISION_ID IN ${ID}`, B)).rows.map((r) => r[0]);
    const lotIds = mvIds.length ? (await conn.execute(`SELECT DISTINCT md.STOCK_INVENTORY_DETAIL_ID FROM STOCK_MOVEMENT_DETAIL md JOIN STOCK_MOVEMENT m ON m.MOVEMENT_ID = md.MOVEMENT_ID
        WHERE m.MOVEMENT_ID IN (SELECT COLUMN_VALUE FROM TABLE(:mv)) AND m.MOVEMENT_TYPE = 'IMPORT' AND md.STOCK_INVENTORY_DETAIL_ID IS NOT NULL`, { mv: new NumList(mvIds) })).rows.map((r) => r[0]) : [];
    const keys = ids.map((i) => 'DOC_HEADER:' + i);
    const procIds = (await conn.execute(`SELECT DISTINCT PROC_INST_ID_ FROM ACT_RU_EXECUTION WHERE BUSINESS_KEY_ IN (SELECT COLUMN_VALUE FROM TABLE(:k))
        UNION SELECT DISTINCT e.PROC_INST_ID_ FROM ACT_RU_EXECUTION e WHERE e.ROOT_PROC_INST_ID_ IN (SELECT PROC_INST_ID_ FROM ACT_RU_EXECUTION WHERE BUSINESS_KEY_ IN (SELECT COLUMN_VALUE FROM TABLE(:k)))`, { k: new StrList(keys) })).rows.map((r) => r[0]);
    const hiProcIds = (await conn.execute(`SELECT PROC_INST_ID_ FROM ACT_HI_PROCINST WHERE BUSINESS_KEY_ IN (SELECT COLUMN_VALUE FROM TABLE(:k))
        UNION SELECT PROC_INST_ID_ FROM ACT_HI_PROCINST WHERE SUPER_PROCESS_INSTANCE_ID_ IN (SELECT PROC_INST_ID_ FROM ACT_HI_PROCINST WHERE BUSINESS_KEY_ IN (SELECT COLUMN_VALUE FROM TABLE(:k)))`, { k: new StrList(keys) })).rows.map((r) => r[0]);
    log(`Biến động: ${mvIds.length} | lô sinh từ phiếu nhập bị xoá: ${lotIds.length} | quy trình đang chạy: ${procIds.length} | quy trình lịch sử: ${hiProcIds.length}`);

    const all = { ids: new NumList(ids), nos: new StrList(nos.length ? nos : ['-']), mv: new NumList(mvIds.length ? mvIds : [-1]),
      lots: new NumList(lotIds.length ? lotIds : [-1]), keys: new StrList(keys), pr: new StrList(procIds.length ? procIds : ['-']),
      hpr: new StrList(hiProcIds.length ? hiProcIds : ['-']) };
    const L = (n) => `(SELECT COLUMN_VALUE FROM TABLE(:${n}))`;
    const pick = (sql) => Object.fromEntries(Object.entries(all).filter(([k]) => new RegExp(':' + k + '\\b').test(sql)));
    const APPROVED_IN_MV = `m.MOVEMENT_ID IN ${L('mv')} AND m.MOVEMENT_STATUS = 'APPROVED'`;
    const steps = [
      // --- hoàn ngược tồn kho (TRƯỚC khi xoá biến động) ---
      { t: 'STOCK_INVENTORY_DETAIL', kind: 'update', where: `STOCK_INVENTORY_DETAIL_ID NOT IN ${L('lots')} AND STOCK_INVENTORY_DETAIL_ID IN (SELECT md.STOCK_INVENTORY_DETAIL_ID FROM STOCK_MOVEMENT_DETAIL md JOIN STOCK_MOVEMENT m ON m.MOVEMENT_ID = md.MOVEMENT_ID WHERE ${APPROVED_IN_MV})`,
        set: `QTY = NVL(QTY,0) - (SELECT NVL(SUM(md.QTY),0) FROM STOCK_MOVEMENT_DETAIL md JOIN STOCK_MOVEMENT m ON m.MOVEMENT_ID = md.MOVEMENT_ID WHERE md.STOCK_INVENTORY_DETAIL_ID = x.STOCK_INVENTORY_DETAIL_ID AND ${APPROVED_IN_MV}), UPDATED_BY = '${BY}', UPDATED_AT = SYSDATE` },
      { t: 'STOCK_INVENTORY', kind: 'update', where: `STOCK_INVENTORY_ID IN (SELECT m.STOCK_INVENTORY_ID FROM STOCK_MOVEMENT m WHERE ${APPROVED_IN_MV})`,
        set: `TOTAL_QTY = NVL(TOTAL_QTY,0) - (SELECT NVL(SUM(m.TOTAL_QTY),0) FROM STOCK_MOVEMENT m WHERE m.STOCK_INVENTORY_ID = x.STOCK_INVENTORY_ID AND ${APPROVED_IN_MV}), UPDATED_BY = '${BY}', UPDATED_AT = SYSDATE` },
      { t: 'STOCK_INVENTORY', kind: 'update', tag: 'HOLD', where: `STOCK_INVENTORY_ID IN (SELECT m.STOCK_INVENTORY_ID FROM STOCK_MOVEMENT m WHERE m.MOVEMENT_ID IN ${L('mv')} AND m.MOVEMENT_STATUS = 'HOLD')`,
        set: `HOLD_QTY = GREATEST(0, NVL(HOLD_QTY,0) + (SELECT NVL(SUM(m.TOTAL_QTY),0) FROM STOCK_MOVEMENT m WHERE m.STOCK_INVENTORY_ID = x.STOCK_INVENTORY_ID AND m.MOVEMENT_ID IN ${L('mv')} AND m.MOVEMENT_STATUS = 'HOLD')), UPDATED_BY = '${BY}', UPDATED_AT = SYSDATE` },
      // --- lưu kho ---
      { t: 'STOCK_MOVEMENT_DETAIL', where: `MOVEMENT_ID IN ${L('mv')}` },
      { t: 'STOCK_MOVEMENT', where: `MOVEMENT_ID IN ${L('mv')}` },
      { t: 'STOCK_INVENTORY_DETAIL', where: `STOCK_INVENTORY_DETAIL_ID IN ${L('lots')}` },
      { t: 'STOCK_LEDGER', where: `TXN_DOC_NO IN ${L('nos')}` },
      // --- bảng con của chứng từ ---
      { t: 'WF_APPROVER_ASSIGNMENT', where: `BUSINESS_KEY IN ${L('keys')}` },
      { t: 'DOC_SIGNATURE', where: `OWNER_TABLE = 'DOC_HEADER' AND OWNER_ID IN ${L('ids')}` },
      { t: 'DOC_REGISTER', where: `SOURCE_DOC_HEADER_ID IN ${L('ids')}` },
      { t: 'QLCL_LEADER_REPORT', where: `DOC_HEADER_ID IN ${L('ids')}` },
      { t: 'EQUIPMENT_MAINTENANCE', where: `RECEIPT_DOC_HEADER_ID IN ${L('ids')}` },
      { t: 'DOC_CROSS_REF', where: `DOC_HEADER_ID IN ${L('ids')} OR LINK_DOC_HEADER_ID IN ${L('ids')}` },
      { t: 'DOC_HEADER_WAREHOUSE', where: `DOC_HEADER_ID IN ${L('ids')}` },
      { t: 'DOC_CONTENT', where: `DOC_HEADER_ID IN ${L('ids')}` },
      { t: 'DOC_GRID_ATTR', where: `DOC_HEADER_ID IN ${L('ids')}` },
      { t: 'DOC_ATTR', where: `DOC_HEADER_ID IN ${L('ids')}` },
      // --- Flowable: quy trình đang chạy ---
      { t: 'ACT_RU_IDENTITYLINK', where: `PROC_INST_ID_ IN ${L('pr')} OR TASK_ID_ IN (SELECT ID_ FROM ACT_RU_TASK WHERE PROC_INST_ID_ IN ${L('pr')})` },
      { t: 'ACT_RU_VARIABLE', where: `PROC_INST_ID_ IN ${L('pr')}` },
      { t: 'ACT_RU_EVENT_SUBSCR', where: `PROC_INST_ID_ IN ${L('pr')}` },
      { t: 'ACT_RU_TIMER_JOB', where: `EXECUTION_ID_ IN (SELECT ID_ FROM ACT_RU_EXECUTION WHERE PROC_INST_ID_ IN ${L('pr')})` },
      { t: 'ACT_RU_JOB', where: `EXECUTION_ID_ IN (SELECT ID_ FROM ACT_RU_EXECUTION WHERE PROC_INST_ID_ IN ${L('pr')})` },
      { t: 'ACT_RU_SUSPENDED_JOB', where: `EXECUTION_ID_ IN (SELECT ID_ FROM ACT_RU_EXECUTION WHERE PROC_INST_ID_ IN ${L('pr')})` },
      { t: 'ACT_RU_DEADLETTER_JOB', where: `EXECUTION_ID_ IN (SELECT ID_ FROM ACT_RU_EXECUTION WHERE PROC_INST_ID_ IN ${L('pr')})` },
      { t: 'ACT_RU_ACTINST', where: `PROC_INST_ID_ IN ${L('pr')}` },
      { t: 'ACT_RU_TASK', where: `PROC_INST_ID_ IN ${L('pr')}` },
      { t: 'ACT_RU_EXECUTION', where: `PROC_INST_ID_ IN ${L('pr')}` },
      // --- Flowable: lịch sử ---
      { t: 'ACT_HI_IDENTITYLINK', where: `PROC_INST_ID_ IN ${L('hpr')} OR TASK_ID_ IN (SELECT ID_ FROM ACT_HI_TASKINST WHERE PROC_INST_ID_ IN ${L('hpr')})` },
      { t: 'ACT_HI_COMMENT', where: `PROC_INST_ID_ IN ${L('hpr')}` },
      { t: 'ACT_HI_DETAIL', where: `PROC_INST_ID_ IN ${L('hpr')}` },
      { t: 'ACT_HI_VARINST', where: `PROC_INST_ID_ IN ${L('hpr')}` },
      { t: 'ACT_HI_TASKINST', where: `PROC_INST_ID_ IN ${L('hpr')}` },
      { t: 'ACT_HI_ACTINST', where: `PROC_INST_ID_ IN ${L('hpr')}` },
      { t: 'ACT_HI_PROCINST', where: `PROC_INST_ID_ IN ${L('hpr')}` },
      // --- cuối cùng: đầu chứng từ ---
      { t: 'DOC_HEADER', where: `DOC_HEADER_ID IN ${L('ids')}` },
    ];

    // Sao lưu + đếm (mọi chế độ)
    fs.mkdirSync(OUT, { recursive: true });
    const expected = [];
    for (const [i, s] of steps.entries()) {
      const r = await conn.execute(`SELECT * FROM ${s.t} x WHERE ${s.where}`, pick(s.where), { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 0 });
      fs.writeFileSync(path.join(OUT, `${String(i).padStart(2, '0')}-${s.t}${s.tag ? '-' + s.tag : ''}-${s.kind || 'delete'}.json`), JSON.stringify(r.rows));
      expected.push(r.rows.length);
      log(`${String(i).padStart(2, '0')} ${(s.kind || 'delete').padEnd(6)} ${s.t.padEnd(24)} ${String(r.rows.length).padStart(6)} dòng`);
    }
    fs.writeFileSync(path.join(OUT, 'tap-chung-tu.json'), JSON.stringify({ docs, mvIds, lotIds, procIds, hiProcIds }));
    log(`Sao lưu: ${OUT}`);
    if (MODE !== 'run') { log('MODE=dry — không ghi gì.'); return; }

    // Chạy trong MỘT giao dịch (node-oracledb mặc định autoCommit=false)
    const affectedInv = (await conn.execute(`SELECT DISTINCT m.STOCK_INVENTORY_ID FROM STOCK_MOVEMENT m WHERE m.MOVEMENT_ID IN ${L('mv')}`, { mv: all.mv })).rows.map((r) => r[0]);
    // Kiểm tồn kho: lô lệch (≠ tổng chi tiết biến động đã duyệt, kể cả số đầu kỳ), tồn kho×hàng ≠ tổng lô, số âm — chỉ trên dòng bị đụng
    const inv = new NumList(affectedInv.length ? affectedInv : [-1]);
    const check = async () => (await conn.execute(`SELECT
        (SELECT COUNT(*) FROM STOCK_INVENTORY_DETAIL d WHERE d.STOCK_INVENTORY_ID IN (SELECT COLUMN_VALUE FROM TABLE(:inv))
           AND NVL(d.QTY,0) NOT IN ((SELECT NVL(SUM(md.QTY),0) FROM STOCK_MOVEMENT_DETAIL md JOIN STOCK_MOVEMENT m ON m.MOVEMENT_ID = md.MOVEMENT_ID
                                      WHERE md.STOCK_INVENTORY_DETAIL_ID = d.STOCK_INVENTORY_DETAIL_ID AND m.MOVEMENT_STATUS = 'APPROVED'),
                                    NVL(d.OPENING_QTY,0) + (SELECT NVL(SUM(md.QTY),0) FROM STOCK_MOVEMENT_DETAIL md JOIN STOCK_MOVEMENT m ON m.MOVEMENT_ID = md.MOVEMENT_ID
                                      WHERE md.STOCK_INVENTORY_DETAIL_ID = d.STOCK_INVENTORY_DETAIL_ID AND m.MOVEMENT_STATUS = 'APPROVED'))) LOT_LECH,
        (SELECT COUNT(*) FROM STOCK_INVENTORY i WHERE i.STOCK_INVENTORY_ID IN (SELECT COLUMN_VALUE FROM TABLE(:inv))
           AND NVL(i.TOTAL_QTY,0) <> (SELECT NVL(SUM(x.QTY),0) FROM STOCK_INVENTORY_DETAIL x WHERE x.STOCK_INVENTORY_ID = i.STOCK_INVENTORY_ID)) INV_LECH,
        (SELECT COUNT(*) FROM STOCK_INVENTORY i WHERE i.STOCK_INVENTORY_ID IN (SELECT COLUMN_VALUE FROM TABLE(:inv)) AND (i.TOTAL_QTY < 0 OR i.HOLD_QTY < 0)) AM,
        (SELECT COUNT(*) FROM DOC_HEADER WHERE DOC_HEADER_ID IN (SELECT COLUMN_VALUE FROM TABLE(:ids))) CON_LAI FROM DUAL`,
      { inv, ids: all.ids }, { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows[0];
    const pre = await check();
    log('Kiểm TRƯỚC xoá:', JSON.stringify(pre));
    for (const [i, s] of steps.entries()) {
      const sql = s.kind === 'update' ? `UPDATE ${s.t} x SET ${s.set} WHERE ${s.where}` : `DELETE FROM ${s.t} x WHERE ${s.where}`;
      const r = await conn.execute(sql, pick(sql));
      if (r.rowsAffected !== expected[i]) throw new Error(`Bước ${i} ${s.t}: ${r.rowsAffected} dòng ≠ ${expected[i]} lúc đếm — ROLLBACK`);
    }
    const post = await check();
    log('Kiểm SAU xoá:', JSON.stringify(post));
    if (post.CON_LAI !== 0 || post.AM > pre.AM || post.LOT_LECH > pre.LOT_LECH || post.INV_LECH > pre.INV_LECH) {
      throw new Error('Kiểm sau xoá KHÔNG đạt (phát sinh lệch/âm hoặc còn chứng từ) — ROLLBACK');
    }
    await conn.commit();
    log('ĐÃ COMMIT.');
  } catch (e) {
    try { await conn.rollback(); } catch {}
    console.error('ROLLBACK:', e.message);
    process.exitCode = 1;
  } finally {
    await conn.close();
  }
})();
