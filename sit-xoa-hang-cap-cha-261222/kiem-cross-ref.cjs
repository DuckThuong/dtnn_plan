const oracledb = require(String.raw`C:\Users\thuongtd6\.claude\mcp\oracle-mcp\node_modules\oracledb`);
(async () => {
  const c = await oracledb.getConnection({ user: process.env.ORA_USER, password: process.env.ORA_PASSWORD, connectString: process.env.ORA_CONNECT });
  const dir = require('fs').readdirSync(__dirname).filter((d) => d.startsWith('backup-')).sort().pop();
  const ids = JSON.parse(require('fs').readFileSync(`${__dirname}/${dir}/tap-chung-tu.json`, 'utf8')).docs.map((d) => d.DOC_HEADER_ID);
  const NumList = await c.getDbObjectClass('SYS.ODCINUMBERLIST');
  const r = await c.execute(`SELECT COUNT(*) TONG_MO_COI, SUM(CASE WHEN r.DOC_HEADER_ID IN (SELECT COLUMN_VALUE FROM TABLE(:ids)) OR r.LINK_DOC_HEADER_ID IN (SELECT COLUMN_VALUE FROM TABLE(:ids)) THEN 1 ELSE 0 END) DO_DOT_XOA_NAY,
      MIN(TO_CHAR(r.CREATED_AT,'YYYY-MM-DD')) TU, MAX(TO_CHAR(r.CREATED_AT,'YYYY-MM-DD')) DEN
    FROM DOC_CROSS_REF r WHERE NOT EXISTS (SELECT 1 FROM DOC_HEADER h WHERE h.DOC_HEADER_ID = r.DOC_HEADER_ID) OR NOT EXISTS (SELECT 1 FROM DOC_HEADER h WHERE h.DOC_HEADER_ID = r.LINK_DOC_HEADER_ID)`, { ids: new NumList(ids) }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
  console.log(dir, JSON.stringify(r.rows[0]));
  await c.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
