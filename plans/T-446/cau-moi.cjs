// T-446: dựng câu nguồn mới từ goc/<id>.sql bằng thay chuỗi có kiểm (mỗi mẫu phải khớp đúng 1 lần).
const fs = require('fs');
const path = require('path');
const old = (id) => fs.readFileSync(path.join(__dirname, 'goc', id + '.sql'), 'utf8').trim();

const N = ':DECISION_NO';
const DC = "('NHAP_DCNB','NHAP_DCGCC')";
const QD = (h) => `${h}.DOC_TYPE_CODE='QDNH' AND ${h}.DIRECTION='IMPORT' AND ${h}.STATUS=1`;
const walk = (cond) => `SELECT c.DOC_NO FROM DOC_HEADER c LEFT JOIN DOC_ATTR e ON e.DOC_HEADER_ID=c.DOC_HEADER_ID AND e.FIELD_KEY='REPLACED_DOC_NO' WHERE c.DOC_TYPE_CODE='QDNH' AND c.STATUS=1 START WITH c.DOC_NO=${N} CONNECT BY NOCYCLE ${cond}`;
const DI = (g) => `NOT EXISTS (SELECT 1 FROM DOC_GRID_ATTR t WHERE t.DOC_HEADER_ID=${g}.DOC_HEADER_ID AND t.GRID_KEY=${g}.GRID_KEY AND t.ROW_NO=${g}.ROW_NO AND t.FIELD_KEY='TRANSFER_DIRECTION' AND TO_CHAR(t.VALUE)='DI')`;
const PERM = "FROM WAREHOUSE_PERMISSION p7 JOIN SYNC_USER u7 ON u7.KEYCLOAK_ID=p7.USER_ID";
const PERM_W = 'u7.USERNAME=:CURRENT_USERNAME AND u7.STATUS=1 AND p7.STATUS=1 AND p7.CAN_VIEW=1';

// R: số QĐ trên chứng từ là QĐ điều chuyển đã duyệt (kể cả bản trước / sau khi thay); QĐ còn Dự thảo không tính. Rỗng ⇒ chứng từ giữ cách lấy cũ.
const R = `R7 AS (SELECT q.DOC_HEADER_ID ID,q.DOC_NO DNO,q.BRANCH_KEY BK FROM DOC_HEADER q JOIN DOC_ATTR k ON k.DOC_HEADER_ID=q.DOC_HEADER_ID AND k.FIELD_KEY='DECISION_KIND' AND TO_CHAR(k.VALUE) LIKE 'QĐ điều chuyển%' WHERE ${QD('q')} AND q.APPROVAL_STATUS IN ('DaDuyet','HetHieuLuc') AND q.METHOD IN ${DC} AND q.DOC_NO IN (${walk('TO_CHAR(e.VALUE)=PRIOR c.DOC_NO')} UNION ${walk('c.DOC_NO=PRIOR TO_CHAR(e.VALUE)')}))`;
// U: Chi cục Đến của nhánh. QĐ chỉ có 1 Chi cục Đến ⇒ lấy luôn; nhiều hơn ⇒ Chi cục người lập có quyền kho, vẫn nhiều hơn 1 ⇒ không xác định được nhánh ⇒ rỗng.
const U = `T7 AS (SELECT DISTINCT CASE WHEN g.FIELD_KEY='BRANCH_UNIT_ID' THEN w.WAREHOUSE_ID ELSE w.PARENT_ID END CC FROM R7 JOIN DOC_GRID_ATTR g ON g.DOC_HEADER_ID=R7.ID AND g.GRID_KEY IN ('TRANSFER_ALLOCATION','INTERNAL_TRANSFER') AND g.FIELD_KEY IN ('BRANCH_UNIT_ID','WAREHOUSE_ID') JOIN WAREHOUSE w ON TO_CHAR(w.WAREHOUSE_ID)=TO_CHAR(g.VALUE) WHERE R7.DNO=${N} AND ${DI('g')}),U7 AS (SELECT MIN(CC) CC FROM T7 WHERE (SELECT COUNT(*) FROM T7)=1 OR CC IN (SELECT l.RELATED_ID ${PERM} JOIN WAREHOUSE_REL l ON l.WAREHOUSE_ID=p7.WAREHOUSE_ID AND l.REL_TYPE IN ('DOWN','UP_ALL') WHERE ${PERM_W}) HAVING COUNT(*)=1)`;
const OF_BRANCH = (h, b) => `(${h}.DOC_NO IN (SELECT DNO FROM R7) OR TO_CHAR(${b}.VALUE) IN (SELECT DNO FROM R7) OR ${h}.BRANCH_KEY IN (SELECT BK FROM R7) OR REGEXP_SUBSTR(${h}.BRANCH_KEY,'^[0-9]+') IN (SELECT TO_CHAR(ID) FROM R7))`;
const NOT_REPLACED = (h) => `NOT EXISTS (SELECT 1 FROM DOC_HEADER x JOIN DOC_ATTR y ON y.DOC_HEADER_ID=x.DOC_HEADER_ID AND y.FIELD_KEY='REPLACED_DOC_NO' WHERE TO_CHAR(y.VALUE)=${h}.DOC_NO AND x.STATUS=1 AND x.APPROVAL_STATUS='DaDuyet')`;
// S: dòng điểm kho của nhánh. Mỗi Chi cục: có QĐ giao NV thì chỉ lấy QĐ giao NV (P=1), chưa có mới lấy dòng Đến của QĐ nội bộ (P=2).
const S = `S7 AS (SELECT CC,WID,HID,GK,RN FROM (SELECT w.PARENT_ID CC,w.WAREHOUSE_ID WID,g.DOC_HEADER_ID HID,g.GRID_KEY GK,g.ROW_NO RN,g.GRID_KEY P,MAX(g.GRID_KEY) OVER (PARTITION BY w.PARENT_ID) TOP FROM DOC_HEADER h LEFT JOIN DOC_ATTR b ON b.DOC_HEADER_ID=h.DOC_HEADER_ID AND b.FIELD_KEY='DECISION_NO' JOIN DOC_GRID_ATTR g ON g.DOC_HEADER_ID=h.DOC_HEADER_ID AND g.GRID_KEY IN ('WH_ASSIGN','INTERNAL_TRANSFER') AND g.FIELD_KEY='WAREHOUSE_ID' JOIN WAREHOUSE w ON TO_CHAR(w.WAREHOUSE_ID)=TO_CHAR(g.VALUE) WHERE ${QD('h')} AND h.APPROVAL_STATUS='DaDuyet' AND h.METHOD IN ${DC} AND ${OF_BRANCH('h', 'b')} AND ${DI('g')} AND ${NOT_REPLACED('h')}) WHERE P=TOP)`;
const CELL = (a, f) => `JOIN DOC_GRID_ATTR ${a} ON ${a}.DOC_HEADER_ID=S7.HID AND ${a}.GRID_KEY=S7.GK AND ${a}.ROW_NO=S7.RN AND ${a}.FIELD_KEY='${f}'`;
const NO_R = 'NOT EXISTS (SELECT 1 FROM R7)';
const HAS_R = 'EXISTS (SELECT 1 FROM R7)';
// Nhánh không ra điểm kho nào (QĐ tự là gốc, không xác định được Chi cục, chưa có nguồn) ⇒ lùi về cách lấy cũ thay vì rỗng.
// QĐ nhiều Chi cục Đến mà không xác định được Chi cục của nhánh thì vẫn rỗng (không hiện kho của mọi Chi cục).
const NO_NEW = 'NOT EXISTS (SELECT 1 FROM S7 JOIN U7 ON U7.CC=S7.CC) AND (SELECT COUNT(DISTINCT CC) FROM T7)<=1';
// C: QĐ ĐCNB nội bộ con của số gốc, đúng Chi cục của nhánh.
const CHILD = (col) => `SELECT ${col} FROM DOC_HEADER h JOIN DOC_ATTR k ON k.DOC_HEADER_ID=h.DOC_HEADER_ID AND k.FIELD_KEY='DECISION_KIND' AND TO_CHAR(k.VALUE)='QĐ điều chuyển nội bộ Chi cục' LEFT JOIN DOC_ATTR b ON b.DOC_HEADER_ID=h.DOC_HEADER_ID AND b.FIELD_KEY='DECISION_NO' WHERE ${QD('h')} AND h.APPROVAL_STATUS='DaDuyet' AND (TO_CHAR(b.VALUE) IN (SELECT DNO FROM R7) OR REGEXP_SUBSTR(h.BRANCH_KEY,'^[0-9]+') IN (SELECT TO_CHAR(ID) FROM R7)) AND EXISTS (SELECT 1 FROM DOC_GRID_ATTR g JOIN WAREHOUSE w ON TO_CHAR(w.WAREHOUSE_ID)=TO_CHAR(g.VALUE) JOIN U7 ON U7.CC=w.PARENT_ID WHERE g.DOC_HEADER_ID=h.DOC_HEADER_ID AND g.GRID_KEY='INTERNAL_TRANSFER' AND g.FIELD_KEY='WAREHOUSE_ID' AND ${DI('g')})`;

function swap(src, from, to, id) {
  if (src.split(from).length !== 2) throw new Error(id + ': mẫu thay không khớp đúng 1 lần: ' + from.slice(0, 80));
  return src.replace(from, () => to);
}

function kho(id, role) {
  const a0 = `SELECT a.WAREHOUSE_ID FROM V_NH_LOCATION_SOURCE a WHERE a.DOC_NO=:DECISION_NO${role}`;
  return swap(old(id), `WITH a0 AS (${a0})`, `WITH ${R},${U},${S},a0 AS (${a0} AND ${NO_NEW} UNION SELECT S7.WID FROM S7 JOIN U7 ON U7.CC=S7.CC)`, id);
}

const PRICE_FROM = "p.VALUE IN (SELECT v.DOC_NO FROM V_QDNH_INFO v WHERE v.KIND LIKE 'QĐ điều chuyển%' START WITH v.DOC_NO=:DECISION_NO CONNECT BY NOCYCLE v.DOC_NO=PRIOR v.BASIS_NO)";
const gia = (id) => swap(old(id), PRICE_FROM, `${PRICE_FROM.slice(0, -1)} UNION ALL SELECT DNO FROM (WITH ${R},${U} ${CHILD('h.DOC_NO DNO')}))`, id);

function benGiao(id) {
  const s = swap(old(id), 'WITH c AS (SELECT ID FROM', `WITH ${R},${U},c AS (SELECT ID FROM`, id);
  return swap(s, 'AND q.BRANCH_KEY=m.BRANCH_KEY)', `AND q.BRANCH_KEY=m.BRANCH_KEY UNION ${CHILD('h.DOC_HEADER_ID')})`, id);
}

function luong(id) {
  let s = swap(old(id), 'WITH k(I)AS(', `WITH ${R},${S},k(I)AS(`, id);
  const g = '(SELECT SUM(s.DOC_QTY)FROM V_NH_GOODS_SOURCE s WHERE ';
  s = swap(s, g, `CASE WHEN :ORDER_NO IS NULL AND :CONTRACT_NO IS NULL AND ${HAS_R} THEN (SELECT SUM(TO_NUMBER(REGEXP_SUBSTR(TO_CHAR(z.VALUE),'^-?[0-9]+([.][0-9]+)?$'),'999999999999999999D999999','NLS_NUMERIC_CHARACTERS=''.,'''))FROM S7 ${CELL('i', 'GOODS_ID')} ${CELL('z', 'DOC_QTY')} WHERE TO_CHAR(i.VALUE)=:GOODS_ID AND S7.WID IN(SELECT I FROM k))ELSE ${g}`, id);
  return swap(s, 'AND s.GOODS_ID=:GOODS_ID))B FROM DUAL)t', 'AND s.GOODS_ID=:GOODS_ID)END)B FROM DUAL)t', id);
}

function bckq(id) {
  // Tách hai nhánh loại trừ nhau bằng UNION ALL: để CTE dưới OR thì Oracle tính lại theo từng kho.
  let s = swap(old(id), 'SELECT VALUE, LABEL FROM (SELECT w.WAREHOUSE_ID VALUE', `SELECT VALUE, LABEL FROM (SELECT VALUE, LABEL FROM (WITH ${R},${U},${S} SELECT w.WAREHOUSE_ID VALUE,w.NAME LABEL FROM WAREHOUSE w WHERE NVL(:DIRECTION,'IMPORT')='IMPORT' AND w.STATUS=1 AND w.WAREHOUSE_ID IN (SELECT S7.WID FROM S7 JOIN U7 ON U7.CC=S7.CC) ORDER BY w.SORT_ORDER,w.NAME,w.WAREHOUSE_ID) UNION ALL SELECT VALUE, LABEL FROM (SELECT w.WAREHOUSE_ID VALUE`, id);
  s = swap(s, "WHERE w.WH_LEVEL = 'SITE' AND w.STATUS = '1'", `WHERE (NVL(:DIRECTION,'IMPORT')<>'IMPORT' OR EXISTS (WITH ${R},${U},${S} SELECT 1 FROM DUAL WHERE ${NO_NEW})) AND w.WH_LEVEL = 'SITE' AND w.STATUS = '1'`, id);
  return swap(s, 'w.WAREHOUSE_ID) WHERE ROWNUM = 1', 'w.WAREHOUSE_ID)) WHERE ROWNUM = 1', id);
}
function tbnh(id) {
  const s = swap(old(id), "w.STATUS='1' AND w.WAREHOUSE_ID IN (SELECT b.WAREHOUSE_ID", `w.STATUS='1' AND (w.WAREHOUSE_ID IN (WITH ${R},${U} SELECT CC FROM U7) OR EXISTS (WITH ${R},${U} SELECT 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM U7) AND (SELECT COUNT(DISTINCT CC) FROM T7)<=1) AND w.WAREHOUSE_ID IN (SELECT b.WAREHOUSE_ID`, id);
  return swap(s, ') AND ROWNUM=1', ')) AND ROWNUM=1', id);
}

// Hàng / ĐVT / giá đọc V_NH_GOODS_SOURCE theo số QĐ: dòng của nhánh thay cho dòng của QĐ gốc. Không có hợp đồng mới vào nhánh này.
const UP = "SELECT WAREHOUSE_ID FROM WAREHOUSE START WITH WAREHOUSE_ID=TO_NUMBER(:WAREHOUSE_ID) CONNECT BY NOCYCLE PRIOR PARENT_ID=WAREHOUSE_ID";
const hangS = `SELECT TO_NUMBER(TO_CHAR(i.VALUE) DEFAULT NULL ON CONVERSION ERROR) FROM S7 ${CELL('i', 'GOODS_ID')} WHERE :WAREHOUSE_ID IS NULL AND S7.CC IN (SELECT CC FROM U7) OR S7.WID IN (${UP})`;

function lnkHang(id) {
  const from = "AND g.GOODS_ID IN (SELECT TO_NUMBER(TO_CHAR(a.VALUE) DEFAULT NULL ON CONVERSION ERROR) FROM DOC_HEADER q";
  return swap(old(id), from, `AND g.GOODS_ID IN (WITH ${R},${U},${S} ${hangS} UNION ALL SELECT TO_NUMBER(TO_CHAR(a.VALUE) DEFAULT NULL ON CONVERSION ERROR) FROM DOC_HEADER q`, id)
    .replace("q.APPROVAL_STATUS='DaDuyet' AND NOT EXISTS", () => `q.APPROVAL_STATUS='DaDuyet' AND ${NO_R} AND NOT EXISTS`);
}

function bbdcHang(id) {
  // Câu cũ: hàng hợp đồng thuộc hàng của QĐ, không giao nhau thì hiện mọi hàng hợp đồng. Giữ cách lùi đó.
  const v = "SELECT s.GOODS_ID FROM V_NH_GOODS_SOURCE s WHERE s.REF_NO=:DECISION_NO";
  const parts = old(id).split(v);
  if (parts.length !== 3) throw new Error(id + ': mẫu hàng không khớp 2 lần');
  const w = `WITH ${R},${U},${S} ${hangS} UNION ALL ${v} AND ${NO_R}`;
  return parts.join(w);
}

module.exports = {
  old, N,
  NEW: {
    34136: () => luong(34136),
    32242: () => kho(32242, " AND a.LOC_ROLE<>'KK'"), 32688: () => kho(32688, " AND a.LOC_ROLE<>'KK'"), 34103: () => kho(34103, " AND a.LOC_ROLE<>'KK'"),
    27675: () => kho(27675, ''), 34469: () => kho(34469, ''), 5484: () => kho(5484, ''),
    24067: () => bckq(24067), 31596: () => tbnh(31596),
    32254: () => lnkHang(32254), 34454: () => bbdcHang(34454),
    32260: () => gia(32260), 32330: () => gia(32330), 34132: () => gia(34132), 34133: () => gia(34133), 34139: () => gia(34139),
    27656: () => benGiao(27656), 34477: () => benGiao(34477), 32693: () => benGiao(32693),
  },
  THU: [27694, 27693, 27705],
};
if (require.main === module) for (const [id, f] of Object.entries(module.exports.NEW)) { const s = f(); fs.mkdirSync(path.join(__dirname, 'moi'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'moi', id + '.sql'), s); console.log(id, Buffer.byteLength(old(id)), '->', Buffer.byteLength(s)); }
