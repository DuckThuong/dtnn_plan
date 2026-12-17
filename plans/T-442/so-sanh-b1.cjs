// T-450 / D56 — CHỈ ĐỌC: so SQL cũ/mới của 5 ô DECISION_NO và BBĐC 34462 trên DEV.
// Đoạn cũ/mới lấy từ chính script D56 (hằng c_old_*/c_new_*); nguồn cũ đọc bằng SELECT. Không ghi DB, không in thông tin đăng nhập.
// Chạy: node so-sanh-b1.cjs  → ghi so-sanh-b1.md
const fs = require('fs');
const path = require('path');
const o = require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');
o.fetchAsString = [o.CLOB];

const ROOT = path.dirname(path.dirname(__dirname));
const SQL = fs.readFileSync(path.join(ROOT, 'code/backend/config-engine-service/src/main/resources/db/update-nhap-hang-261217-d56-so-qd-goc-cay.sql'), 'utf8');
const lit = (n) => { const m = SQL.match(new RegExp(n + ' CONSTANT VARCHAR2\\(32767\\) := q\'~([\\s\\S]*?)~\';')); if (!m) throw new Error('thiếu ' + n); return m[1]; };
const KIND = 'QĐ điều chuyển giữa các Chi cục';
const FIELDS = [[32677, 'BKCH', 'kind3'], [27659, 'BBGN', 'kind3'], [5477, 'BBXNKL', 'kind3'], [31594, 'TBNH', 'ds'], [5579, 'BCKQ', 'ds']];
const MUST = ['390/QĐ-CDTNN', '385/QĐ-DTNN', '315/QĐ-DTNN'];
const out = [];
const P = (s = '') => { out.push(s); console.log(s); };

const swap = (src, k) => {
  const a = lit('c_old_' + k), b = lit('c_new_' + k);
  if (src.split(a).length !== 2) throw new Error('đoạn cũ không đúng 1 lần: ' + k);
  return src.replace(a, () => b);
};

(async () => {
  const e = JSON.parse(fs.readFileSync(path.join(ROOT, '.mcp.json'), 'utf8')).mcpServers.oracle.env;
  if (!e.ORACLE_CONNECT.includes('10.15.24.105')) throw new Error('không phải DEV');
  const c = await o.getConnection({ user: e.ORACLE_USER, password: e.ORACLE_PASSWORD, connectString: e.ORACLE_CONNECT });
  try {
    await c.execute('SET TRANSACTION READ ONLY');
    const run = async (s, b = {}) => {
      const bb = {};
      for (const k of Object.keys(b)) if (new RegExp(':' + k + '\\b').test(s)) bb[k] = b[k];
      return (await c.execute(s, bb, { outFormat: o.OUT_FORMAT_OBJECT })).rows;
    };
    P('# So sánh B1 (D56) — DEV, chỉ SELECT');
    P();
    P('## 1. Năm ô DECISION_NO');
    const ms = (await run(`SELECT DISTINCT METHOD FROM DOC_HEADER WHERE DIRECTION='IMPORT'`)).map((r) => r.METHOD);
    const cases = [...ms.map((m) => ['IMPORT', m]), ['EXPORT', null]];
    P('METHOD đã thử: ' + ms.map((m) => m ?? '(rỗng)').join(', ') + ' + DIRECTION=EXPORT (METHOD rỗng)');
    P();
    P('| Ô | ID | DIRECTION | METHOD | dòng cũ | dòng mới | mất dòng | thêm dòng | thêm không đúng kind | kết luận |');
    P('|---|---|---|---|---|---|---|---|---|---|');
    const kindOf = async (no) => (await run(`SELECT k.VALUE V FROM DOC_HEADER h JOIN DOC_ATTR k ON k.DOC_HEADER_ID=h.DOC_HEADER_ID AND k.FIELD_KEY='DECISION_KIND' WHERE h.DOC_TYPE_CODE='QDNH' AND h.DOC_NO=:N`, { N: no })).map((r) => r.V);
    const present = {};
    let bad = 0;
    for (const [id, code, k] of FIELDS) {
      const old = (await run('SELECT SOURCE_REF S FROM DOC_TYPE_FIELD WHERE DOC_TYPE_FIELD_ID=:I', { I: id }))[0].S;
      const nw = swap(old, k);
      for (const [dir, m] of cases) {
        const b = { DIRECTION: dir, METHOD: m, PROCESS_INSTANCE_ID: null };
        const A = await run(old, b), B = await run(nw, b);
        const ja = A.map((r) => JSON.stringify(r)), jb = B.map((r) => JSON.stringify(r));
        const sb = new Set(jb), sa = new Set(ja);
        const lost = ja.filter((x) => !sb.has(x)).length;
        const added = B.filter((r) => !sa.has(JSON.stringify(r)));
        let wrongKind = 0;
        for (const r of added) if (!(await kindOf(r.VALUE)).includes(KIND)) wrongKind++;
        const dc = dir === 'IMPORT' && (m === 'NHAP_DCNB' || m === 'NHAP_DCGCC');
        const same = ja.length === jb.length && ja.every((x, i) => x === jb[i]);
        const ok = dc ? lost === 0 && wrongKind === 0 : same;
        if (!ok) bad++;
        if (dc) for (const r of B) (present[code + '|' + m] ??= new Set()).add(r.VALUE);
        P(`| ${code} | ${id} | ${dir} | ${m ?? '(rỗng)'} | ${A.length} | ${B.length} | ${lost} | ${added.length} | ${wrongKind} | ${ok ? 'ĐẠT' + (dc ? '' : ' (giống hệt)') : 'LỆCH'} |`);
        if (dc && added.length) P(`|  |  |  |  |  |  |  |  | thêm: ${added.slice(0, 12).map((r) => r.VALUE).join('; ')}${added.length > 12 ? '…' : ''} |  |`);
      }
    }
    P();
    P('Ca LỆCH: ' + bad);
    P();
    P('Danh sách ĐCNB phải có ' + MUST.join(', ') + ':');
    for (const key of Object.keys(present)) P(`- ${key}: ` + MUST.map((x) => `${x}=${present[key].has(x) ? 'có' : 'KHÔNG'}`).join(', '));
    P();
    P('Ghi chú: 32677, 27659, 5477 có EXISTS V_NH_LOCATION_SOURCE — QĐ Cục chỉ có dòng Đi (vd 388/QĐ-CDTNN) không hiện là đúng.');

    P();
    P('## 2. BBĐC 34462 (NH_SUM_RECONCILE_LINES_CONTRACT_QTY)');
    const old = (await run('SELECT SOURCE_REF S FROM DOC_TYPE_FIELD WHERE DOC_TYPE_FIELD_ID=34462'))[0].S;
    const nw = swap(old, 'bbdc');
    const docs = await run(`SELECT h.DOC_HEADER_ID ID,h.DOC_NO NO,h.APPROVAL_STATUS ST,h.METHOD M,h.BRANCH_KEY BK,
      (SELECT TO_CHAR(a.VALUE) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='DECISION_NO') D,
      (SELECT TO_CHAR(a.VALUE) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='CONTRACT_NO') CN,
      (SELECT TO_CHAR(a.VALUE) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='CONTRACT_GOODS_ID') CG,
      NVL((SELECT TO_CHAR(a.VALUE) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='WAREHOUSE_ID'),(SELECT TO_CHAR(a.VALUE) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.FIELD_KEY='STOREHOUSE_ID')) W,
      (SELECT TO_CHAR(r.DOC_NO) FROM DOC_HEADER r WHERE r.DOC_HEADER_ID=TO_NUMBER(REGEXP_SUBSTR(h.BRANCH_KEY,'^[0-9]+'))) ROOT
      FROM DOC_HEADER h WHERE h.DOC_TYPE_CODE='BBDC' AND h.STATUS=1 AND h.METHOD LIKE 'NHAP_DC%' ORDER BY h.DOC_HEADER_ID DESC`);
    P(`BBĐC ĐCNB trên DEV: ${docs.length}`);
    P();
    P('| id | số BB | TT | số QĐ lưu | số QĐ gốc cây | kho | cũ | mới (QĐ lưu) | mới (QĐ gốc) | ghi chú |');
    P('|---|---|---|---|---|---|---|---|---|---|');
    const cache = new Map();
    const val = async (sql, b) => { const key = sql.length + JSON.stringify(b); if (!cache.has(key)) cache.set(key, (await run(sql, b))[0]?.VALUE ?? null); return cache.get(key); };
    const cnt = { 'cũ=mới=gốc (không rỗng)': 0, 'cũ rỗng, mới = 0 (QĐ giao NV có nhưng không có dòng hàng×kho)': 0, 'cả 3 rỗng': 0, 'khác (liệt kê)': 0, lỗi: 0 };
    let skip = 0;
    for (const d of docs) {
      if (!d.W || !d.D) { skip++; continue; }
      const mk = (no) => ({ METHOD: d.M, DECISION_NO: no, WAREHOUSE_ID: d.W, CONTRACT_NO: d.CN, CONTRACT_GOODS_ID: d.CG });
      let a, b, r;
      try { a = await val(old, mk(d.D)); b = await val(nw, mk(d.D)); r = d.ROOT ? await val(nw, mk(d.ROOT)) : b; } catch (err) { cnt.lỗi++; P(`| ${d.ID} | ${d.NO} | ${d.ST} | ${d.D} | ${d.ROOT ?? ''} | ${d.W} | | | | LỖI: ${err.message.split('\n')[0]} |`); continue; }
      const s = (x) => (x == null ? null : Number(x));
      if (s(a) === null && s(b) === null && s(r) === null) cnt['cả 3 rỗng']++;
      else if (s(a) !== null && s(a) === s(b) && s(b) === s(r)) cnt['cũ=mới=gốc (không rỗng)']++;
      else if (s(a) === null && s(b) === 0 && s(r) === 0) cnt['cũ rỗng, mới = 0 (QĐ giao NV có nhưng không có dòng hàng×kho)']++;
      else { cnt['khác (liệt kê)']++; P(`| ${d.ID} | ${d.NO} | ${d.ST} | ${d.D} | ${d.ROOT ?? ''} | ${d.W} | ${a} | ${b} | ${r} | CẦN GIẢI THÍCH |`); }
    }
    P();
    P(`Đã so ${docs.length - skip} BBĐC (bỏ ${skip} vì thiếu kho hoặc số QĐ). Phân loại: ` + JSON.stringify(cnt));  } finally { await c.close(); }
  fs.writeFileSync(path.join(__dirname, 'so-sanh-b1.md'), out.join('\n') + '\n', 'utf8');
})().catch((err) => { console.error(err.message); process.exit(1); });

