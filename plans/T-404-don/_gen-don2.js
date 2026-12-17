#!/usr/bin/env node
/*
 * T-417 ĐỢT 2 — Sinh don2.sql + don2-ROLLBACK.sql dọn dữ liệu thử T-394 trên DEV:
 *   BKCH 38233 (DaDuyet), BKCH 38234 (đã xoá mềm STATUS=0), QĐNH 38235 (1559/QĐ-CC-HN, DaDuyet).
 *   Nguồn: plans/verify-261217/T-394/tao-moi.tsv. Đợt 1 (don.sql bb7062bb1af6) LEAD đã chạy — KHÔNG sinh lại.
 *   node plans/T-404-don/_gen-don2.js
 * CHỈ SELECT trên DB (q() chặn mọi câu không phải SELECT). Kết nối từ .mcp.json mục "oracle" (không in mật khẩu).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = __dirname;
const oracledb = require('C:/Users/thuongtd6/.claude/mcp/oracle-mcp/node_modules/oracledb');
oracledb.fetchAsString = [oracledb.NUMBER, oracledb.CLOB];

const HDR = [
  { id: 38233, type: 'BKCH', no: 'BKCH/0006/2026/CC-KV3', by: 'luong_chicuc3' },
  { id: 38234, type: 'BKCH', no: 'BKCH/0007/2026/CC-KV3', by: 'luong_chicuc3' },
  { id: 38235, type: 'QDNH', no: '1559/QĐ-CC-HN', by: 'luong_chicuc1' },
];
// PI phải RIÊNG (LEAD chốt): của 38233 và 38235. Dùng chung với chứng từ ngoài danh sách => RAISE.
const MUST_PRIVATE_PI_OF = [38233, 38235];
const IDS = HDR.map((h) => h.id);
const IN = IDS.join(', ');
const BK_IN = IDS.map((i) => `'DOC_HEADER:${i}'`).join(', ');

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
const one = async (sql) => Number((await q(sql))[0].N);

// ---- giá trị -> literal SQL (theo plans/verify-261214/_scripts/gen-don-e2e-lo1.js) ----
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
  if (/^TIMESTAMP\(\d\)$/.test(t)) return `TO_TIMESTAMP('${v}', 'YYYY-MM-DD HH24:MI:SS.FF6')`;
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
  if (/^TIMESTAMP\(\d\)$/.test(c.type)) return `TO_CHAR("${c.name}", 'YYYY-MM-DD HH24:MI:SS.FF6') AS "${c.name}"`;
  if (c.type.startsWith('TIMESTAMP')) throw new Error('TIMESTAMP TZ chua ho tro: ' + c.name);
  return `"${c.name}"`;
}

async function main() {
  conn = await oracledb.getConnection(creds());
  try {
    // ---- Kiểm điều kiện, sai thì dừng (không sinh tệp) ----
    const hdr = await q(`SELECT DOC_HEADER_ID, DOC_TYPE_CODE, DOC_NO, CREATED_BY, STATUS, APPROVAL_STATUS, PROCESS_INSTANCE_ID, BRANCH_KEY FROM DOC_HEADER WHERE DOC_HEADER_ID IN (${IN}) ORDER BY DOC_HEADER_ID`);
    if (hdr.length !== 3) throw new Error('thieu DOC_HEADER: ' + hdr.length + '/3');
    HDR.forEach((h, k) => { const r = hdr[k]; if (Number(r.DOC_HEADER_ID) !== h.id || r.DOC_TYPE_CODE !== h.type || r.DOC_NO !== h.no || r.CREATED_BY !== h.by) throw new Error('DOC_HEADER lech: ' + JSON.stringify(r)); });
    const piOf = Object.fromEntries(hdr.map((r) => [Number(r.DOC_HEADER_ID), r.PROCESS_INSTANCE_ID]));
    const PRIV = MUST_PRIVATE_PI_OF.map((id) => { if (!piOf[id]) throw new Error('chung tu ' + id + ' khong co PI'); return piOf[id]; });
    const PRIV_IN = PRIV.map((p) => `'${p}'`).join(', ');
    const nShare = await one(`SELECT COUNT(*) N FROM DOC_HEADER WHERE PROCESS_INSTANCE_ID IN (${PRIV_IN}) AND DOC_HEADER_ID NOT IN (${IN})`);
    if (nShare) throw new Error('PI cua 38233/38235 dung chung voi chung tu ngoai danh sach: ' + nShare);
    // PI còn lại của danh sách (38234) — dùng chung với chứng từ ngoài danh sách => KHÔNG xoá ACT_*
    const otherPis = [...new Set(hdr.filter((r) => !MUST_PRIVATE_PI_OF.includes(Number(r.DOC_HEADER_ID)) && r.PROCESS_INSTANCE_ID).map((r) => r.PROCESS_INSTANCE_ID))];
    const sharedInfo = [];
    for (const p of otherPis) {
      const o = await q(`SELECT DOC_HEADER_ID, DOC_TYPE_CODE, STATUS FROM DOC_HEADER WHERE PROCESS_INSTANCE_ID = :p AND DOC_HEADER_ID NOT IN (${IN}) ORDER BY 1`, [p]);
      if (!o.length) throw new Error('PI ' + p + ' cua 38234 khong dung chung — can quyet dinh xoa ACT_* hay khong');
      sharedInfo.push({ pi: p, outside: o.map((r) => `${r.DOC_HEADER_ID} ${r.DOC_TYPE_CODE} STATUS=${r.STATUS}`) });
    }
    const bk = await q(`SELECT PROC_INST_ID_ P, BUSINESS_KEY_ BK FROM ACT_HI_PROCINST WHERE PROC_INST_ID_ IN (${PRIV_IN})`);
    for (const r of bk) { const id = Number(String(r.BK).replace('DOC_HEADER:', '')); if (!IDS.includes(id)) throw new Error('PI thuoc chung tu ngoai danh sach: ' + r.BK); }

    // ---- DOCUMENT gắn với danh sách ----
    const DOC_IDS = (await q(`SELECT DISTINCT DOCUMENT_ID FROM DOCUMENT_LINK WHERE OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (${IN}) ORDER BY 1`)).map((r) => r.DOCUMENT_ID);
    const DOC_IN = DOC_IDS.length ? DOC_IDS.join(', ') : 'NULL';
    const nDocOther = await one(`SELECT COUNT(*) N FROM DOCUMENT_LINK WHERE DOCUMENT_ID IN (${DOC_IN}) AND NOT (OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (${IN}))`);
    if (nDocOther) throw new Error('DOCUMENT dung chung voi doi tuong khac: ' + nDocOther);

    // Bảng XOÁ (con trước, cha sau). pkStr = khoá chính kiểu chuỗi.
    const ACT_W = `PROC_INST_ID_ IN (${PRIV_IN})`;
    const DEL = [
      { t: 'DOC_ATTR', pk: 'DOC_ATTR_ID', where: `DOC_HEADER_ID IN (${IN})` },
      { t: 'DOC_GRID_ATTR', pk: 'DOC_GRID_ATTR_ID', where: `DOC_HEADER_ID IN (${IN})` },
      { t: 'DOC_CROSS_REF', pk: 'CROSS_REF_ID', where: `(DOC_HEADER_ID IN (${IN}) OR LINK_DOC_HEADER_ID IN (${IN}))` },
      { t: 'DOC_HEADER_WAREHOUSE', pk: 'DOC_HEADER_WAREHOUSE_ID', where: `DOC_HEADER_ID IN (${IN})` },
      { t: 'DOC_SIGNATURE', pk: 'SIGNATURE_ID', where: `OWNER_TABLE = 'DOC_HEADER' AND OWNER_ID IN (${IN})` },
      { t: 'WF_APPROVER_ASSIGNMENT', pk: 'WF_APPROVER_ASSIGNMENT_ID', where: `BUSINESS_KEY IN (${BK_IN})` },
      { t: 'DOCUMENT_FILE', pk: 'FILE_ID', where: `DOCUMENT_ID IN (${DOC_IN})` },
      { t: 'DOCUMENT_LINK', pk: 'LINK_ID', where: `OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (${IN})` },
      { t: 'DOCUMENT', pk: 'DOCUMENT_ID', where: `DOCUMENT_ID IN (${DOC_IN})` },
      { t: 'ACT_RU_VARIABLE', pk: 'ID_', pkStr: true, where: ACT_W },
      { t: 'ACT_RU_IDENTITYLINK', pk: 'ID_', pkStr: true, where: ACT_W },
      { t: 'ACT_RU_TASK', pk: 'ID_', pkStr: true, where: ACT_W },
      { t: 'ACT_RU_ACTINST', pk: 'ID_', pkStr: true, where: ACT_W },
      { t: 'ACT_RU_EXECUTION', pk: 'ID_', pkStr: true, where: ACT_W },
      { t: 'ACT_HI_VARINST', pk: 'ID_', pkStr: true, where: ACT_W },
      { t: 'ACT_HI_IDENTITYLINK', pk: 'ID_', pkStr: true, where: ACT_W },
      { t: 'ACT_HI_TASKINST', pk: 'ID_', pkStr: true, where: ACT_W },
      { t: 'ACT_HI_ACTINST', pk: 'ID_', pkStr: true, where: ACT_W },
      { t: 'ACT_HI_PROCINST', pk: 'ID_', pkStr: true, where: ACT_W },
      { t: 'DOC_HEADER', pk: 'DOC_HEADER_ID', where: `DOC_HEADER_ID IN (${IN})` },
    ];
    const HI_TASK_IDS = `SELECT ID_ FROM ACT_HI_TASKINST WHERE ${ACT_W}`;
    // Bảng không xử lý — phải = 0, > 0 thì RAISE.
    const MUST_ZERO = [
      ['DOC_CONTENT', `DOC_HEADER_ID IN (${IN})`],
      ['DOC_REGISTER', `SOURCE_DOC_HEADER_ID IN (${IN})`],
      ['STOCK_CARD', `VOUCHER_ID IN (${IN})`],
      ['STOCK_MOVEMENT', `VOUCHER_ID IN (${IN})`],
      ['EQUIPMENT_MAINTENANCE', `RECEIPT_DOC_HEADER_ID IN (${IN})`],
      ['ACT_EVT_LOG', ACT_W],
      ['ACT_HI_COMMENT', `${ACT_W} OR TASK_ID_ IN (${HI_TASK_IDS})`],
      ['ACT_HI_DETAIL', `${ACT_W} OR TASK_ID_ IN (${HI_TASK_IDS})`],
      ['ACT_HI_ATTACHMENT', ACT_W],
      ['ACT_HI_TSK_LOG', ACT_W],
      ['ACT_HI_IDENTITYLINK', `TASK_ID_ IN (${HI_TASK_IDS}) AND (PROC_INST_ID_ IS NULL OR PROC_INST_ID_ NOT IN (${PRIV_IN}))`],
      ['ACT_HI_ENTITYLINK', `ROOT_SCOPE_ID_ IN (${PRIV_IN}) OR SCOPE_ID_ IN (${PRIV_IN})`],
      ['ACT_RU_ENTITYLINK', `ROOT_SCOPE_ID_ IN (${PRIV_IN}) OR SCOPE_ID_ IN (${PRIV_IN})`],
      ['ACT_RU_EVENT_SUBSCR', ACT_W],
      ['ACT_RU_JOB', `PROCESS_INSTANCE_ID_ IN (${PRIV_IN})`],
      ['ACT_RU_TIMER_JOB', `PROCESS_INSTANCE_ID_ IN (${PRIV_IN})`],
      ['ACT_RU_SUSPENDED_JOB', `PROCESS_INSTANCE_ID_ IN (${PRIV_IN})`],
      ['ACT_RU_DEADLETTER_JOB', `PROCESS_INSTANCE_ID_ IN (${PRIV_IN})`],
      ['ACT_HI_VARINST', `${ACT_W} AND BYTEARRAY_ID_ IS NOT NULL`],
      ['ACT_RU_VARIABLE', `${ACT_W} AND BYTEARRAY_ID_ IS NOT NULL`],
      ['ACT_HI_PROCINST', `SUPER_PROCESS_INSTANCE_ID_ IN (${PRIV_IN})`],
      ['ACT_RU_EXECUTION', `SUPER_EXEC_ IN (SELECT ID_ FROM ACT_RU_EXECUTION WHERE ${ACT_W}) AND PROC_INST_ID_ NOT IN (${PRIV_IN})`],
    ];
    for (const [t, w] of MUST_ZERO) { const n = await one(`SELECT COUNT(*) N FROM ${t} WHERE ${w}`); if (n) throw new Error(`Bang khong xu ly ${t} co ${n} dong — dung`); }
    const nX = await one(`SELECT COUNT(*) N FROM DOC_CROSS_REF WHERE LINK_DOC_HEADER_ID IN (${IN}) AND DOC_HEADER_ID NOT IN (${IN})`);
    if (nX) throw new Error('DOC_CROSS_REF tu ngoai danh sach tro toi: ' + nX);
    const nB = await one(`SELECT COUNT(*) N FROM DOC_HEADER WHERE (BRANCH_KEY LIKE '38233:%' OR BRANCH_KEY LIKE '38234:%' OR BRANCH_KEY LIKE '38235:%') AND DOC_HEADER_ID NOT IN (${IN})`);
    if (nB) throw new Error('Con chung tu tren nhanh: ' + nB);

    // ---- Lấy dữ liệu ----
    const data = [];
    for (const d of DEL) {
      const cols = await columns(d.t);
      const rows = await q(`SELECT ${cols.map(selExpr).join(', ')} FROM ${d.t} WHERE ${d.where} ORDER BY "${d.pk}"`);
      let ordered = rows;
      if (d.t === 'ACT_RU_EXECUTION' && rows.length) { // cha trước con cho INSERT
        const byId = new Map(rows.map((r) => [r.ID_, r])); const out = []; const seen = new Set();
        const visit = (r) => { if (seen.has(r.ID_)) return; seen.add(r.ID_); for (const c of ['PARENT_ID_', 'SUPER_EXEC_']) if (r[c] && byId.has(r[c])) visit(byId.get(r[c])); out.push(r); };
        rows.forEach(visit); ordered = out;
      }
      data.push({ ...d, cols, rows: ordered, ids: rows.map((r) => r[d.pk]) });
    }
    const files = data.find((d) => d.t === 'DOCUMENT_FILE').rows.map((r) => ({ FILE_ID: r.FILE_ID, DOCUMENT_ID: r.DOCUMENT_ID, FILE_PATH: r.FILE_PATH, FILE_NAME: r.FILE_NAME }));
    const pkList = (d) => (d.ids.length ? d.ids.map((x) => (d.pkStr ? `'${x}'` : x)).join(', ') : 'NULL');

    const nowStr = (await q(`SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') S FROM DUAL`))[0].S;
    const total = data.reduce((s, d) => s + d.rows.length, 0);
    const summary = data.map((d) => `--   ${d.t.padEnd(24)} ${String(d.rows.length).padStart(4)}`).join('\n');
    const ids4 = IDS.map((i) => String(i));

    // ================= don2.sql =================
    const L = [];
    L.push(`-- T-417 ĐỢT 2 — DỌN CỨNG dữ liệu thử T-394 trên DEV (DTNN_BUSINESS): BKCH 38233, BKCH 38234 (STATUS=0), QĐNH 38235 (1559/QĐ-CC-HN).`);
    L.push(`-- Nguồn: plans/verify-261217/T-394/tao-moi.tsv. Sinh bởi plans/T-404-don/_gen-don2.js lúc ${nowStr} (giờ DB). CHỈ SOẠN + CHẠY THỬ; LEAD chạy --execute.`);
    L.push(`-- Mẫu: Brain ma-nguon/gotcha/don-du-lieu-e2e-dev.md. Cả tệp 1 giao dịch: guard / khối nào lệch -> RAISE -> runner ROLLBACK toàn bộ.`);
    L.push(`-- Hoàn nguyên: don2-ROLLBACK.sql. Báo cáo: ket-qua.md mục ĐỢT 2.`);
    L.push(`-- Số dòng xoá dự kiến (SELECT trước), tổng ${total}:`);
    L.push(summary);
    L.push(`-- ACT_* xoá theo PI RIÊNG: ${PRIV.map((p, k) => p + ' (' + MUST_PRIVATE_PI_OF[k] + ')').join(', ')}.`);
    sharedInfo.forEach((s) => L.push(`-- ACT_* KHÔNG xoá: PI ${s.pi} của 38234 dùng chung với ${s.outside.join(', ')}.`));
    L.push(`-- Tệp MinIO KHÔNG xoá bằng SQL (object key ghi ở ket-qua.md): ${files.map((f) => f.FILE_PATH).filter((v, i, a) => a.indexOf(v) === i).join(' ; ')}`);
    L.push('');
    L.push(`-- 0. GUARD — sai bất kỳ điều kiện nào thì RAISE, chưa xoá gì`);
    L.push(`DECLARE n NUMBER;`);
    L.push(`BEGIN`);
    L.push(`  SELECT COUNT(*) INTO n FROM DOC_HEADER WHERE (DOC_HEADER_ID, DOC_TYPE_CODE, DOC_NO, CREATED_BY) IN (`);
    L.push(HDR.map((h) => `      (${h.id}, '${h.type}', '${h.no}', '${h.by}')`).join(',\n') + ');');
    L.push(`  IF n <> 3 THEN RAISE_APPLICATION_ERROR(-20001, 'G1 DOC_HEADER: ' || n || ' / 3 (id, loai, so, nguoi tao)'); END IF;`);
    L.push(`  -- G2 PI: PI cua 38233/38235 phai dung nhu luc sinh va KHONG dung chung voi chung tu ngoai danh sach`);
    MUST_PRIVATE_PI_OF.forEach((id, k) => {
      L.push(`  SELECT COUNT(*) INTO n FROM DOC_HEADER WHERE DOC_HEADER_ID = ${id} AND PROCESS_INSTANCE_ID = '${PRIV[k]}';`);
      L.push(`  IF n <> 1 THEN RAISE_APPLICATION_ERROR(-${20002 + k}, 'G2 PI cua ${id} da doi'); END IF;`);
    });
    L.push(`  SELECT COUNT(*) INTO n FROM DOC_HEADER WHERE PROCESS_INSTANCE_ID IN (${PRIV_IN}) AND DOC_HEADER_ID NOT IN (${IN});`);
    L.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20004, 'G2 PI: ' || n || ' chung tu ngoai danh sach dung chung PI cua 38233/38235 — khong xoa'); END IF;`);
    L.push(`  SELECT COUNT(*) INTO n FROM ACT_HI_PROCINST WHERE PROC_INST_ID_ IN (${PRIV_IN}) AND (BUSINESS_KEY_ IS NULL OR BUSINESS_KEY_ NOT IN (${BK_IN}));`);
    L.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20005, 'G2 PI: ' || n || ' process instance co BUSINESS_KEY_ ngoai danh sach'); END IF;`);
    L.push(`  -- G3 DOC_CROSS_REF tu ngoai danh sach tro toi = 0; nhanh BRANCH_KEY ngoai danh sach = 0; DOCUMENT khong gan doi tuong khac`);
    L.push(`  SELECT COUNT(*) INTO n FROM DOC_CROSS_REF WHERE LINK_DOC_HEADER_ID IN (${IN}) AND DOC_HEADER_ID NOT IN (${IN});`);
    L.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20006, 'G3 DOC_CROSS_REF: ' || n || ' lien ket tu chung tu ngoai danh sach tro toi'); END IF;`);
    L.push(`  SELECT COUNT(*) INTO n FROM DOC_HEADER WHERE (BRANCH_KEY LIKE '38233:%' OR BRANCH_KEY LIKE '38234:%' OR BRANCH_KEY LIKE '38235:%') AND DOC_HEADER_ID NOT IN (${IN});`);
    L.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20007, 'G3 BRANCH_KEY: ' || n || ' chung tu ngoai danh sach tren nhanh 38233/38234/38235'); END IF;`);
    L.push(`  SELECT COUNT(*) INTO n FROM DOCUMENT_LINK WHERE DOCUMENT_ID IN (${DOC_IN}) AND NOT (OBJECT_TYPE = 'DOC_HEADER' AND OBJECT_ID IN (${IN}));`);
    L.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-20008, 'G3 DOCUMENT: ' || n || ' lien ket van ban toi doi tuong khac'); END IF;`);
    L.push(`  -- G4 bang khong xu ly = 0`);
    MUST_ZERO.forEach(([t, w], k) => {
      L.push(`  SELECT COUNT(*) INTO n FROM ${t} WHERE ${w};`);
      L.push(`  IF n <> 0 THEN RAISE_APPLICATION_ERROR(-${20010 + k}, 'G4 ${t}: ' || n || ' / 0'); END IF;`);
    });
    L.push(`  -- G5 so dong tung bang = so da SELECT luc sinh`);
    data.forEach((d, k) => {
      L.push(`  SELECT COUNT(*) INTO n FROM ${d.t} WHERE ${d.where};`);
      L.push(`  IF n <> ${d.rows.length} THEN RAISE_APPLICATION_ERROR(-${20040 + k}, 'G5 ${d.t}: ' || n || ' / ${d.rows.length}'); END IF;`);
    });
    L.push(`  DBMS_OUTPUT.PUT_LINE('Guard dat: tong ${total} dong');`);
    L.push(`END;`);
    L.push(`/`);
    L.push('');
    let blk = 0;
    for (const d of data) {
      if (!d.rows.length) continue;
      blk++;
      L.push(`-- ${blk}. ${d.t}: xoá ${d.rows.length} dòng (khoá đúng ${d.pk} đã SELECT + điều kiện theo danh sách)`);
      L.push(`DECLARE n NUMBER;`);
      L.push(`BEGIN`);
      L.push(`  DELETE FROM ${d.t} WHERE ${d.where}`);
      L.push(`     AND ${d.pk} IN (${pkList(d)});`);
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

    // ================= don2-ROLLBACK.sql =================
    const R = [];
    const rb = [...data].reverse().filter((d) => d.rows.length); // cha trước, con sau
    R.push(`-- T-417 ĐỢT 2 — ROLLBACK của don2.sql (38233, 38234, 38235). Giá trị = dữ liệu thật trên DEV lúc ${nowStr} (giờ DB), sinh bởi _gen-don2.js.`);
    R.push(`-- CHỈ SOẠN + CHẠY THỬ. Chạy SAU khi don2.sql đã COMMIT. Cả tệp 1 giao dịch; guard đầu chống chạy 2 lần; mỗi khối kiểm số dòng, lệch -> RAISE -> ROLLBACK toàn bộ.`);
    R.push(`-- Tệp MinIO không thuộc phạm vi SQL: nếu đã xoá object thì DOCUMENT_FILE khôi phục sẽ trỏ tới object không còn.`);
    R.push(`-- Số dòng khôi phục (= số dòng don2.sql xoá), tổng ${total}:`);
    R.push(summary);
    R.push('');
    R.push(`-- 0. GUARD: chưa dòng nào trong số sẽ khôi phục đang tồn tại`);
    R.push(`DECLARE n NUMBER;`);
    R.push(`BEGIN`);
    rb.forEach((d, k) => {
      R.push(`  SELECT COUNT(*) INTO n FROM ${d.t} WHERE ${d.pk} IN (${pkList(d)});`);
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
    R.push(`SELECT ${rb.map((d) => `(SELECT COUNT(*) FROM ${d.t} WHERE ${d.pk} IN (${pkList(d)})) AS "${d.t}"`).join(',\n       ')} FROM DUAL;`);
    R.push(`COMMIT;`);
    R.push('');
    const rbk = R.join('\n');

    fs.writeFileSync(path.join(OUT, 'don2.sql'), don, 'utf8');
    fs.writeFileSync(path.join(OUT, 'don2-ROLLBACK.sql'), rbk, 'utf8');
    const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 12);
    console.log(JSON.stringify({
      generatedAt: nowStr, total, ids4,
      headers: hdr, privatePi: PRIV, sharedInfo, docIds: DOC_IDS, files,
      counts: Object.fromEntries(data.map((d) => [d.t, d.rows.length])),
      pks: Object.fromEntries(data.filter((d) => d.rows.length && !d.t.startsWith('ACT_')).map((d) => [d.t, d.ids])),
      sha12: { 'don2.sql': sha(don), 'don2-ROLLBACK.sql': sha(rbk) },
    }, null, 1));
  } finally {
    await conn.close();
  }
}
main().catch((e) => { console.error('LOI: ' + e.message); process.exit(1); });
