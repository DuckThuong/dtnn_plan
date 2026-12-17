// Chỉ đọc: lưu nguồn các ô nhập dùng :DECISION_NO + view kho ra goc/.
const fs = require('fs'); const path = require('path');
const o = require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');
o.fetchAsString = [o.CLOB];
const ROOT = path.dirname(path.dirname(__dirname));
(async () => {
  const e = JSON.parse(fs.readFileSync(path.join(ROOT, '.mcp.json'), 'utf8')).mcpServers.oracle.env;
  if (!e.ORACLE_CONNECT.includes('10.15.24.105')) throw new Error('không phải DEV');
  const c = await o.getConnection({ user: e.ORACLE_USER, password: e.ORACLE_PASSWORD, connectString: e.ORACLE_CONNECT });
  try {
    await c.execute('SET TRANSACTION READ ONLY');
    const q = async (s) => (await c.execute(s, {}, { outFormat: o.OUT_FORMAT_OBJECT })).rows;
    const rows = await q(`SELECT f.DOC_TYPE_FIELD_ID ID,t.DOC_TYPE_CODE C,f.GRID_KEY G,f.FIELD_KEY K,f.SOURCE_KIND SK,f.DEPENDS_ON D,f.VISIBLE_WHEN VW,f.UPDATED_BY U,f.SOURCE_REF S FROM DOC_TYPE_FIELD f JOIN DOC_TYPE t ON t.DOC_TYPE_ID=f.DOC_TYPE_ID
      WHERE f.STATUS=1 AND t.DOC_TYPE_CODE IN ('PNK','LNK','BBDC','BKPN','BCKQ','BKCH','BBGN','BBXNKL','TBNH','NHVK') AND (DBMS_LOB.INSTR(f.SOURCE_REF,':DECISION_NO')>0 OR f.FIELD_KEY='DECISION_NO') ORDER BY 2,1`);
    fs.mkdirSync(path.join(__dirname, 'goc'), { recursive: true });
    const g = new Map();
    for (const r of rows) { fs.writeFileSync(path.join(__dirname, 'goc', r.ID + '.sql'), r.S || ''); const k = r.S || ''; if (!g.has(k)) g.set(k, []); g.get(k).push(r); }
    let out = '';
    for (const [s, rs] of g) out += rs.map((r) => `## ${r.ID} ${r.C} ${r.G || '-'}.${r.K} kind=${r.SK} dep=${r.D} vis=${r.VW} by=${r.U}`).join('\n') + '\n' + s + '\n\n';
    const v = await q(`SELECT TEXT T FROM USER_VIEWS WHERE VIEW_NAME='V_NH_LOCATION_SOURCE'`);
    fs.writeFileSync(path.join(__dirname, 'goc', 'view.sql'), v[0] ? v[0].T : '');
    fs.writeFileSync(path.join(__dirname, 'nguon.txt'), out);
    console.log(rows.length, 'ô', g.size, 'câu khác nhau', out.length, 'view', v[0] && v[0].T.length);
  } finally { await c.close(); }
})().catch((x) => { console.error(x.message); process.exit(1); });
