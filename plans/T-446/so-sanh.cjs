// Chỉ đọc DEV. (1) cũ/mới trên mọi chứng từ ĐCNB đang có; (2) thay Số QĐ bằng gốc cây: cũ(số nhánh) / cũ(gốc) / mới(gốc).
// Chạy thẳng DB nên KHÔNG có luật phân quyền dòng của hệ thống; :CURRENT_USERNAME = người lập chứng từ.
const fs = require('fs'); const path = require('path');
const o = require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');
o.fetchAsString = [o.CLOB];
const { old, NEW, THU } = require('./cau-moi.cjs');
const ROOT = path.dirname(path.dirname(__dirname));
const TYPE = { 34136: 'PNK', 34103: 'PNK', 34132: 'PNK', 34133: 'PNK', 34139: 'PNK', 32242: 'LNK', 32254: 'LNK', 32260: 'LNK', 32330: 'LNK', 32688: 'BKCH', 32693: 'BKCH', 27675: 'BBGN', 27656: 'BBGN', 27693: 'BBGN', 27694: 'BBGN', 27705: 'BBGN', 34469: 'BBDC', 34477: 'BBDC', 34454: 'BBDC', 24067: 'BCKQ', 5484: 'BBXNKL', 31596: 'TBNH' };
const only = process.argv.slice(2);

(async () => {
  const e = JSON.parse(fs.readFileSync(path.join(ROOT, '.mcp.json'), 'utf8')).mcpServers.oracle.env;
  if (!e.ORACLE_CONNECT.includes('10.15.24.105')) throw new Error('không phải DEV');
  const c = await o.getConnection({ user: e.ORACLE_USER, password: e.ORACLE_PASSWORD, connectString: e.ORACLE_CONNECT });
  c.callTimeout = 60000;
  const log = []; const say = (...a) => { const s = a.join(' '); log.push(s); console.log(s); };
  try {
    await c.execute('SET TRANSACTION READ ONLY');
    const q = async (s, b = {}) => (await c.execute(s, b, { outFormat: o.OUT_FORMAT_OBJECT, maxRows: 0 })).rows;
    const docs = await q(`SELECT h.DOC_HEADER_ID ID,h.DOC_TYPE_CODE T,h.METHOD M,h.BRANCH_KEY BK,h.CREATED_BY U,
      (SELECT MAX(TO_CHAR(a.VALUE)) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='DECISION_NO') D,
      (SELECT MAX(TO_CHAR(a.VALUE)) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='CONTRACT_NO') C,
      (SELECT MAX(TO_CHAR(a.VALUE)) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='ORDER_NO') O,
      (SELECT MAX(TO_CHAR(a.VALUE)) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='SOURCE_CONTRACT_NO') SC,
      NVL((SELECT TO_CHAR(MAX(m.WAREHOUSE_ID)) FROM DOC_HEADER_WAREHOUSE m WHERE m.DOC_HEADER_ID=h.DOC_HEADER_ID AND m.SOURCE='WAREHOUSE_ID'),(SELECT MAX(TO_CHAR(a.VALUE)) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='WAREHOUSE_ID')) W,
      (SELECT LISTAGG(DISTINCT TO_CHAR(g.VALUE),',') FROM DOC_GRID_ATTR g WHERE g.DOC_HEADER_ID=h.DOC_HEADER_ID AND g.FIELD_KEY='GOODS_ID') G,
      (SELECT MAX(r.DOC_NO) FROM DOC_HEADER r WHERE TO_CHAR(r.DOC_HEADER_ID)=REGEXP_SUBSTR(h.BRANCH_KEY,'^[0-9]+')) RT
      FROM DOC_HEADER h WHERE h.STATUS=1 AND h.DIRECTION='IMPORT' AND h.METHOD IN ('NHAP_DCNB','NHAP_DCGCC') AND h.DOC_TYPE_CODE IN ('PNK','LNK','BBDC','BCKQ','BKCH','BBGN','BBXNKL','TBNH') ORDER BY 1`);
    const run = async (sql, p) => {
      const names = [...new Set([...sql.replace(/'(?:[^']|'')*'/g, "''").matchAll(/:([A-Z_][A-Z0-9_]*)/g)].map((m) => m[1]))];
      const t = Date.now();
      const rows = await q(sql, Object.fromEntries(names.map((n) => [n, p[n] ?? null])));
      const val = (r) => Object.values(r).map((x) => (x === null ? '' : String(x))).join('~');
      const set = [...new Set(rows.map((r) => (r.SELECTABLE === undefined ? val(r) : String(r.VALUE))))].filter((x) => x !== '').sort();
      return { k: set.join('|'), n: set.length, ms: Date.now() - t };
    };
    for (const id of [...Object.keys(NEW).map(Number), ...THU]) {
      if (only.length && !only.includes(String(id))) continue;
      const O = old(id); const M = NEW[id] ? NEW[id]() : null;
      const seen = new Map();
      for (const d of docs.filter((x) => x.T === TYPE[id] && x.D)) {
        for (const g of (d.G || '').split(',').slice(0, 5)) {
          const p = { DECISION_NO: d.D, CONTRACT_NO: d.C, ORDER_NO: d.O, SOURCE_CONTRACT_NO: d.SC, WAREHOUSE_ID: d.W, NH_SELECTED_LOCATION: d.W, GOODS_ID: g || null, METHOD: d.M, DIRECTION: 'IMPORT', CURRENT_USERNAME: d.U };
          const used = ['DECISION_NO', 'CONTRACT_NO', 'ORDER_NO', 'SOURCE_CONTRACT_NO', 'WAREHOUSE_ID', 'NH_SELECTED_LOCATION', 'GOODS_ID', 'METHOD', 'CURRENT_USERNAME'].filter((n) => (O + (M || '')).includes(':' + n));
          const key = used.map((n) => p[n]).join('¦') + '¦' + d.RT;
          if (!seen.has(key)) seen.set(key, { p, d, ids: [] });
          seen.get(key).ids.push(d.ID);
        }
      }
      let diff = 0; let tO = 0; let tM = 0; let mx = 0; let goc = 0; let lechCu = 0; let lechMoi = 0; const ex = []; const ex2 = [];
      for (const { p, d, ids } of seen.values()) {
        const a = await run(O, p); tO += a.ms;
        if (M) {
          const b = await run(M, p); tM += b.ms; mx = Math.max(mx, b.ms);
          if (a.k !== b.k) { diff++; ex.push(`   ĐỔI ct=${ids.join(',')} QĐ=${p.DECISION_NO} W=${p.WAREHOUSE_ID} G=${p.GOODS_ID} U=${p.CURRENT_USERNAME} cũ(${a.n})=${a.k.slice(0, 110)} mới(${b.n})=${b.k.slice(0, 110)}`); }
        }
        if (d.RT && d.RT !== d.D) {
          goc++;
          const p2 = { ...p, DECISION_NO: d.RT };
          const oldRoot = await run(O, p2); if (oldRoot.k !== a.k) lechCu++;
          if (M) { const n = await run(M, p2); tM += n.ms; mx = Math.max(mx, n.ms); if (n.k !== a.k) { lechMoi++; ex2.push(`   GỐC ct=${ids[0]} ${d.D}->${d.RT} W=${p.WAREHOUSE_ID} G=${p.GOODS_ID} U=${p.CURRENT_USERNAME} nhánh(${a.n})=${a.k.slice(0, 90)} cũ-gốc(${oldRoot.n})=${oldRoot.k.slice(0, 60)} mới-gốc(${n.n})=${n.k.slice(0, 90)}`); } } else if (oldRoot.k !== a.k) ex2.push(`   GỐC ct=${ids[0]} ${d.D}->${d.RT} W=${p.WAREHOUSE_ID} nhánh=${a.k.slice(0, 90)} cũ-gốc=${oldRoot.k.slice(0, 90)}`);
        }
      }
      const n = seen.size || 1;
      say(`## ${id} ${TYPE[id]} bộ=${seen.size} ĐỔI=${M ? diff : '-'} | có gốc khác=${goc} câu cũ lệch=${lechCu} câu mới lệch=${M ? lechMoi : '-'} | cũ ${Math.round(tO / n)}ms mới ${Math.round(tM / (n + goc))}ms max ${mx}ms`);
      ex.slice(0, 12).forEach((x) => say(x)); ex2.slice(0, 8).forEach((x) => say(x));
    }
  } finally { await c.close(); if (!only.length) fs.writeFileSync(path.join(__dirname, 'so-sanh.txt'), log.join('\n')); }
})().catch((x) => { console.error(x.message); process.exit(1); });
