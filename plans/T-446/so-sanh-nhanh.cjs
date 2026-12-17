// Chỉ đọc DEV. Ca nhánh mới: mỗi QĐ con Đã duyệt của một QĐ điều chuyển Đã duyệt × điểm kho Đến × hàng; không hợp đồng.
// So câu cũ (số QĐ nhánh) / câu cũ (số QĐ gốc) / câu mới (số QĐ gốc); kèm câu mới (số QĐ nhánh) phải = câu cũ (số QĐ nhánh).
const fs = require('fs'); const path = require('path');
const o = require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');
o.fetchAsString = [o.CLOB];
const { old, NEW, THU } = require('./cau-moi.cjs');
const only = process.argv.slice(2);
(async () => {
  const e = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '.mcp.json'), 'utf8')).mcpServers.oracle.env;
  if (!e.ORACLE_CONNECT.includes('10.15.24.105')) throw new Error('không phải DEV');
  const c = await o.getConnection({ user: e.ORACLE_USER, password: e.ORACLE_PASSWORD, connectString: e.ORACLE_CONNECT });
  c.callTimeout = 60000;
  const log = []; const say = (s) => { log.push(s); console.log(s); };
  try {
    await c.execute('SET TRANSACTION READ ONLY');
    const q = async (s, b = {}) => (await c.execute(s, b, { outFormat: o.OUT_FORMAT_OBJECT, maxRows: 0 })).rows;
    const ca = await q(`SELECT DISTINCT r.DOC_NO RT,h.DOC_NO D,h.METHOD M,h.CREATED_BY U,TO_CHAR(g.VALUE) W,TO_CHAR(i.VALUE) G,g.GRID_KEY K
      FROM DOC_HEADER h JOIN DOC_HEADER r ON TO_CHAR(r.DOC_HEADER_ID)=REGEXP_SUBSTR(h.BRANCH_KEY,'^[0-9]+') AND r.DOC_HEADER_ID<>h.DOC_HEADER_ID AND r.STATUS=1 AND r.APPROVAL_STATUS='DaDuyet' AND r.METHOD IN ('NHAP_DCNB','NHAP_DCGCC')
      JOIN DOC_GRID_ATTR g ON g.DOC_HEADER_ID=h.DOC_HEADER_ID AND g.GRID_KEY IN ('WH_ASSIGN','INTERNAL_TRANSFER') AND g.FIELD_KEY='WAREHOUSE_ID' AND g.VALUE IS NOT NULL
      LEFT JOIN DOC_GRID_ATTR i ON i.DOC_HEADER_ID=h.DOC_HEADER_ID AND i.GRID_KEY=g.GRID_KEY AND i.ROW_NO=g.ROW_NO AND i.FIELD_KEY='GOODS_ID'
      WHERE h.DOC_TYPE_CODE='QDNH' AND h.DIRECTION='IMPORT' AND h.STATUS=1 AND h.APPROVAL_STATUS='DaDuyet'
       AND NOT EXISTS (SELECT 1 FROM DOC_GRID_ATTR t WHERE t.DOC_HEADER_ID=g.DOC_HEADER_ID AND t.GRID_KEY=g.GRID_KEY AND t.ROW_NO=g.ROW_NO AND t.FIELD_KEY='TRANSFER_DIRECTION' AND TO_CHAR(t.VALUE)='DI') ORDER BY 1,2,5,6`);
    say('Số ca: ' + ca.length);
    const run = async (sql, p) => {
      const names = [...new Set([...sql.replace(/'(?:[^']|'')*'/g, "''").matchAll(/:([A-Z_][A-Z0-9_]*)/g)].map((m) => m[1]))];
      const rows = await q(sql, Object.fromEntries(names.map((n) => [n, p[n] ?? null])));
      const val = (r) => Object.values(r).map((x) => (x === null ? '' : String(x))).join('~');
      const set = [...new Set(rows.map((r) => (r.SELECTABLE === undefined ? val(r) : String(r.VALUE))))].filter((x) => x !== '').sort();
      return { k: set.join('|'), n: set.length };
    };
    for (const id of [...Object.keys(NEW).map(Number), ...THU]) {
      if (only.length && !only.includes(String(id))) continue;
      const O = old(id); const M = NEW[id] ? NEW[id]() : null; let doi = 0; let cu = 0; let moi = 0; const ex = [];
      for (const r of ca) {
        const p = { DECISION_NO: r.D, WAREHOUSE_ID: r.W, NH_SELECTED_LOCATION: r.W, GOODS_ID: r.G, METHOD: r.M, DIRECTION: 'IMPORT', CURRENT_USERNAME: r.U };
        const pr = { ...p, DECISION_NO: r.RT };
        const a = await run(O, p); const b = await run(O, pr); if (b.k !== a.k) cu++;
        if (!M) { if (b.k !== a.k) ex.push(`   CŨ-GỐC ${r.D}->${r.RT} W=${r.W} G=${r.G} nhánh(${a.n})=${a.k.slice(0, 80)} gốc(${b.n})=${b.k.slice(0, 80)}`); continue; }
        const n1 = await run(M, p); if (n1.k !== a.k) { doi++; ex.push(`   ĐỔI ${r.D} W=${r.W} G=${r.G} U=${r.U} cũ(${a.n})=${a.k.slice(0, 80)} mới(${n1.n})=${n1.k.slice(0, 80)}`); }
        const n = await run(M, pr); if (n.k !== a.k) { moi++; ex.push(`   GỐC ${r.D}->${r.RT} [${r.K}] W=${r.W} G=${r.G} U=${r.U} nhánh(${a.n})=${a.k.slice(0, 70)} cũ-gốc(${b.n})=${b.k.slice(0, 50)} mới-gốc(${n.n})=${n.k.slice(0, 70)}`); }
      }
      say(`## ${id} ca=${ca.length} ĐỔI(số nhánh)=${M ? doi : '-'} câu cũ với số gốc lệch=${cu} câu mới với số gốc lệch=${M ? moi : '-'}`);
      ex.slice(0, 14).forEach(say);
    }
  } finally { await c.close(); if (!only.length) fs.writeFileSync(path.join(__dirname, 'so-sanh-nhanh.txt'), log.join('\n')); }
})().catch((x) => { console.error(x.message); process.exit(1); });
