// Chạy new.sql / old.sql trên dữ liệu GIẢ LẬP: các bảng được che bằng CTE cùng tên nên không đọc, không ghi bảng thật của DEV.
const fs = require('fs');
const path = require('path');
const o = require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');
const ROOT = path.dirname(path.dirname(__dirname));
const GNV = 'WH_ASSIGN';
const CC = 'INTERNAL_TRANSFER';

// [id, số, trạng thái duyệt, mã nhánh, căn cứ, thay thế số, lưới, [[kho, hàng, SL, chiều]...]]
const DOCS = [
  // Ca trong 1 Chi cục: QĐ ĐCNB Chi cục 5000, QĐ giao NV 3000
  [1, 'CC1', 'DaDuyet', '1:6', null, null, CC, [[9, 1, 5000, 'DEN'], [10, 1, 5000, 'DI'], [9, 3, 700, 'DEN']]],
  [2, 'GNV1', 'DaDuyet', '1:6', 'CC1', null, GNV, [[9, 1, 3000, null]]],
  // Ca giữa các Chi cục: QĐ Cục mở 2 Chi cục; chỉ Chi cục 6 có QĐ giao NV, Chi cục 7 là nhánh cũ (chỉ có QĐ ĐCNB Chi cục)
  [3, 'CUC', 'DaDuyet', null, null, null, 'TRANSFER_ALLOCATION', [[null, 1, 9000, null]]],
  [4, 'GNV2', 'DaDuyet', '3:6', 'CUC', null, GNV, [[9, 1, 4000, null]]],
  [5, 'CC2', 'DaDuyet', '3:6', 'CUC', null, CC, [[9, 1, 6000, 'DEN']]],
  [6, 'CC3', 'DaDuyet', '3:7', 'CUC', null, CC, [[11, 1, 800, 'DEN']]],
  // QĐ giao NV bị thay; và bản Chờ duyệt không được tính
  [7, 'CC4', 'DaDuyet', '7:6', null, null, CC, [[9, 1, 5000, 'DEN']]],
  [8, 'GNV4', 'DaDuyet', '7:6', 'CC4', null, GNV, [[9, 1, 1000, null]]],
  [9, 'GNV4B', 'DaDuyet', '7:6', 'CC4', 'GNV4', GNV, [[9, 1, 1500, null]]],
  [10, 'GNV4C', 'ChoDuyet', '7:6', 'CC4', null, GNV, [[9, 1, 99, null]]],
  // QĐ Cục bị thay, QĐ giao NV còn ghi căn cứ số cũ
  [11, 'CUCA', 'DaDuyet', null, null, null, 'TRANSFER_ALLOCATION', [[null, 1, 1, null]]],
  [12, 'CUCB', 'DaDuyet', null, null, 'CUCA', 'TRANSFER_ALLOCATION', [[null, 1, 1, null]]],
  [13, 'GNV5', 'DaDuyet', '11:6', 'CUCA', null, GNV, [[9, 1, 250, null]]],
];
const CASES = [
  ['1 Chi cục, căn cứ QĐ ĐCNB Chi cục: lấy QĐ giao NV', 'CC1', 9, 1, '3000'],
  ['1 Chi cục, căn cứ QĐ giao NV', 'GNV1', 9, 1, '3000'],
  ['Kho cấp dưới (nhà kho 16 thuộc điểm kho 9)', 'CC1', 16, 1, '3000'],
  ['Hàng có ở QĐ ĐCNB nhưng không có ở QĐ giao NV: trần 0', 'CC1', 9, 3, '0'],
  ['Điểm kho cùng Chi cục không có trong QĐ giao NV: trần 0', 'CC1', 10, 1, '0'],
  ['Giữa Chi cục, căn cứ QĐ Cục', 'CUC', 9, 1, '4000'],
  ['Giữa Chi cục, căn cứ QĐ ĐCNB Chi cục con (cùng mã nhánh)', 'CC2', 9, 1, '4000'],
  ['Chi cục khác chưa có QĐ giao NV (nhánh cũ): giữ dòng Đến', 'CUC', 11, 1, '800'],
  ['Nhánh cũ không có QĐ giao NV, căn cứ QĐ ĐCNB Chi cục', 'CC3', 11, 1, '800'],
  ['QĐ giao NV bị thay, chứng từ giữ số cũ', 'GNV4', 9, 1, '1500'],
  ['QĐ giao NV bị thay, chứng từ theo gốc cây', 'CC4', 9, 1, '1500'],
  ['QĐ Cục bị thay, chứng từ giữ số cũ', 'CUCA', 9, 1, '250'],
  ['QĐ Cục bị thay, chứng từ mang số mới', 'CUCB', 9, 1, '250'],
  ['Chưa chọn hàng', 'CC1', 9, null, null],
  ['Hình thức khác không có trần ĐCNB', 'CC1', 9, 1, null, 'NHAP_DTHAU'],
];

const s = (v) => (v === null || v === undefined ? 'CAST(NULL AS VARCHAR2(100))' : `CAST('${v}' AS VARCHAR2(100))`);
const heads = []; const attrs = []; const cells = [];
for (const [id, no, st, bk, basis, rep, grid, lines] of DOCS) {
  heads.push(`SELECT ${id} DOC_HEADER_ID,${s(no)} DOC_NO,'QDNH' DOC_TYPE_CODE,1 STATUS,'IMPORT' DIRECTION,${s(st)} APPROVAL_STATUS,${s(bk)} BRANCH_KEY FROM DUAL`);
  for (const [k, v] of [['DECISION_NO', basis], ['REPLACED_DOC_NO', rep]]) if (v) attrs.push(`SELECT ${id} DOC_HEADER_ID,${s(k)} FIELD_KEY,${s(v)} VALUE FROM DUAL`);
  lines.forEach(([w, g, n, d], i) => {
    for (const [k, v] of [['WAREHOUSE_ID', w], ['GOODS_ID', g], ['DOC_QTY', n], ['TRANSFER_DIRECTION', d]]) if (v !== null) cells.push(`SELECT ${id} DOC_HEADER_ID,${s(grid)} GRID_KEY,${i + 1} ROW_NO,${s(k)} FIELD_KEY,${s(v)} VALUE FROM DUAL`);
  });
}
const wh = [[5, null, 'DEPT'], [6, 5, 'BRANCH'], [7, 5, 'BRANCH'], [9, 6, 'SITE'], [10, 6, 'SITE'], [11, 7, 'SITE'], [16, 9, 'STOREHOUSE']]
  .map(([i, p, l]) => `SELECT ${i} WAREHOUSE_ID,${p === null ? 'CAST(NULL AS NUMBER)' : p} PARENT_ID,${s(l)} WH_LEVEL FROM DUAL`);
const U = (a) => a.join(' UNION ALL ');
const CTE = `WITH DOC_HEADER AS (${U(heads)}),DOC_ATTR AS (${U(attrs)}),DOC_GRID_ATTR AS (${U(cells)}),WAREHOUSE AS (${U(wh)}) `;

(async () => {
  const e = JSON.parse(fs.readFileSync(path.join(ROOT, '.mcp.json'), 'utf8')).mcpServers.oracle.env;
  if (!e.ORACLE_CONNECT.includes('10.15.24.105')) throw new Error('không phải DEV');
  const c = await o.getConnection({ user: e.ORACLE_USER, password: e.ORACLE_PASSWORD, connectString: e.ORACLE_CONNECT });
  let bad = 0;
  try {
    await c.execute('SET TRANSACTION READ ONLY');
    const run = async (f, b) => {
      const v = (await c.execute(CTE + fs.readFileSync(path.join(__dirname, f), 'utf8'), b)).rows[0][0];
      return v === null ? null : String(v);
    };
    for (const [name, d, w, g, want, m] of CASES) {
      const b = { DECISION_NO: d, WAREHOUSE_ID: String(w), GOODS_ID: g === null ? null : String(g), METHOD: m || 'NHAP_DCNB' };
      const was = await run('old.sql', b); const got = await run('new.sql', b);
      if (got !== want) bad++;
      console.log(got === want ? 'ĐẠT      ' : 'KHÔNG ĐẠT', '|', name, '| cũ', was, '| mới', got, '| cần', want);
    }
  } finally { await c.close(); }
  console.log(`${CASES.length - bad}/${CASES.length} đạt`);
  process.exit(bad ? 1 : 0);
})().catch((err) => { console.error(err.message); process.exit(1); });
