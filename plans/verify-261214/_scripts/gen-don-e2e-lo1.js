#!/usr/bin/env node
/*
 * T-338 (T-336 AC-1/AC-3) - Sinh script don du lieu E2E LO 1 (plans/verify-261214/tao-moi.tsv) tren DEV.
 *   node gen-don-e2e-lo1.js            sinh 3 tep SQL + so-dong.md, chi SELECT tren DB (KHONG ghi DB)
 * Dau ra (plans/verify-261214/sql/):
 *   lo1-don.sql            DELETE cung tung bang con -> DOC_HEADER, co kiem so dong + RAISE
 *   lo1-ROLLBACK.sql   INSERT ... VALUES sinh san tu DB truoc khi xoa, co kiem so dong + RAISE
 *   lo1-select-ton.sql     SELECT xac nhan con ton (AC-1)
 * Ket noi lay tu .mcp.json muc "oracle" (khong in mat khau); moi cau gui DB deu phai la SELECT.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const OUT = path.resolve(__dirname, '..', 'sql');
const oracledb = require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');
oracledb.fetchAsString = [oracledb.NUMBER, oracledb.CLOB];

// ---------------- Danh sach muc tieu (tu tao-moi.tsv lo 1; xem don-e2e-lo1-doi-chieu.md) ----------------
const HDR = [37988, 38008, 38009, 38013, 38016, 38018, 38021, 38022, 38024,
  38105, 38110, 38111, 38112, 38120, 38121, 38134, 38145, 38146];
// PROCESS_INSTANCE_ID RIENG cua cac chung tu tren (da kiem: khong chung tu ngoai danh sach nao dung chung).
// KHONG dua vao: 8cee5b00... (38111, BUSINESS_KEY DOC_HEADER:30501) va ca3b7094... (38112/38120/38121, BUSINESS_KEY DOC_HEADER:18689) - cua chung tu khac.
const PIS = [
  '0b623961-f78a-11f1-9c31-0242ac140006', // 38021
  '0e37c6eb-f859-11f1-b16d-0242ac140006', // 38146 (dang chay)
  '3a259ee8-f77e-11f1-9c31-0242ac140006', // 38009
  '8a683a43-f829-11f1-86a3-84470964e739', // 38105 + 38110
  'bf14aea7-f858-11f1-b16d-0242ac140006', // 38145 (dang chay)
  'dcb96933-f77c-11f1-9c31-0242ac140006', // 38008
];
const SIG_CANCEL_DELEGATE = [26519, 26520]; // OWNER_TABLE=CANCEL_DELEGATE (T-308 D2)

const inList = (a) => a.join(', ');
const inStr = (a) => a.map((x) => `'${x}'`).join(', ');
const PI_IN = inStr(PIS);
const HDR_IN = inList(HDR);
const BK_IN = inStr(HDR.map((i) => 'DOC_HEADER:' + i));

// Thu tu XOA (con truoc, cha sau). ROLLBACK chay nguoc lai.
let TABLES = [
  { t: 'DOC_ATTR', where: `DOC_HEADER_ID IN (${HDR_IN})` },
  { t: 'DOC_GRID_ATTR', where: `DOC_HEADER_ID IN (${HDR_IN})` },
  { t: 'DOC_CROSS_REF', where: `DOC_HEADER_ID IN (${HDR_IN}) OR LINK_DOC_HEADER_ID IN (${HDR_IN})` },
  { t: 'DOC_HEADER_WAREHOUSE', where: `DOC_HEADER_ID IN (${HDR_IN})` },
  { t: 'DOC_SIGNATURE', where: `(OWNER_TABLE = 'DOC_HEADER' AND OWNER_ID IN (${HDR_IN})) OR (OWNER_TABLE = 'CANCEL_DELEGATE' AND SIGNATURE_ID IN (${inList(SIG_CANCEL_DELEGATE)}))` },
  { t: 'WF_APPROVER_ASSIGNMENT', where: `BUSINESS_KEY IN (${BK_IN})` },
  { t: 'ACT_RU_VARIABLE', where: `PROC_INST_ID_ IN (${PI_IN})` },
  { t: 'ACT_RU_IDENTITYLINK', where: `PROC_INST_ID_ IN (${PI_IN})` },
  { t: 'ACT_RU_TASK', where: `PROC_INST_ID_ IN (${PI_IN})` },
  { t: 'ACT_RU_ACTINST', where: `PROC_INST_ID_ IN (${PI_IN})` },
  { t: 'ACT_RU_EXECUTION', where: `PROC_INST_ID_ IN (${PI_IN})`, selfRef: ['PARENT_ID_', 'SUPER_EXEC_'] },
  { t: 'ACT_HI_VARINST', where: `PROC_INST_ID_ IN (${PI_IN})` },
  { t: 'ACT_HI_IDENTITYLINK', where: `PROC_INST_ID_ IN (${PI_IN})` },
  { t: 'ACT_HI_TASKINST', where: `PROC_INST_ID_ IN (${PI_IN})` },
  { t: 'ACT_HI_ACTINST', where: `PROC_INST_ID_ IN (${PI_IN})` },
  { t: 'ACT_HI_PROCINST', where: `PROC_INST_ID_ IN (${PI_IN})` },
  { t: 'DOC_HEADER', where: `DOC_HEADER_ID IN (${HDR_IN})` },
];
// Bang KHONG xu ly - phai bang 0 luc chay (neu > 0 thi RAISE, dung de khong de sot rac).
const MUST_ZERO = [
  ['DOC_CONTENT', `DOC_HEADER_ID IN (${HDR_IN})`],
  ['DOC_REGISTER', `SOURCE_DOC_HEADER_ID IN (${HDR_IN})`],
  ['ACT_EVT_LOG', `PROC_INST_ID_ IN (${PI_IN})`],
  ['ACT_HI_COMMENT', `PROC_INST_ID_ IN (${PI_IN})`],
  ['ACT_HI_DETAIL', `PROC_INST_ID_ IN (${PI_IN})`],
  ['ACT_HI_ATTACHMENT', `PROC_INST_ID_ IN (${PI_IN})`],
  ['ACT_HI_TSK_LOG', `PROC_INST_ID_ IN (${PI_IN})`],
  ['ACT_RU_EVENT_SUBSCR', `PROC_INST_ID_ IN (${PI_IN})`],
  ['ACT_RU_JOB', `PROCESS_INSTANCE_ID_ IN (${PI_IN})`],
  ['ACT_RU_TIMER_JOB', `PROCESS_INSTANCE_ID_ IN (${PI_IN})`],
  ['STOCK_CARD', `VOUCHER_ID IN (${HDR_IN})`],
  ['SYNC_CONTRACT', `CREATED_BY LIKE 'e2e-261214%' OR CONTRACT_NO LIKE 'E2E-261214%'`],
];

// ---------------- Ket noi (chi SELECT) ----------------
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

// ---------------- Chuyen gia tri -> literal SQL ----------------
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
  if (!parts.length) return 'NULL';
  return parts.join('||');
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
// dieu kien "cot = literal" chinh xac (NULL-an toan) dung cho doi chieu ROLLBACK voi du lieu goc
function eqOf(c, v, lit) {
  if (v === null || v === undefined) return `"${c.name}" IS NULL`;
  if (c.type === 'CLOB') return `DBMS_LOB.COMPARE("${c.name}", ${lit}) = 0`;
  if (c.type === 'NCLOB') return `DBMS_LOB.COMPARE("${c.name}", ${lit}) = 0`;
  if ((c.type === 'VARCHAR2' || c.type === 'NVARCHAR2') && /TO_N?CLOB/.test(lit)) return `DBMS_LOB.COMPARE(${c.type === 'NVARCHAR2' ? 'TO_NCLOB' : 'TO_CLOB'}("${c.name}"), ${lit}) = 0`;
  return `"${c.name}" = ${lit}`;
}

async function columns(table) {
  const rows = await q(`SELECT column_name, data_type FROM user_tab_cols WHERE table_name = :t AND virtual_column = 'NO' AND hidden_column = 'NO' ORDER BY column_id`, [table]);
  return rows.map((r) => ({ name: r.COLUMN_NAME, type: r.DATA_TYPE }));
}
function selExpr(c) {
  if (c.type === 'DATE') return `TO_CHAR("${c.name}", 'YYYY-MM-DD HH24:MI:SS') AS "${c.name}"`;
  if (c.type.startsWith('TIMESTAMP')) {
    if (/TIME ZONE/.test(c.type)) throw new Error('TIMESTAMP TZ chua ho tro');
    return `TO_CHAR("${c.name}", 'YYYY-MM-DD HH24:MI:SS.FF6') AS "${c.name}"`;
  }
  return `"${c.name}"`;
}
function topo(rows, keyCol, refCols) {
  // cha truoc con (cho INSERT) - ap dung cho ACT_RU_EXECUTION
  const byId = new Map(rows.map((r) => [r[keyCol], r]));
  const out = [], seen = new Set();
  const visit = (r) => {
    if (seen.has(r[keyCol])) return; seen.add(r[keyCol]);
    for (const rc of refCols) { const p = r[rc]; if (p && byId.has(p)) visit(byId.get(p)); }
    out.push(r);
  };
  rows.forEach(visit);
  return out;
}

async function dump(tb) {
  const cols = await columns(tb.t);
  const rows = await q(`SELECT ${cols.map(selExpr).join(', ')} FROM ${tb.t} WHERE ${tb.where} ORDER BY 1`);
  const ordered = tb.selfRef ? topo(rows, cols[0].name, tb.selfRef) : rows;
  return { ...tb, cols, rows: ordered };
}

const crypto = require('crypto');
const sha12 = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 12);

// Dong bi SUA (khong tao moi): dua ve "gia tri truoc" theo tao-moi.tsv. Hien da o gia tri truoc (tsv dong 12) nen UPDATE la no-op co kiem.
const UPDATES = [
  { t: 'DOC_ATTR', key: 'DOC_ATTR_ID', cols: ['VALUE', 'UPDATED_BY', 'UPDATED_AT'], rows: {
    280292: { VALUE: 'Chi cục Dự trữ Hà Nội', UPDATED_BY: null, UPDATED_AT: null },
    280293: { VALUE: 'song-xuan-test-g1-261029', UPDATED_BY: null, UPDATED_AT: null },
    280294: { VALUE: 'Chi cục trưởng', UPDATED_BY: null, UPDATED_AT: null } } },
  { t: 'DOC_HEADER', key: 'DOC_HEADER_ID', cols: ['UPDATED_BY', 'UPDATED_AT'], rows: {
    14093: { UPDATED_BY: 'thuong_test', UPDATED_AT: '2026-11-18 09:00:12' } } },
];

function updateStmt(meta, key, id, vals) {
  const sets = Object.keys(vals).map((cn) => {
    const c = meta.find((x) => x.name === cn);
    return `"${cn}" = ${litOf(c, vals[cn])}`;
  });
  return `UPDATE ${meta.t} SET ${sets.join(', ')} WHERE "${key}" = ${id}`;
}
function updateBlocks(label, items, push) {
  // items: [{t, key, meta, list:[{id, vals}]}]
  let code = 20200;
  for (const it of items) {
    push(`DECLARE n NUMBER := 0;`);
    push(`BEGIN`);
    for (const e of it.list) {
      push(`  ${updateStmt(it.meta, it.key, e.id, e.vals)};`);
      push(`  n := n + SQL%ROWCOUNT;`);
    }
    push(`  DBMS_OUTPUT.PUT_LINE('${label} ${it.t}: sua ' || n || ' / ky vong ${it.list.length}');`);
    push(`  IF n <> ${it.list.length} THEN RAISE_APPLICATION_ERROR(-${code++}, '${label} ${it.t}: sua ' || n || ' dong, ky vong ${it.list.length}'); END IF;`);
    push(`END;`);
    push(`/`);
  }
}

async function main() {
  conn = await oracledb.getConnection(creds());
  const stamp = new Date().toISOString();

  // ---- DOCUMENT / DOCUMENT_LINK / DOCUMENT_FILE cua cac chung tu ----
  const dl = await q(`SELECT DISTINCT DOCUMENT_ID FROM DOCUMENT_LINK WHERE OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (${HDR_IN}) ORDER BY 1`);
  const DOC_IDS = dl.map((r) => r.DOCUMENT_ID);
  const DOC_IN = DOC_IDS.join(', ');
  const dlOther = await q(`SELECT COUNT(*) N FROM DOCUMENT_LINK WHERE DOCUMENT_ID IN (${DOC_IN}) AND NOT (OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (${HDR_IN}))`);
  if (Number(dlOther[0].N) !== 0) throw new Error('DOCUMENT dung chung voi doi tuong khac');
  const GUARD_DOC = `SELECT COUNT(*) INTO n FROM DOCUMENT_LINK WHERE DOCUMENT_ID IN (${DOC_IN}) AND NOT (OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (${HDR_IN}));`;
  const at = TABLES.findIndex((x) => x.t === 'WF_APPROVER_ASSIGNMENT') + 1;
  TABLES.splice(at, 0,
    { t: 'DOCUMENT_FILE', where: `DOCUMENT_ID IN (${DOC_IN})` },
    { t: 'DOCUMENT_LINK', where: `OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (${HDR_IN})` },
    { t: 'DOCUMENT', where: `DOCUMENT_ID IN (${DOC_IN})` });
  MUST_ZERO.push(['STOCK_MOVEMENT', `VOUCHER_ID IN (${HDR_IN})`]);

  const dumps = [];
  for (const tb of TABLES) dumps.push(await dump(tb));
  const cnt = Object.fromEntries(dumps.map((d) => [d.t, d.rows.length]));

  const hdrRows = dumps.find((d) => d.t === 'DOC_HEADER').rows;
  if (hdrRows.length !== HDR.length) throw new Error(`DOC_HEADER tim thay ${hdrRows.length}/${HDR.length}`);
  const triples = hdrRows.map((r) => `(${r.DOC_HEADER_ID}, '${r.DOC_TYPE_CODE}', '${r.CREATED_BY}')`).join(',\n      ');
  if (hdrRows.some((r) => !/^[A-Za-z0-9_.\-]+$/.test(r.DOC_TYPE_CODE) || !/^[A-Za-z0-9_.\-]+$/.test(r.CREATED_BY))) throw new Error('DOC_TYPE_CODE/CREATED_BY co ky tu la - khong dua vao guard duoc');

  const piOther = await q(`SELECT COUNT(*) N FROM DOC_HEADER WHERE PROCESS_INSTANCE_ID IN (${PI_IN}) AND DOC_HEADER_ID NOT IN (${HDR_IN})`);
  if (Number(piOther[0].N) !== 0) throw new Error('co chung tu ngoai danh sach dung chung PI');
  const bk = await q(`SELECT BUSINESS_KEY_ BK FROM ACT_HI_PROCINST WHERE PROC_INST_ID_ IN (${PI_IN})`);
  for (const r of bk) { const id = Number(String(r.BK).replace('DOC_HEADER:', '')); if (!HDR.includes(id)) throw new Error('PI thuoc chung tu ngoai danh sach: ' + r.BK); }

  const tbName = Object.fromEntries(TABLES.map((t) => [t.t, t]));

  // ---- UPDATE: lay gia tri HIEN TAI (cho ROLLBACK) ----
  const updItems = [];
  for (const u of UPDATES) {
    const meta = (await columns(u.t)); meta.t = u.t;
    const ids = Object.keys(u.rows);
    const cur = await q(`SELECT "${u.key}" AS K, ${u.cols.map((cn) => selExpr(meta.find((x) => x.name === cn))).join(', ')} FROM ${u.t} WHERE "${u.key}" IN (${ids.join(', ')}) ORDER BY 1`);
    if (cur.length !== ids.length) throw new Error(`UPDATE ${u.t}: tim thay ${cur.length}/${ids.length}`);
    const list = ids.map((id) => ({ id, vals: u.rows[id] }));
    const curList = cur.map((r) => ({ id: r.K, vals: Object.fromEntries(u.cols.map((cn) => [cn, r[cn]])) }));
    const same = curList.every((c) => JSON.stringify(c.vals) === JSON.stringify(u.rows[c.id]));
    updItems.push({ t: u.t, key: u.key, meta, list, curList, same });
  }
  const nUpd = updItems.reduce((a, u) => a + u.list.length, 0);

  const tableSummary = dumps.map((d) => `--   ${d.t.padEnd(24)} xoa ${String(d.rows.length).padStart(4)}  <->  khoi phuc ${String(d.rows.length).padStart(4)}`)
    .concat(updItems.map((u) => `--   ${u.t.padEnd(24)} sua ${String(u.list.length).padStart(4)}  <->  tra ve hien tai ${String(u.list.length).padStart(4)}   (${u.same ? 'hien da o gia tri truoc: UPDATE la no-op' : 'KHAC gia tri truoc - UPDATE se doi'})`));
  const total = dumps.reduce((a, d) => a + d.rows.length, 0);

  // ============ lo1-don.sql ============
  const H = [];
  H.push(`-- E2E LO 1 (plans/verify-261214/tao-moi.tsv) - T-338 / T-336. Sinh ${stamp} bang _scripts/gen-don-e2e-lo1.js. Schema DTNN_BUSINESS (DEV).`);
  H.push(`-- CHI SOAN + CHAY THU (khong --execute). LEAD chay --execute chi sau khi @thuongtd6 dong y dung ma tep. Khong COMMIT trong tep (runner COMMIT cuoi tep neu khong loi).`);
  H.push(`-- DELETE CUNG ${HDR.length} chung tu E2E + bang con + DOCUMENT/LINK/FILE (${DOC_IDS.length} van ban) + Flowable cua ${PIS.length} process instance rieng + DOC_SIGNATURE ${inList(SIG_CANCEL_DELEGATE)}; UPDATE ${nUpd} dong ve gia tri truoc.`);
  H.push(`-- KHONG dong: DOC_NO_COUNTER (counter khong lui, tranh trung so), AP_DOMAIN/DOC_TYPE_FIELD (cau hinh GIU), WAREHOUSE_PERMISSION (da ve goc / GIU), file PDF tren kho luu tru, thong bao Mongo.`);
  H.push(`-- Sai so dong o BAT KY khoi nao -> RAISE -> runner ROLLBACK toan bo. ROLLBACK: lo1-ROLLBACK.sql`);
  H.push(`-- Bang: ten bang -> so dong xoa/sua <-> so dong khoi phuc (tong xoa = ${total})`);
  tableSummary.forEach((l) => H.push(l));
  H.push('');
  H.push('-- 0. Guard: dung chung tu, khong ai khac dung chung PI / van ban / tro toi, bang chua xu ly phai = 0');
  H.push('DECLARE n NUMBER;');
  H.push('BEGIN');
  H.push(`  SELECT COUNT(*) INTO n FROM DOC_HEADER WHERE (DOC_HEADER_ID, DOC_TYPE_CODE, CREATED_BY) IN (\n      ${triples});`);
  H.push(`  IF n <> ${HDR.length} THEN RAISE_APPLICATION_ERROR(-20001, 'Guard DOC_HEADER: ' || n || ' / ${HDR.length} chung tu con khop (id, loai, nguoi tao)'); END IF;`);
  H.push(`  SELECT COUNT(*) INTO n FROM DOC_HEADER WHERE PROCESS_INSTANCE_ID IN (${PI_IN}) AND DOC_HEADER_ID NOT IN (${HDR_IN});`);
  H.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20002, 'Guard PI: co ' || n || ' chung tu ngoai danh sach dung chung process instance'); END IF;`);
  H.push(`  SELECT COUNT(*) INTO n FROM DOC_CROSS_REF WHERE LINK_DOC_HEADER_ID IN (${HDR_IN}) AND DOC_HEADER_ID NOT IN (${HDR_IN});`);
  H.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20003, 'Guard CROSS_REF: co ' || n || ' chung tu ngoai danh sach tro toi chung tu se xoa'); END IF;`);
  H.push(`  SELECT COUNT(*) INTO n FROM ACT_RU_EXECUTION WHERE SUPER_EXEC_ IN (SELECT ID_ FROM ACT_RU_EXECUTION WHERE PROC_INST_ID_ IN (${PI_IN})) AND PROC_INST_ID_ NOT IN (${PI_IN});`);
  H.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20004, 'Guard EXECUTION: co ' || n || ' sub-process cua process se xoa'); END IF;`);
  H.push(`  ${GUARD_DOC}`);
  H.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20005, 'Guard DOCUMENT: ' || n || ' lien ket cua van ban thuoc doi tuong khac'); END IF;`);
  let code = 20010;
  for (const [t, w] of MUST_ZERO) {
    H.push(`  SELECT COUNT(*) INTO n FROM ${t} WHERE ${w};`);
    H.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-${code++}, 'Guard ${t}: con ' || n || ' dong chua duoc script xu ly (ky vong 0)'); END IF;`);
  }
  H.push(`  DBMS_OUTPUT.PUT_LINE('Guard dat: ${HDR.length} chung tu, PI rieng, van ban rieng, bang chua xu ly = 0');`);
  H.push('END;');
  H.push('/');
  H.push('');
  H.push('-- 1. Dong bi SUA: dua ve gia tri truoc (tao-moi.tsv dong 2-5, 12)');
  updateBlocks('UPDATE', updItems, (l) => H.push(l));
  H.push('');
  H.push('-- 2. Dong TAO MOI: xoa theo thu tu con -> cha, moi bang kiem dung so dong');
  code = 20100;
  for (const d of dumps) {
    const tb = tbName[d.t];
    H.push(`DECLARE n NUMBER;`);
    H.push(`BEGIN`);
    H.push(`  DELETE FROM ${d.t} WHERE ${tb.where};`);
    H.push(`  n := SQL%ROWCOUNT;`);
    H.push(`  DBMS_OUTPUT.PUT_LINE('${d.t}: da xoa ' || n || ' / ky vong ${d.rows.length}');`);
    H.push(`  IF n <> ${d.rows.length} THEN RAISE_APPLICATION_ERROR(-${code++}, '${d.t}: xoa ' || n || ' dong, ky vong ${d.rows.length}'); END IF;`);
    H.push(`END;`);
    H.push(`/`);
  }
  H.push('');
  H.push('-- 3. Kiem sau: con 0 chung tu / 0 dong con');
  H.push(`SELECT (SELECT COUNT(*) FROM DOC_HEADER WHERE DOC_HEADER_ID IN (${HDR_IN})) AS HEADER_CON_LAI,`);
  H.push(`       (SELECT COUNT(*) FROM DOC_ATTR WHERE DOC_HEADER_ID IN (${HDR_IN})) AS ATTR_CON_LAI,`);
  H.push(`       (SELECT COUNT(*) FROM DOCUMENT WHERE DOCUMENT_ID IN (${DOC_IN})) AS DOCUMENT_CON_LAI,`);
  H.push(`       (SELECT COUNT(*) FROM ACT_HI_PROCINST WHERE PROC_INST_ID_ IN (${PI_IN})) AS PROCINST_CON_LAI,`);
  H.push(`       (SELECT COUNT(*) FROM DOC_SIGNATURE WHERE SIGNATURE_ID IN (${inList(SIG_CANCEL_DELEGATE)})) AS SIG_CON_LAI FROM DUAL;`);
  const donText = H.join('\n') + '\n';
  fs.writeFileSync(path.join(OUT, 'lo1-don.sql'), donText, 'utf8');

  // ============ lo1-ROLLBACK.sql ============
  const R = [];
  R.push(`-- ROLLBACK cua lo1-don.sql (T-338). Sinh ${stamp} tu DU LIEU THAT tren DEV truoc khi xoa. Khong COMMIT trong tep.`);
  R.push(`-- CHI SOAN + CHAY THU. Chay SAU khi lo1-don.sql da COMMIT; INSERT lai tung dong dung gia tri goc (cha -> con), UPDATE ve gia tri hien tai.`);
  R.push(`-- Guard dau: neu 1 trong ${HDR.length} chung tu da ton tai thi RAISE (chong chay 2 lan). Cuoi: kiem so dong tung bang = ky vong, lech thi RAISE (runner ROLLBACK ca tep).`);
  R.push(`-- Bang: ten bang -> so dong xoa/sua <-> so dong khoi phuc (phai khop; tong khoi phuc = ${total})`);
  tableSummary.forEach((l) => R.push(l));
  R.push('');
  R.push('DECLARE n NUMBER;');
  R.push('BEGIN');
  R.push(`  SELECT COUNT(*) INTO n FROM DOC_HEADER WHERE DOC_HEADER_ID IN (${HDR_IN});`);
  R.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20001, 'ROLLBACK guard: ' || n || ' chung tu da ton tai - script xoa chua chay hoac ROLLBACK da chay'); END IF;`);
  R.push(`  SELECT COUNT(*) INTO n FROM ACT_HI_PROCINST WHERE PROC_INST_ID_ IN (${PI_IN});`);
  R.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20002, 'ROLLBACK guard: process instance da ton tai'); END IF;`);
  R.push(`  SELECT COUNT(*) INTO n FROM DOCUMENT WHERE DOCUMENT_ID IN (${DOC_IN});`);
  R.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20003, 'ROLLBACK guard: van ban da ton tai'); END IF;`);
  R.push('END;');
  R.push('/');
  R.push('');
  let fidelityOk = 0, fidelityTotal = 0;
  const fidelityBad = [];
  const rev = [...dumps].reverse();
  for (const d of rev) {
    R.push(`-- ${d.t}: ${d.rows.length} dong`);
    const colList = d.cols.map((c) => `"${c.name}"`).join(', ');
    for (const row of d.rows) {
      const lits = d.cols.map((c) => litOf(c, row[c.name]));
      R.push(`INSERT INTO ${d.t} (${colList}) VALUES (${lits.join(', ')});`);
      const conds = d.cols.map((c, i) => eqOf(c, row[c.name], lits[i]));
      const res = await q(`SELECT COUNT(*) N FROM ${d.t} WHERE ${conds[0]} AND ${conds.slice(1).join(' AND ')}`);
      fidelityTotal++;
      if (Number(res[0].N) === 1) fidelityOk++; else fidelityBad.push(`${d.t} ${row[d.cols[0].name]}`);
    }
    R.push('');
  }
  R.push('-- Dong bi SUA: tra ve gia tri HIEN TAI (luc sinh tep)');
  updateBlocks('ROLLBACK UPDATE', updItems.map((u) => ({ ...u, list: u.curList })), (l) => R.push(l));
  R.push('');
  R.push('-- Kiem sau: so dong tung bang = ky vong');
  R.push('DECLARE n NUMBER;');
  R.push('BEGIN');
  code = 20100;
  for (const d of dumps) {
    R.push(`  SELECT COUNT(*) INTO n FROM ${d.t} WHERE ${tbName[d.t].where};`);
    R.push(`  DBMS_OUTPUT.PUT_LINE('${d.t}: khoi phuc ' || n || ' / ky vong ${d.rows.length}');`);
    R.push(`  IF n <> ${d.rows.length} THEN RAISE_APPLICATION_ERROR(-${code++}, '${d.t}: khoi phuc ' || n || ' dong, ky vong ${d.rows.length}'); END IF;`);
  }
  R.push('END;');
  R.push('/');
  const rbText = R.join('\n') + '\n';
  fs.writeFileSync(path.join(OUT, 'lo1-ROLLBACK.sql'), rbText, 'utf8');

  // ============ Tep SELECT (.sql) + lo1-select-ton.md ============
  const items = [];
  const add = (rows, obj, verdict, sql, note) => items.push({ rows, obj, verdict, sql, note: note || '' });
  const hdrInfo = {
    37988: ['11, 13', 'NHVK/0056 (PM-2062)'], 38008: ['15-19', 'QĐ 396/QĐ-CDTNN'], 38009: ['17-19', 'QĐ 23/QĐ-CC-KV3'],
    38013: ['24', 'LNK/0016 KV3'], 38016: ['25', 'PNK/0016 KV3'], 38018: ['28', 'NHVK/0001 KV3'], 38021: ['29, 30', 'BKPN/0003 KV3'],
    38022: ['32', 'BKPN/0004 KV3'], 38024: ['34', 'LNK/0017 KV3'], 38105: ['40, 42', 'QĐ 14/QĐ-CC-KV2 (T-282)'], 38110: ['41, 42', 'QĐ 15/QĐ-CC-KV2 (T-282)'],
    38111: ['43', 'BBKK/0616 (T-283)'], 38112: ['43', 'BBKK/0617 (T-283)'], 38120: ['46', 'BBKK/0618 (T-284)'], 38121: ['46', 'BBKK/0619 (T-284)'],
    38134: ['51', 'BBKK/0007 KV3 (T-285)'], 38145: ['54', 'BBGN/0015 KV3 (T-288)'], 38146: ['55', 'BBDC/0005 KV3 (T-288)'],
  };
  const soft = new Set([37988, 38008, 38009, 38013, 38016, 38018, 38021, 38022, 38024, 38105, 38110, 38111, 38112, 38120, 38121]);
  for (const id of HDR) {
    const sql = `SELECT h.DOC_HEADER_ID, h.DOC_TYPE_CODE, h.DOC_NO, h.STATUS, h.APPROVAL_STATUS, (SELECT COUNT(*) FROM DOC_ATTR WHERE DOC_HEADER_ID = h.DOC_HEADER_ID) ATTR, (SELECT COUNT(*) FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID = h.DOC_HEADER_ID) GRID, (SELECT COUNT(*) FROM DOC_CROSS_REF WHERE DOC_HEADER_ID = h.DOC_HEADER_ID OR LINK_DOC_HEADER_ID = h.DOC_HEADER_ID) XREF, (SELECT COUNT(*) FROM DOC_HEADER_WAREHOUSE WHERE DOC_HEADER_ID = h.DOC_HEADER_ID) WH, (SELECT COUNT(*) FROM DOC_SIGNATURE WHERE OWNER_TABLE = 'DOC_HEADER' AND OWNER_ID = h.DOC_HEADER_ID) SIG, (SELECT COUNT(*) FROM DOCUMENT_LINK WHERE OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID = h.DOC_HEADER_ID) DOCLINK, (SELECT COUNT(*) FROM WF_APPROVER_ASSIGNMENT WHERE BUSINESS_KEY = 'DOC_HEADER:' || h.DOC_HEADER_ID) WF, (SELECT COUNT(*) FROM ACT_RU_EXECUTION WHERE PROC_INST_ID_ = h.PROCESS_INSTANCE_ID AND h.PROCESS_INSTANCE_ID IN (${PI_IN})) RU_EXEC FROM DOC_HEADER h WHERE h.DOC_HEADER_ID = ${id}`;
    add(hdrInfo[id][0], `DOC_HEADER ${id} ${hdrInfo[id][1]}`, 'DỌN', sql, soft.has(id) ? 'đã xoá mềm (STATUS=0); script xoá cứng' : 'còn nguyên (STATUS=1)');
  }
  add('61, 62', 'DOC_SIGNATURE 26519, 26520 (T-308 D2)', 'DỌN', `SELECT SIGNATURE_ID, OWNER_TABLE, OWNER_ID, SIGNER_NAME, CREATED_BY FROM DOC_SIGNATURE WHERE SIGNATURE_ID IN (26519, 26520)`, 'xoá theo SIGNATURE_ID + OWNER_TABLE; chứng từ owner 918/1692 không đụng');
  add('tổng hợp', 'DOCUMENT / DOCUMENT_LINK / DOCUMENT_FILE của 18 chứng từ', 'DỌN', `SELECT (SELECT COUNT(*) FROM DOCUMENT_LINK WHERE OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (${HDR_IN})) LINK, (SELECT COUNT(*) FROM DOCUMENT WHERE DOCUMENT_ID IN (${DOC_IN})) DOC, (SELECT COUNT(*) FROM DOCUMENT_FILE WHERE DOCUMENT_ID IN (${DOC_IN})) FILE_ROWS FROM DUAL`, 'file PDF thật trên kho lưu trữ không xoá bằng SQL');
  add('tổng hợp', 'Flowable của 6 process instance riêng', 'DỌN', `SELECT (SELECT COUNT(*) FROM ACT_HI_PROCINST WHERE PROC_INST_ID_ IN (${PI_IN})) HI_PROCINST, (SELECT COUNT(*) FROM ACT_RU_EXECUTION WHERE PROC_INST_ID_ IN (${PI_IN})) RU_EXEC, (SELECT COUNT(*) FROM ACT_RU_TASK WHERE PROC_INST_ID_ IN (${PI_IN})) RU_TASK, (SELECT COUNT(*) FROM ACT_HI_ACTINST WHERE PROC_INST_ID_ IN (${PI_IN})) HI_ACTINST FROM DUAL`, 'PI của 38111/38112/38120/38121 là của chứng từ khác → KHÔNG xoá');
  add('2-5, 12', 'DOC_ATTR 280292-280294 (PM-1995)', 'ĐÃ VỀ GỐC (UPDATE no-op trong script)', `SELECT DOC_ATTR_ID, FIELD_KEY, "VALUE", UPDATED_BY FROM DOC_ATTR WHERE DOC_ATTR_ID IN (280292, 280293, 280294) ORDER BY 1`, 'khớp giá trị trước của tsv');
  add('2-5, 12', 'DOC_HEADER 14093 (PM-1995)', 'ĐÃ VỀ GỐC (UPDATE no-op trong script)', `SELECT DOC_HEADER_ID, UPDATED_BY, TO_CHAR(UPDATED_AT, 'YYYY-MM-DD HH24:MI:SS') UPDATED_AT, APPROVAL_STATUS FROM DOC_HEADER WHERE DOC_HEADER_ID = 14093`, 'khớp thuong_test 2026-11-18 09:00:12 DuThao');
  add('14', 'DOC_HEADER 19273 + DOC_ATTR 418212 (PM-1947)', 'ĐÃ VỀ GỐC', `SELECT h.DOC_HEADER_ID, h.APPROVAL_STATUS, h.UPDATED_BY, (SELECT "VALUE" FROM DOC_ATTR WHERE DOC_ATTR_ID = 418212) ATTR_418212 FROM DOC_HEADER h WHERE h.DOC_HEADER_ID = 19273`, 'dữ liệu thật, không dọn');
  add('10', 'WAREHOUSE_PERMISSION 50, 1385', 'GIỮ', `SELECT WH_PERMISSION_ID, WAREHOUSE_ID, STATUS, UPDATED_BY, TO_CHAR(UPDATED_AT, 'MM-DD HH24:MI') UPDATED_AT FROM WAREHOUSE_PERMISSION WHERE WH_PERMISSION_ID IN (50, 1385) ORDER BY 1`, 'LEAD/anh chốt GIỮ 14/12');
  add('21, 27, 31, 36', 'WAREHOUSE_PERMISSION 3185, 3284', 'ĐÃ VỀ GỐC', `SELECT WH_PERMISSION_ID, WAREHOUSE_ID, STATUS, UPDATED_BY, TO_CHAR(UPDATED_AT, 'MM-DD HH24:MI') UPDATED_AT FROM WAREHOUSE_PERMISSION WHERE WH_PERMISSION_ID IN (3185, 3284) ORDER BY 1`, 'gốc: 3185 admin_dtnn 12-09 18:04; 3284 admin_dtnn 12-14 09:11');
  add('20, 23, 33, 37', 'SYNC_CONTRACT 4999 / 9500000000002003 (+GOODS/SITE)', 'ĐÃ SẠCH', `SELECT (SELECT COUNT(*) FROM SYNC_CONTRACT WHERE CONTRACT_ID IN (4999, 9500000000002003) OR CREATED_BY LIKE 'e2e-261214%' OR CONTRACT_NO LIKE 'E2E-261214%') HD, (SELECT COUNT(*) FROM SYNC_CONTRACT_GOODS WHERE CONTRACT_ID IN (4999, 9500000000002003)) GOODS, (SELECT COUNT(*) FROM SYNC_CONTRACT_SITE WHERE CONTRACT_ID IN (4999, 9500000000002003)) SITE FROM DUAL`, 'đã xoá ở dòng 37');
  add('43', 'AP_DOMAIN 5454/5455 + PERIOD_LOCK 13 (T-287 D1)', 'ĐÃ SẠCH', `SELECT (SELECT COUNT(*) FROM AP_DOMAIN WHERE ID IN (5454, 5455)) AP_DOMAIN, (SELECT COUNT(*) FROM PERIOD_LOCK WHERE PERIOD_LOCK_ID = 13) PERIOD_LOCK FROM DUAL`, 'tsv còn ghi "CHƯA hoàn" nhưng DB đã sạch → cập nhật tsv');
  add('38, 39, 44, 47-49, 52, 53, 58-60', 'DOC_TYPE_FIELD 32601, 34138, 31711, 12475, 12483, 23797, 35400, 32688, 34455, 35402', 'GIỮ / CHỜ LEAD (cấu hình, ngoài script dữ liệu)', `SELECT DOC_TYPE_FIELD_ID, UPDATED_BY, TO_CHAR(UPDATED_AT, 'MM-DD HH24:MI') UPDATED_AT FROM DOC_TYPE_FIELD WHERE DOC_TYPE_FIELD_ID IN (32601, 34138, 31711, 12475, 12483, 23797, 35400, 32688, 34455, 35402) ORDER BY 1`, '32601/34138/32688/34455/35402 GIỮ; 31711 đã ROLLBACK; 12475/12483/23797/35400 (T-285) đang áp dụng, chờ LEAD quyết');
  add('47', 'DOC_FIELD_RULE 9279, DOC_TEMPLATE_FIELD 12496 (T-285)', 'GIỮ / CHỜ LEAD', `SELECT 'RULE' K, DOC_FIELD_RULE_ID ID, UPDATED_BY, TO_CHAR(UPDATED_AT, 'MM-DD HH24:MI') UA FROM DOC_FIELD_RULE WHERE DOC_FIELD_RULE_ID = 9279 UNION ALL SELECT 'TPL', DOC_TEMPLATE_FIELD_ID, UPDATED_BY, TO_CHAR(UPDATED_AT, 'MM-DD HH24:MI') FROM DOC_TEMPLATE_FIELD WHERE DOC_TEMPLATE_FIELD_ID = 12496`, 'hoàn nguyên bằng ROLLBACK có sẵn của T-285 nếu anh không giữ');
  const results = [];
  for (const it of items) {
    let res;
    try {
      const rows = await q(it.sql);
      res = rows.length ? rows.map((r) => Object.values(r).map((v) => (v === null ? 'null' : String(v))).join(' | ')).join(' ; ') : '0 dòng';
    } catch (e) { res = 'LỖI: ' + e.message.split('\n')[0]; }
    results.push(res.length > 420 ? res.slice(0, 417) + '…' : res);
  }
  fs.writeFileSync(path.join(OUT, 'lo1-select-ton.sql'),
    `-- E2E LO 1 - SELECT xac nhan CON TON (T-338, AC-1). Chi SELECT. Sinh ${stamp}. Ket qua + giai nghia: plans/verify-261214/lo1-select-ton.md\n` +
    items.map((it, i) => `-- [${i + 1}] tsv dong ${it.rows}: ${it.obj}\n${it.sql};`).join('\n\n') + '\n', 'utf8');

  // ---- so dong theo chung tu ----
  const per = await q(`SELECT h.DOC_HEADER_ID ID, h.DOC_TYPE_CODE TP, h.DOC_NO NO, h.STATUS ST, h.APPROVAL_STATUS AP,
    (SELECT COUNT(*) FROM DOC_ATTR a WHERE a.DOC_HEADER_ID = h.DOC_HEADER_ID) A,
    (SELECT COUNT(*) FROM DOC_GRID_ATTR g WHERE g.DOC_HEADER_ID = h.DOC_HEADER_ID) G,
    (SELECT COUNT(*) FROM DOC_CROSS_REF x WHERE x.DOC_HEADER_ID = h.DOC_HEADER_ID OR x.LINK_DOC_HEADER_ID = h.DOC_HEADER_ID) X,
    (SELECT COUNT(*) FROM DOC_HEADER_WAREHOUSE w WHERE w.DOC_HEADER_ID = h.DOC_HEADER_ID) W,
    (SELECT COUNT(*) FROM DOC_SIGNATURE s WHERE s.OWNER_TABLE = 'DOC_HEADER' AND s.OWNER_ID = h.DOC_HEADER_ID) S,
    (SELECT COUNT(*) FROM DOCUMENT_LINK d WHERE d.OBJECT_TYPE = 'DOC_HEADER' AND d.OBJECT_ID = h.DOC_HEADER_ID) D,
    (SELECT COUNT(*) FROM WF_APPROVER_ASSIGNMENT f WHERE f.BUSINESS_KEY = 'DOC_HEADER:' || h.DOC_HEADER_ID) F,
    CASE WHEN h.PROCESS_INSTANCE_ID IN (${PI_IN}) THEN 'riêng' WHEN h.PROCESS_INSTANCE_ID IS NULL THEN '-' ELSE 'GIỮ (của chứng từ khác)' END PI
    FROM DOC_HEADER h WHERE h.DOC_HEADER_ID IN (${HDR_IN}) ORDER BY 1`);

  const donCode = sha12(donText), rbCode = sha12(rbText);
  const selText = fs.readFileSync(path.join(OUT, 'lo1-select-ton.sql'), 'utf8');
  const M = [];
  M.push('# Dọn E2E lô 1 — SELECT còn tồn + script dọn/ROLLBACK (T-338; AC-1, AC-3)');
  M.push('');
  M.push(`Sinh ${stamp} bằng \`plans/verify-261214/_scripts/gen-don-e2e-lo1.js\` (chỉ SELECT trên DEV \`dtnn_business\`). **Chưa chạy \`--execute\`** — chỉ viết + dry-run, đúng ràng buộc lô 2.`);
  M.push('');
  M.push('## Tệp và mã (dry-run `node tools/dev-sql-runner/run-dev-sql.js <tệp>`, không kết nối DB)');
  M.push('');
  M.push('| Tệp (`plans/verify-261214/sql/`) | Mã tệp | Nội dung |');
  M.push('|---|---|---|');
  M.push(`| \`lo1-don.sql\` | \`${donCode}\` | guard → ${updItems.length} khối UPDATE về giá trị trước (${nUpd} dòng) → DELETE cứng ${dumps.length} bảng con→cha, mỗi khối kiểm \`SQL%ROWCOUNT\` + \`RAISE_APPLICATION_ERROR\`; không COMMIT trong tệp |`);
  M.push(`| \`lo1-ROLLBACK.sql\` | \`${rbCode}\` | guard chống chạy 2 lần → ${fidelityTotal} INSERT…VALUES sinh từ dữ liệu hiện tại → UPDATE về giá trị hiện tại → kiểm số dòng từng bảng + RAISE |`);
  M.push(`| \`lo1-select-ton.sql\` | \`${sha12(selText)}\` | ${items.length} SELECT bên dưới (dạng tệp) |`);
  M.push('');
  M.push('Chạy lại generator sẽ đổi mã tệp (chú thích đầu tệp có mốc giờ).');
  M.push('');
  M.push('## Số dòng (AC-3): xoá ↔ khôi phục');
  M.push('| Bảng | Xoá | Khôi phục |'); M.push('|---|---:|---:|');
  dumps.forEach((d) => M.push(`| ${d.t} | ${d.rows.length} | ${d.rows.length} |`));
  M.push(`| **Tổng xoá** | **${total}** | **${total}** |`);
  updItems.forEach((u) => M.push(`| ${u.t} (UPDATE) | ${u.list.length} sửa | ${u.list.length} trả về hiện tại${u.same ? ' (hiện đã ở giá trị trước → no-op)' : ''} |`));
  M.push('');
  M.push(`Đã kiểm (chỉ SELECT): **${fidelityOk}/${fidelityTotal}** câu INSERT của ROLLBACK khớp từng cột với dòng gốc trên DEV${fidelityBad.length ? ' — LỆCH: ' + fidelityBad.join('; ') : ''}; khối guard của \`lo1-don.sql\` chạy được trên DEV. **Chưa** chạy thử DELETE→INSERT thật (cần ghi DB, chờ LEAD/anh).`);
  M.push('');
  M.push('## Theo chứng từ');
  M.push('| DOC_HEADER_ID | Loại | Số chứng từ | STATUS | Duyệt | DOC_ATTR | GRID | XREF | HDR_WH | SIG | DOCUMENT | WF_APPR | Process instance |');
  M.push('|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---|');
  per.forEach((r) => M.push(`| ${r.ID} | ${r.TP} | ${r.NO} | ${r.ST} | ${r.AP} | ${r.A} | ${r.G} | ${r.X} | ${r.W} | ${r.S} | ${r.D} | ${r.F} | ${r.PI} |`));
  M.push('');
  M.push('## Từng bản ghi tsv → SELECT → kết quả (AC-1)');
  M.push('Kết luận: **DỌN** = có trong `lo1-don.sql` · **ĐÃ SẠCH** = SELECT = 0 · **GIỮ** = cấu hình/quyết định giữ · **ĐÃ VỀ GỐC** = khớp giá trị trước.');
  M.push('');
  items.forEach((it, i) => {
    M.push(`### ${i + 1}. ${it.obj} — tsv dòng ${it.rows} — **${it.verdict}**`);
    if (it.note) M.push(`_${it.note}_`);
    M.push('```sql'); M.push(it.sql + ';'); M.push('```');
    M.push(`Kết quả: \`${results[i].replace(/`/g, "'")}\``);
    M.push('');
  });
  M.push('## Dòng tsv không có SELECT riêng');
  M.push('- **Không ghi dữ liệu**: dòng 6 (script), 7, 8, 9, 22 (BKPN dự kiến, không tạo), 26, 56.');
  M.push('- **GIỮ (cấu hình thật)**: dòng 50 (WF_DRAFT/BPMN T-288), 57 (NTF_TEMPLATE T-308).');
  M.push('- **Thông báo / NTF**: dòng 63 — nằm ở Mongo (`6b20fddc…`, `6b20fddd…`), không SELECT được bằng Oracle, không xoá được qua API → GIỮ. Bảng NTF_TEMPLATE là cấu hình.');
  M.push('- Dòng 37: xác nhận đã xoá mềm 14/12 — script mới xoá cứng cả bảng con, thay cho các mã xoá mềm `37a20b235316`, `fb19d42a7953`, `2df4d4492d61`.');
  M.push('');
  M.push('## Việc cần LEAD/anh quyết');
  M.push('1. **15 trong 18 chứng từ đã xoá mềm (STATUS=0) 14–15/12.** Brief nói dòng đã dọn chỉ SELECT; script này vẫn xoá cứng chúng (cùng bảng con, DOCUMENT, Flowable) để DEV thật sự sạch. Nếu chỉ muốn dọn 3 chứng từ còn sống (38134, 38145, 38146) + 2 DOC_SIGNATURE thì báo tôi, sinh lại bản rút gọn.');
  M.push('2. **Chồng phạm vi lô 2**: 38134/38145/38146 nằm trong `verify-261214/tao-moi.tsv` (dòng 51, 54, 55) nên ở script lô 1; khi gộp phải bỏ khỏi phần lô 2.');
  M.push('3. Cấu hình T-285 (dòng 47-49) đang áp dụng — giữ hay chạy ROLLBACK có sẵn.');
  M.push('4. `DOC_NO_COUNTER` không lùi → số chứng từ nhảy. File PDF trên kho lưu trữ không xoá bằng SQL.');
  M.push('5. 38145/38146 đang `ChoDuyet` với Flowable chạy: nếu có người thao tác giữa lúc duyệt và lúc chạy → lệch số dòng → script tự RAISE, rollback cả tệp.');
  fs.writeFileSync(path.join(__dirname, '..', 'lo1-select-ton.md'), M.join('\n') + '\n', 'utf8');

  console.log('So dong theo bang:', JSON.stringify(cnt), 'tong', total);
  console.log(`Doi chieu ROLLBACK: ${fidelityOk}/${fidelityTotal}`, fidelityBad.length ? fidelityBad : '');
  console.log('Ma tep:', donCode, rbCode);
  await conn.close();
}
main().catch(async (e) => { console.error('LOI: ' + e.message); try { await conn.close(); } catch (_) { /* */ } process.exit(1); });
