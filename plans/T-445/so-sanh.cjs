// Chỉ đọc: so trần cũ/mới của TRANSFER_QUOTA_QTY trên toàn bộ LNK/PNK ĐCNB của DEV.
// Không ghi DB, không in thông tin đăng nhập. Chạy: node so-sanh.cjs
const fs = require('fs');
const path = require('path');
const o = require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');
o.fetchAsString = [o.CLOB];

const ROOT = path.dirname(path.dirname(__dirname));
const NUM = `TO_NUMBER(REGEXP_SUBSTR(TO_CHAR(n.VALUE),'^-?[0-9]+([.][0-9]+)?$'),'999999999999999999D999999','NLS_NUMERIC_CHARACTERS=''.,''')`;
const walk = (cond) => `(SELECT c.DOC_NO FROM DOC_HEADER c LEFT JOIN DOC_ATTR d ON d.DOC_HEADER_ID=c.DOC_HEADER_ID AND d.FIELD_KEY='REPLACED_DOC_NO' WHERE c.DOC_TYPE_CODE='QDNH' AND c.STATUS=1 START WITH c.DOC_NO=:DECISION_NO CONNECT BY NOCYCLE ${cond})`;
const CHAIN = walk('TO_CHAR(d.VALUE)=PRIOR c.DOC_NO');
const BACK = walk('c.DOC_NO=PRIOR TO_CHAR(d.VALUE)');
const up = (lv, col) => `SELECT ${col} FROM WAREHOUSE z WHERE z.WH_LEVEL='${lv}' START WITH z.WAREHOUSE_ID=TO_NUMBER(:WAREHOUSE_ID) CONNECT BY NOCYCLE PRIOR z.PARENT_ID=z.WAREHOUSE_ID`;
const SITE = `(${up('SITE', 'TO_CHAR(z.WAREHOUSE_ID)')})`;
const CC = `(SELECT TO_CHAR(s.WAREHOUSE_ID) FROM WAREHOUSE s START WITH s.WAREHOUSE_ID IN (${up('BRANCH', 'z.WAREHOUSE_ID')}) CONNECT BY NOCYCLE PRIOR s.WAREHOUSE_ID=s.PARENT_ID)`;
const cell = (a, f, left) => `${left ? 'LEFT ' : ''}JOIN DOC_GRID_ATTR ${a} ON ${a}.DOC_HEADER_ID=g.DOC_HEADER_ID AND ${a}.GRID_KEY=g.GRID_KEY AND ${a}.ROW_NO=g.ROW_NO AND ${a}.FIELD_KEY='${f}'`;
const NEW = `SELECT MAX(q.V) KEEP (DENSE_RANK FIRST ORDER BY q.P) VALUE FROM (SELECT p.P P,CASE WHEN p.P<=2 THEN NVL(SUM(p.N),0) ELSE SUM(p.N) END V FROM (`
  + `SELECT CASE WHEN g.GRID_KEY='WH_ASSIGN' THEN CASE WHEN h.DOC_NO IN ${CHAIN} THEN 1 ELSE 2 END WHEN h.DOC_NO IN ${CHAIN} THEN 3 ELSE 4 END P,`
  + `CASE WHEN TO_CHAR(g.VALUE)=:GOODS_ID AND TO_CHAR(w.VALUE) IN ${SITE} THEN ${NUM} END N`
  + ` FROM DOC_HEADER h LEFT JOIN DOC_ATTR b ON b.DOC_HEADER_ID=h.DOC_HEADER_ID AND b.FIELD_KEY='DECISION_NO'`
  + ` JOIN DOC_GRID_ATTR g ON g.DOC_HEADER_ID=h.DOC_HEADER_ID AND g.GRID_KEY IN ('INTERNAL_TRANSFER','WH_ASSIGN') AND g.FIELD_KEY='GOODS_ID'`
  + ` ${cell('w', 'WAREHOUSE_ID')} ${cell('n', 'DOC_QTY', true)} ${cell('r', 'TRANSFER_DIRECTION', true)}`
  + ` WHERE :METHOD LIKE 'NHAP_DC%' AND :GOODS_ID IS NOT NULL AND h.DOC_TYPE_CODE='QDNH' AND h.STATUS=1 AND h.DIRECTION='IMPORT' AND h.APPROVAL_STATUS='DaDuyet'`
  + ` AND (h.DOC_NO IN ${CHAIN} OR TO_CHAR(b.VALUE) IN ${CHAIN} OR g.GRID_KEY='WH_ASSIGN' AND (TO_CHAR(b.VALUE) IN ${BACK} OR h.BRANCH_KEY IN (SELECT k.BRANCH_KEY FROM DOC_HEADER k WHERE k.DOC_TYPE_CODE='QDNH' AND k.STATUS=1 AND k.DOC_NO IN ${CHAIN})))`
  + ` AND NVL(TO_CHAR(r.VALUE),'DEN')<>'DI' AND TO_CHAR(w.VALUE) IN ${CC}`
  + ` AND NOT EXISTS (SELECT 1 FROM DOC_HEADER x JOIN DOC_ATTR y ON y.DOC_HEADER_ID=x.DOC_HEADER_ID AND y.FIELD_KEY='REPLACED_DOC_NO' WHERE TO_CHAR(y.VALUE)=h.DOC_NO AND x.STATUS=1 AND x.APPROVAL_STATUS='DaDuyet')) p GROUP BY p.P) q`;
fs.writeFileSync(path.join(__dirname, 'new.sql'), NEW);

const EXTRA = [
  ['385/QĐ-DTNN', '90056', '1515'], ['390/QĐ-CDTNN', '90056', '1528'], ['35/QĐ-DTNN', '9', '1506'],
  ['1524/QĐ-CC-HN', '9', '1503'], ['1525/QĐ-CC-HN', '9', '1503'], ['1525/QĐ-CC-HN', '9', '1515'],
  ['38/QĐ-DTNN', '9', '1515'], ['390/QĐ-CDTNN', '9', '1528'], ['QDNH/0167/2026', '9', '16'],
];

(async () => {
  const e = JSON.parse(fs.readFileSync(path.join(ROOT, '.mcp.json'), 'utf8')).mcpServers.oracle.env;
  if (!e.ORACLE_CONNECT.includes('10.15.24.105')) throw new Error('không phải DEV');
  const c = await o.getConnection({ user: e.ORACLE_USER, password: e.ORACLE_PASSWORD, connectString: e.ORACLE_CONNECT });
  try {
    const q = async (s, b = {}) => (await c.execute(s, b, { outFormat: o.OUT_FORMAT_OBJECT })).rows;
    await c.execute('SET TRANSACTION READ ONLY');
    const oldFile = path.join(__dirname, 'old.sql');
    if (!fs.existsSync(oldFile)) {
      const r = await q('SELECT SOURCE_REF S FROM DOC_TYPE_FIELD WHERE DOC_TYPE_FIELD_ID IN (32601,34138)');
      if (r.length !== 2 || r[0].S !== r[1].S) throw new Error('nguồn LNK/PNK khác nhau');
      fs.writeFileSync(oldFile, r[0].S);
    }
    const OLD = fs.readFileSync(oldFile, 'utf8');
    const rows = await q(`SELECT h.DOC_HEADER_ID ID,h.DOC_TYPE_CODE T,h.APPROVAL_STATUS ST,h.METHOD M,h.BRANCH_KEY BK,TO_CHAR(a.VALUE) D,TO_CHAR(s.VALUE) W,TO_CHAR(g.VALUE) G
      FROM DOC_HEADER h JOIN DOC_ATTR a ON a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='DECISION_NO'
      JOIN DOC_ATTR s ON s.DOC_HEADER_ID=h.DOC_HEADER_ID AND s.FIELD_KEY='STOREHOUSE_ID'
      JOIN DOC_GRID_ATTR g ON g.DOC_HEADER_ID=h.DOC_HEADER_ID AND g.GRID_KEY='GOODS' AND g.FIELD_KEY='GOODS_ID'
      WHERE h.DOC_TYPE_CODE IN ('LNK','PNK') AND h.STATUS=1 AND h.METHOD LIKE 'NHAP_DC%' AND a.VALUE IS NOT NULL AND s.VALUE IS NOT NULL AND g.VALUE IS NOT NULL ORDER BY 1 DESC`);
    const both = async (D, W, G, M) => {
      const b = { DECISION_NO: D, WAREHOUSE_ID: W, GOODS_ID: G, METHOD: M };
      return [(await q(OLD, b))[0].VALUE, (await q(NEW, b))[0].VALUE];
    };
    const seen = new Map();
    for (const r of rows) {
      const k = [r.D, r.W, r.G].join('|');
      if (!seen.has(k)) seen.set(k, await both(r.D, r.W, r.G, r.M));
      r.v = seen.get(k);
    }
    const diff = rows.filter((r) => r.v[0] !== r.v[1]);
    console.log('dòng', rows.length, '| bộ tham số', seen.size, '| khác', diff.length, '| độ dài mới', NEW.length);
    for (const r of diff) console.log(r.ID, r.T, r.ST, r.BK, r.D, 'W' + r.W, 'G' + r.G, 'cũ=' + r.v[0], 'mới=' + r.v[1]);
    for (const [D, W, G] of EXTRA) {
      const t = Date.now();
      const v = await both(D, W, G, 'NHAP_DCNB');
      console.log('CA', D, 'W' + W, 'G' + G, 'cũ=' + v[0], 'mới=' + v[1], (Date.now() - t) + 'ms/2 câu');
    }
  } finally { await c.close(); }
})().catch((err) => { console.error(err.message); process.exit(1); });
