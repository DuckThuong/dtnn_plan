#!/usr/bin/env node
/*
 * T-417 — Sinh don.sql + don-ROLLBACK.sql dọn 3 chứng từ thử T-404 (TBNH 38230, BBKK 38231, BBKK 38232) trên DEV.
 *   node plans/T-404-don/_gen-don.js
 * CHỈ SELECT trên DB (hàm q() chặn mọi câu không phải SELECT). Kết nối lấy từ .mcp.json mục "oracle" (không in mật khẩu).
 * Mẫu: Brain ma-nguon/gotcha/don-du-lieu-e2e-dev.md + plans/verify-261214/_scripts/gen-don-e2e-lo1.js (T-338).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = __dirname;
const oracledb = require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');
oracledb.fetchAsString = [oracledb.NUMBER, oracledb.CLOB];

const MARK = 'T-417-don-T404';
// (id, loại, số, người tạo) — chốt từ SELECT 17/12/2026
const HDR = [
  { id: 38230, type: 'TBNH', no: 'DT-708bb380a9344047990bf2b21296b281' },
  { id: 38231, type: 'BBKK', no: 'BBKK/0620/2026/CC-HN' },
  { id: 38232, type: 'BBKK', no: 'BBKK/0621/2026/CC-HN' },
];
const IDS = HDR.map((h) => h.id);
const IN = IDS.join(', ');
const BK_IN = IDS.map((i) => `'DOC_HEADER:${i}'`).join(', ');
const LIST_PI = `SELECT PROCESS_INSTANCE_ID FROM DOC_HEADER WHERE DOC_HEADER_ID IN (${IN}) AND PROCESS_INSTANCE_ID IS NOT NULL`;

// Bảng XOÁ (con trước, cha sau). pk = khoá chính, dùng để khoá cứng đúng từng dòng đã SELECT.
const DEL = [
  { t: 'DOC_ATTR', pk: 'DOC_ATTR_ID', where: `DOC_HEADER_ID IN (${IN})` },
  { t: 'DOC_GRID_ATTR', pk: 'DOC_GRID_ATTR_ID', where: `DOC_HEADER_ID IN (${IN})` },
  { t: 'DOC_CROSS_REF', pk: 'CROSS_REF_ID', where: `(DOC_HEADER_ID IN (${IN}) OR LINK_DOC_HEADER_ID IN (${IN}))` },
  { t: 'DOC_HEADER_WAREHOUSE', pk: 'DOC_HEADER_WAREHOUSE_ID', where: `DOC_HEADER_ID IN (${IN})` },
  { t: 'DOC_SIGNATURE', pk: 'SIGNATURE_ID', where: `OWNER_TABLE = 'DOC_HEADER' AND OWNER_ID IN (${IN})` },
  { t: 'WF_APPROVER_ASSIGNMENT', pk: 'WF_APPROVER_ASSIGNMENT_ID', where: `BUSINESS_KEY IN (${BK_IN})` },
  { t: 'DOCUMENT_LINK', pk: 'LINK_ID', where: `OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (${IN})` },
  { t: 'DOC_HEADER', pk: 'DOC_HEADER_ID', where: `DOC_HEADER_ID IN (${IN})` },
];
// Bảng không xử lý — phải = 0 lúc chạy, > 0 thì RAISE (không để sót rác / không đụng thứ ngoài phạm vi).
const MUST_ZERO = [
  ['DOC_CONTENT', `DOC_HEADER_ID IN (${IN})`],
  ['DOC_REGISTER', `SOURCE_DOC_HEADER_ID IN (${IN})`],
  ['STOCK_CARD', `VOUCHER_ID IN (${IN})`],
  ['STOCK_MOVEMENT', `VOUCHER_ID IN (${IN})`],
  ['DOC_HEADER (nhanh con BRANCH_KEY)', `BRANCH_KEY LIKE '38230:%' OR BRANCH_KEY LIKE '38231:%' OR BRANCH_KEY LIKE '38232:%'`, 'DOC_HEADER'],
  ['ACT_HI_PROCINST (BUSINESS_KEY_ rieng)', `BUSINESS_KEY_ IN (${BK_IN})`, 'ACT_HI_PROCINST'],
  ['ACT_RU_EXECUTION (BUSINESS_KEY_ rieng)', `BUSINESS_KEY_ IN (${BK_IN})`, 'ACT_RU_EXECUTION'],
];

function creds() {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, '.mcp.json'), 'utf8'));
  const env = (j.mcpServers && j.mcpServers.oracle && j.mcpServers.oracle.env) || {};
  const c = { user: env.ORACLE_USER, password: env.ORACLE_PASSWORD, connectString: env.ORACLE_CONNECT };
  if (!c.user || !c.password || !c.connectString) throw new Error('thieu cau hinh oracle trong .mcp.json');
  if (!String(c.connectString).includes('10.15.24.105') || String(c.user).toUpperCase() !== 'DTNN_BUSINESS') throw new Error('khong phai DEV DTNN_BUSINESS');
  return c;
}
let conn;
async function q(sql, binds) {
  if (!/^\s*SELECT\b/i.test(sql)) throw new Error('chi cho SELECT: ' + sql.slice(0, 60));
  const r = await conn.execute(sql, binds || [], { outFormat: oracledb.OUT_FORMAT_OBJECT, maxRows: 100000 });
  return r.rows;
}

// ---- giá trị -> literal SQL (theo gen-don-e2e-lo1.js) ----
const CTRL = { '\r': 13, '\n': 10, '\t': 9 };
function strLit(v, nat, forceLob) {
  const pre = nat ? 'N' : '';
  const toLob = nat ? 'TO_NCLOB' : 'TO_CLOB';
  const esc = (s) => `${pre}'${s.replace(/'/g, "''")}'`;
  const long = forceLob || v.length > 900;
  const parts = [];
  for (const tok of v.split(/([\r\n\t])/)) {
    if (tok === '') continue;
    if (CTRL[tok] !== undefined) { parts.push(long ? `${toLob}(CHR(${CTRL[tok]}))` : `CHR(${CTRL[tok]})`); continue; }
    for (let i = 0; i < tok.length; i += 800) {
      const piece = tok.slice(i, i + 800);
      parts.push(long ? `${toLob}(${esc(piece)})` : esc(piece));
    }
  }
  return parts.length ? parts.join('||') : 'NULL';
}
function litOf(c, v) {
  if (v === null || v === undefined) return 'NULL';
  const t = c.type;
  if (t === 'NUMBER') { const s = String(v); if (!/^-?(\d+\.?\d*|\.\d+)(E[+-]?\d+)?$/i.test(s)) throw new Error('so la ' + s); return s.startsWith('.') ? '0' + s : s.startsWith('-.') ? '-0' + s.slice(1) : s; }
  if (t === 'DATE') return `TO_DATE('${v}', 'YYYY-MM-DD HH24:MI:SS')`;
  if (t.startsWith('TIMESTAMP')) return `TO_TIMESTAMP('${v}', 'YYYY-MM-DD HH24:MI:SS.FF6')`;
  if (t === 'VARCHAR2' || t === 'CHAR') return strLit(String(v), false, false);
  if (t === 'NVARCHAR2' || t === 'NCHAR') return strLit(String(v), true, false);
  if (t === 'CLOB') return strLit(String(v), false, true);
  if (t === 'NCLOB') return strLit(String(v), true, true);
  throw new Error('kieu cot chua ho tro: ' + t + ' (' + c.name + ')');
}
async function columns(table) {
  const rows = await q(`SELECT column_name, data_type FROM user_tab_cols WHERE table_name = :t AND virtual_column = 'NO' AND hidden_column = 'NO' ORDER BY column_id`, [table]);
  return rows.map((r) => ({ name: r.COLUMN_NAME, type: r.DATA_TYPE }));
}
function selExpr(c) {
  if (c.type === 'DATE') return `TO_CHAR("${c.name}", 'YYYY-MM-DD HH24:MI:SS') AS "${c.name}"`;
  if (c.type.startsWith('TIMESTAMP')) return `TO_CHAR("${c.name}", 'YYYY-MM-DD HH24:MI:SS.FF6') AS "${c.name}"`;
  return `"${c.name}"`;
}
const pkList = (ids) => (ids.length ? ids.join(', ') : 'NULL');

async function main() {
  conn = await oracledb.getConnection(creds());
  try {
    // ---- Kiểm trước khi sinh: điều kiện phải đúng, không thì dừng (không sinh tệp) ----
    const hdr = await q(`SELECT DOC_HEADER_ID, DOC_TYPE_CODE, DOC_NO, CREATED_BY, PROCESS_INSTANCE_ID FROM DOC_HEADER WHERE DOC_HEADER_ID IN (${IN}) ORDER BY DOC_HEADER_ID`);
    if (hdr.length !== 3) throw new Error('thieu DOC_HEADER: ' + hdr.length + '/3');
    HDR.forEach((h, k) => { const r = hdr[k]; if (Number(r.DOC_HEADER_ID) !== h.id || r.DOC_TYPE_CODE !== h.type || r.DOC_NO !== h.no || r.CREATED_BY !== 'admin_dtnn') throw new Error('DOC_HEADER lech: ' + JSON.stringify(r)); });
    const sharedPi = await q(`SELECT DISTINCT d.PROCESS_INSTANCE_ID PI, d.DOC_HEADER_ID OUTSIDE_ID FROM DOC_HEADER d WHERE d.PROCESS_INSTANCE_ID IN (${LIST_PI}) AND d.DOC_HEADER_ID NOT IN (${IN}) ORDER BY 1, 2`);
    const privatePi = await q(`SELECT DISTINCT PROCESS_INSTANCE_ID PI FROM DOC_HEADER x WHERE x.DOC_HEADER_ID IN (${IN}) AND x.PROCESS_INSTANCE_ID IS NOT NULL AND NOT EXISTS (SELECT 1 FROM DOC_HEADER o WHERE o.PROCESS_INSTANCE_ID = x.PROCESS_INSTANCE_ID AND o.DOC_HEADER_ID NOT IN (${IN}))`);
    if (privatePi.length) throw new Error('Co PI rieng cua danh sach (can xoa ACT_*) — script nay chua soan phan ACT_*: ' + JSON.stringify(privatePi));
    const listPis = [...new Set(hdr.map((r) => r.PROCESS_INSTANCE_ID).filter(Boolean))];

    // ---- Lấy dữ liệu từng bảng sẽ xoá ----
    const data = [];
    for (const d of DEL) {
      const cols = await columns(d.t);
      const rows = await q(`SELECT ${cols.map(selExpr).join(', ')} FROM ${d.t} WHERE ${d.where} ORDER BY "${d.pk}"`);
      data.push({ ...d, cols, rows, ids: rows.map((r) => r[d.pk]) });
    }
    const zero = [];
    for (const [label, where, tbl] of MUST_ZERO) {
      const n = Number((await q(`SELECT COUNT(*) N FROM ${tbl || label} WHERE ${where}`))[0].N);
      if (n !== 0) throw new Error(`Bang khong xu ly ${label} co ${n} dong — dung`);
      zero.push([label, where, tbl || label]);
    }
    const xrefIn = Number((await q(`SELECT COUNT(*) N FROM DOC_CROSS_REF WHERE LINK_DOC_HEADER_ID IN (${IN}) AND DOC_HEADER_ID NOT IN (${IN})`))[0].N);
    if (xrefIn !== 0) throw new Error('Co chung tu ngoai danh sach tro DOC_CROSS_REF toi: ' + xrefIn);
    const docLinkIds = data.find((d) => d.t === 'DOCUMENT_LINK').rows.map((r) => r.DOCUMENT_ID);
    if (docLinkIds.length) throw new Error('Co DOCUMENT gan voi danh sach — script nay chua soan DOCUMENT/DOCUMENT_FILE: ' + docLinkIds.join(','));

    const nowStr = (await q(`SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') S FROM DUAL`))[0].S;
    const total = data.reduce((s, d) => s + d.rows.length, 0);
    const summary = data.map((d) => `--   ${d.t.padEnd(24)} ${String(d.rows.length).padStart(4)}`).join('\n');

    // ================= don.sql =================
    const L = [];
    L.push(`-- T-417 — DỌN CỨNG 3 chứng từ thử T-404 trên DEV (DTNN_BUSINESS): TBNH 38230, BBKK 38231, BBKK 38232.`);
    L.push(`-- Sinh bởi plans/T-404-don/_gen-don.js lúc ${nowStr} (giờ DB) từ SELECT thật. CHỈ SOẠN + CHẠY THỬ; LEAD chạy --execute.`);
    L.push(`-- Mẫu: Brain ma-nguon/gotcha/don-du-lieu-e2e-dev.md. Cả tệp 1 giao dịch: guard / khối nào lệch -> RAISE -> runner ROLLBACK toàn bộ.`);
    L.push(`-- Hoàn nguyên: don-ROLLBACK.sql (INSERT…VALUES sinh sẵn). Báo cáo: ket-qua.md.`);
    L.push(`-- Số dòng xoá dự kiến (SELECT trước), tổng ${total}:`);
    L.push(summary);
    L.push(`-- ACT_* KHÔNG xoá: PI ${listPis.join(', ') || '(không có)'} của 38231/38232 DÙNG CHUNG với chứng từ ngoài danh sách`);
    L.push(`--   (${sharedPi.map((r) => 'DOC_HEADER ' + r.OUTSIDE_ID).join(', ') || '-'}; ACT_HI_PROCINST.BUSINESS_KEY_ = 'DOC_HEADER:21922'). 38230 không có PI.`);
    L.push(`-- DOCUMENT / DOCUMENT_FILE: 0 dòng (không có DOCUMENT_LINK OBJECT_TYPE='DOC_HEADER' trỏ tới 3 id) — guard kiểm = 0.`);
    L.push('');
    L.push(`-- 0. GUARD — sai bất kỳ điều kiện nào thì RAISE, chưa xoá gì`);
    L.push(`DECLARE n NUMBER;`);
    L.push(`BEGIN`);
    L.push(`  SELECT COUNT(*) INTO n FROM DOC_HEADER WHERE CREATED_BY = 'admin_dtnn' AND (DOC_HEADER_ID, DOC_TYPE_CODE, DOC_NO) IN (`);
    L.push(HDR.map((h) => `      (${h.id}, '${h.type}', '${h.no}')`).join(',\n') + ');');
    L.push(`  IF n <> 3 THEN RAISE_APPLICATION_ERROR(-20001, 'G1 DOC_HEADER: ' || n || ' / 3 (id, loai, so, nguoi tao)'); END IF;`);
    L.push(`  -- G2 (AC-2) PI: moi PI cua danh sach phai DUNG CHUNG voi chung tu ngoai danh sach (=> khong xoa ACT_*). Co PI rieng => script chua soan ACT_* => RAISE.`);
    L.push(`  SELECT COUNT(*) INTO n FROM DOC_HEADER x WHERE x.DOC_HEADER_ID IN (${IN}) AND x.PROCESS_INSTANCE_ID IS NOT NULL`);
    L.push(`     AND NOT EXISTS (SELECT 1 FROM DOC_HEADER o WHERE o.PROCESS_INSTANCE_ID = x.PROCESS_INSTANCE_ID AND o.DOC_HEADER_ID NOT IN (${IN}));`);
    L.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20002, 'G2 PI: ' || n || ' chung tu co PI rieng — can soan them ACT_*, khong xoa'); END IF;`);
    L.push(`  SELECT COUNT(DISTINCT PROCESS_INSTANCE_ID) INTO n FROM DOC_HEADER WHERE DOC_HEADER_ID IN (${IN}) AND PROCESS_INSTANCE_ID IS NOT NULL;`);
    L.push(`  IF n <> ${listPis.length} THEN RAISE_APPLICATION_ERROR(-20003, 'G2 PI: ' || n || ' PI / ${listPis.length} (du lieu da doi)'); END IF;`);
    L.push(`  -- G3 (AC-2) DOC_CROSS_REF: khong ai ngoai danh sach tro toi 3 id`);
    L.push(`  SELECT COUNT(*) INTO n FROM DOC_CROSS_REF WHERE LINK_DOC_HEADER_ID IN (${IN}) AND DOC_HEADER_ID NOT IN (${IN});`);
    L.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20004, 'G3 DOC_CROSS_REF: ' || n || ' lien ket tu chung tu ngoai danh sach tro toi'); END IF;`);
    L.push(`  -- G4 bang khong xu ly = 0`);
    zero.forEach(([label, where, tbl], k) => {
      L.push(`  SELECT COUNT(*) INTO n FROM ${tbl} WHERE ${where};`);
      L.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-${20010 + k}, 'G4 ${label}: ' || n || ' / 0'); END IF;`);
    });
    L.push(`  -- G5 so dong tung bang = so da SELECT luc sinh (du lieu doi => RAISE)`);
    data.forEach((d, k) => {
      L.push(`  SELECT COUNT(*) INTO n FROM ${d.t} WHERE ${d.where};`);
      L.push(`  IF n <> ${d.rows.length} THEN RAISE_APPLICATION_ERROR(-${20030 + k}, 'G5 ${d.t}: ' || n || ' / ${d.rows.length}'); END IF;`);
    });
    L.push(`  DBMS_OUTPUT.PUT_LINE('Guard dat: ${data.map((d) => d.t + ' ' + d.rows.length).join(', ')}');`);
    L.push(`END;`);
    L.push(`/`);
    L.push('');
    let blk = 0;
    for (const d of data) {
      if (!d.rows.length) continue;
      blk++;
      L.push(`-- ${blk}. ${d.t}: xoá ${d.rows.length} dòng (khoá đúng ${d.pk} đã SELECT + điều kiện theo 3 id)`);
      L.push(`DECLARE n NUMBER;`);
      L.push(`BEGIN`);
      L.push(`  DELETE FROM ${d.t} WHERE ${d.where}`);
      L.push(`     AND ${d.pk} IN (${pkList(d.ids)});`);
      L.push(`  n := SQL%ROWCOUNT;`);
      L.push(`  DBMS_OUTPUT.PUT_LINE('${blk} ${d.t}: da xoa ' || n || ' / ky vong ${d.rows.length}');`);
      L.push(`  IF n <> ${d.rows.length} THEN RAISE_APPLICATION_ERROR(-${20100 + blk}, 'Khoi ${blk} ${d.t}: ' || n || ' / ${d.rows.length}'); END IF;`);
      L.push(`END;`);
      L.push(`/`);
      L.push('');
    }
    L.push(`-- Kiểm sau (đọc). Kỳ vọng mọi cột = 0`);
    L.push(`SELECT ${data.map((d) => `(SELECT COUNT(*) FROM ${d.t} WHERE ${d.where}) AS "${d.t}"`).join(',\n       ')} FROM DUAL;`);
    L.push(`COMMIT;`);
    L.push('');
    const don = L.join('\n');

    // ================= don-ROLLBACK.sql =================
    const R = [];
    const rb = [...data].reverse().filter((d) => d.rows.length); // cha trước, con sau
    R.push(`-- T-417 — ROLLBACK của don.sql (dọn 3 chứng từ thử T-404: 38230, 38231, 38232). Giá trị = dữ liệu thật trên DEV lúc ${nowStr} (giờ DB), sinh bởi _gen-don.js.`);
    R.push(`-- CHỈ SOẠN + CHẠY THỬ. Chạy SAU khi don.sql đã COMMIT. Cả tệp 1 giao dịch; guard đầu chống chạy 2 lần; mỗi khối kiểm số dòng, lệch -> RAISE -> ROLLBACK toàn bộ.`);
    R.push(`-- Số dòng khôi phục (= số dòng don.sql xoá), tổng ${total}:`);
    R.push(summary);
    R.push('');
    R.push(`-- 0. GUARD: chưa dòng nào trong số sẽ khôi phục đang tồn tại`);
    R.push(`DECLARE n NUMBER;`);
    R.push(`BEGIN`);
    rb.forEach((d, k) => {
      R.push(`  SELECT COUNT(*) INTO n FROM ${d.t} WHERE ${d.pk} IN (${pkList(d.ids)});`);
      R.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-${20201 + k}, 'Guard ${d.t}: ' || n || ' dong da ton tai (da khoi phuc / chua xoa?)'); END IF;`);
    });
    R.push(`  DBMS_OUTPUT.PUT_LINE('Guard ROLLBACK dat');`);
    R.push(`END;`);
    R.push(`/`);
    R.push('');
    rb.forEach((d, k) => {
      const colList = d.cols.map((c) => `"${c.name}"`).join(', ');
      R.push(`-- R${k + 1}. ${d.t}: khôi phục ${d.rows.length} dòng`);
      R.push(`DECLARE n NUMBER := 0;`);
      R.push(`BEGIN`);
      for (const row of d.rows) {
        R.push(`  INSERT INTO ${d.t} (${colList}) VALUES (${d.cols.map((c) => litOf(c, row[c.name])).join(', ')});`);
        R.push(`  n := n + SQL%ROWCOUNT;`);
      }
      R.push(`  DBMS_OUTPUT.PUT_LINE('R${k + 1} ${d.t}: da them ' || n || ' / ky vong ${d.rows.length}');`);
      R.push(`  IF n <> ${d.rows.length} THEN RAISE_APPLICATION_ERROR(-${20300 + k + 1}, 'Khoi R${k + 1} ${d.t}: ' || n || ' / ${d.rows.length}'); END IF;`);
      R.push(`END;`);
      R.push(`/`);
      R.push('');
    });
    R.push(`-- Kiểm sau (đọc). Kỳ vọng: ${rb.map((d) => d.t + '=' + d.rows.length).join(', ')}`);
    R.push(`SELECT ${rb.map((d) => `(SELECT COUNT(*) FROM ${d.t} WHERE ${d.pk} IN (${pkList(d.ids)})) AS "${d.t}"`).join(',\n       ')} FROM DUAL;`);
    R.push(`COMMIT;`);
    R.push('');
    const rbk = R.join('\n');

    fs.writeFileSync(path.join(OUT, 'don.sql'), don, 'utf8');
    fs.writeFileSync(path.join(OUT, 'don-ROLLBACK.sql'), rbk, 'utf8');
    const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 12);
    console.log(JSON.stringify({
      generatedAt: nowStr, total,
      counts: Object.fromEntries(data.map((d) => [d.t, d.rows.length])),
      ids: Object.fromEntries(data.map((d) => [d.t, d.ids])),
      listPis, sharedPi, zero: zero.map((z) => z[0]),
      sha12: { 'don.sql': sha(don), 'don-ROLLBACK.sql': sha(rbk) },
    }, null, 1));
  } finally {
    await conn.close();
  }
}
main().catch((e) => { console.error('LOI: ' + e.message); process.exit(1); });
