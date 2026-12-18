// T-442 vòng 1 (b): chỉ đọc DEV. Chạy nguồn ô (cũ trong T-446 / hiện tại trên DEV) với tham số của form ⊕ để đếm lựa chọn.
// node kho-pnk.cjs <fieldId> <DECISION_NO> [GOODS_ID]
const fs = require('fs'); const path = require('path');
const o = require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');
o.fetchAsString = [o.CLOB];
const { old } = require('../../T-446/cau-moi.cjs');
const [id, dno, gid] = process.argv.slice(2);
(async () => {
  const e = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', '..', '.mcp.json'), 'utf8')).mcpServers.oracle.env;
  if (!e.ORACLE_CONNECT.includes('10.15.24.105')) throw new Error('không phải DEV');
  const c = await o.getConnection({ user: e.ORACLE_USER, password: e.ORACLE_PASSWORD, connectString: e.ORACLE_CONNECT });
  try {
    await c.execute('SET TRANSACTION READ ONLY');
    const cur = (await c.execute('SELECT SOURCE_REF FROM DOC_TYPE_FIELD WHERE DOC_TYPE_FIELD_ID=:i', { i: Number(id) })).rows[0][0];
    const p = { DECISION_NO: dno, GOODS_ID: gid || null, METHOD: 'NHAP_DCNB', DIRECTION: 'IMPORT', CURRENT_USERNAME: 'admin_dtnn' };
    for (const [tag, sql] of [['HIỆN-TẠI', cur], ['CŨ', old(Number(id))]]) {
      const names = [...new Set([...sql.replace(/'(?:[^']|'')*'/g, "''").matchAll(/:([A-Z_][A-Z0-9_]*)/g)].map((m) => m[1]))];
      const rows = (await c.execute(sql, Object.fromEntries(names.map((n) => [n, p[n] ?? null])), { outFormat: o.OUT_FORMAT_OBJECT, maxRows: 0 })).rows;
      const sel = rows.filter((r) => r.SELECTABLE === undefined || String(r.SELECTABLE) === '1' || r.SELECTABLE === true);
      console.log(tag, id, dno, 'dòng', rows.length, 'chọn được', sel.length, JSON.stringify(rows.filter((r) => r.SELECTABLE !== undefined && String(r.SELECTABLE) !== '1').slice(0, 8).map((r) => r.LABEL)));
    }
  } finally { await c.close(); }
})().catch((x) => { console.error('LỖI', x.message); process.exit(1); });
