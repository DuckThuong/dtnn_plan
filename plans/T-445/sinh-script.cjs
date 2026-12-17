// Sinh script D48 + ROLLBACK từ old.sql (nguồn đang chạy DEV) và new.sql.
const fs = require('fs');
const path = require('path');
const ROOT = path.dirname(path.dirname(__dirname));
const DB = path.join(ROOT, 'code/backend/config-engine-service/src/main/resources/db');
const NAME = 'update-nhap-hang-261217-d48-tran-dcnb-theo-qd-giao-nv';
const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8').trim();
const OLD = read('old.sql'); const NEW = read('new.sql');
if ((OLD + NEW).includes('~')) throw new Error('trùng dấu bọc chuỗi');
const L_OLD = 'SL dòng Đến của QĐ điều chuyển'; const L_NEW = 'SL dòng điểm kho của QĐ giao NV';

function body({ from, to, label, by, err, done, head, check }) {
  return `${head}
DECLARE
    c_dry   CONSTANT NUMBER := 1;
    c_by    CONSTANT VARCHAR2(100) := '${by}';
    c_label CONSTANT VARCHAR2(200) := '${label}';
    c_from  CONSTANT VARCHAR2(8000) := q'~${from}~';
    c_to    CONSTANT VARCHAR2(8000) := q'~${to}~';
    v_id  NUMBER;
    v_src CLOB;
    v_u   NUMBER := 0;
BEGIN
    FOR t IN (SELECT 'LNK' code FROM DUAL UNION ALL SELECT 'PNK' FROM DUAL) LOOP
        SELECT f.DOC_TYPE_FIELD_ID, f.SOURCE_REF INTO v_id, v_src
          FROM DOC_TYPE_FIELD f JOIN DOC_TYPE d ON d.DOC_TYPE_ID = f.DOC_TYPE_ID
         WHERE d.DOC_TYPE_CODE = t.code AND f.GRID_KEY = 'GOODS' AND f.FIELD_KEY = 'TRANSFER_QUOTA_QTY' AND f.STATUS = 1;
        IF DBMS_LOB.COMPARE(v_src, TO_CLOB(c_to)) = 0 THEN
            DBMS_OUTPUT.PUT_LINE(t.code || ' (' || v_id || '): ${done} — bỏ qua');
        ELSIF DBMS_LOB.COMPARE(v_src, TO_CLOB(c_from)) = 0 THEN
            UPDATE DOC_TYPE_FIELD SET SOURCE_REF = c_to, LABEL = c_label, UPDATED_BY = c_by, UPDATED_AT = SYSDATE
             WHERE DOC_TYPE_FIELD_ID = v_id;
            v_u := v_u + SQL%ROWCOUNT;
            DBMS_OUTPUT.PUT_LINE(t.code || ' (' || v_id || '): đổi nguồn + nhãn');
        ELSE
            RAISE_APPLICATION_ERROR(${err}, t.code || ' (' || v_id || '): nguồn TRANSFER_QUOTA_QTY khác mẫu — dừng, chưa đổi gì');
        END IF;
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('Đổi ' || v_u || ' dòng (kỳ vọng 2 lần đầu, 0 khi chạy lại)');

    IF c_dry = 1 THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');
    ELSE
        COMMIT;
        DBMS_OUTPUT.PUT_LINE('Đã COMMIT. Nhớ PUT /category/api/doc-type/refresh-cache rồi F5.');
    END IF;
END;
/

${check}
`;
}

const select = (muc) => `SELECT '${muc}' MUC, d.DOC_TYPE_CODE, f.DOC_TYPE_FIELD_ID, f.LABEL,
       CASE WHEN INSTR(f.SOURCE_REF, 'k.BRANCH_KEY') > 0 THEN 1 ELSE 0 END THEO_QD_GIAO_NV
  FROM DOC_TYPE_FIELD f JOIN DOC_TYPE d ON d.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE d.DOC_TYPE_CODE IN ('LNK','PNK') AND f.GRID_KEY = 'GOODS' AND f.FIELD_KEY = 'TRANSFER_QUOTA_QTY';`;

fs.writeFileSync(path.join(DB, NAME + '.sql'), body({
  from: OLD, to: NEW, label: L_NEW, by: 'nhap-hang-261217-d48-tran-dcnb', err: -20001, done: 'đã áp D48',
  head: `-- T-445 / D48: trần số lượng ĐCNB (LNK 32601, PNK 34138, GOODS.TRANSFER_QUOTA_QTY) lấy từ lưới WH_ASSIGN của QĐ giao NV.
-- Docs: docs/business 0-thiet-ke-tong-quan.md §4.4.1; lenh-nhap-kho.md:98,111; phieu-nhap-kho.md:105,124,125 (cả hai ca ĐCNB).
-- Trước: chứng từ căn cứ QĐ điều chuyển nội bộ Chi cục thì trần lấy dòng Đến của QĐ đó, không lấy QĐ giao NV.
-- Sau, theo thứ tự (chỉ xét QĐ Đã duyệt, chưa bị thay, dòng thuộc Chi cục của kho đang chọn):
--   1. QĐ giao NV có số = Số QĐ trên chứng từ (hoặc bản thay thế nó)
--   2. QĐ giao NV của nhánh: căn cứ = Số QĐ trên chứng từ (kể cả bản trước / sau khi thay), hoặc cùng BRANCH_KEY
--      Có QĐ giao NV (1, 2) mà không có dòng điểm kho × tên hàng ⇒ trần = 0, không quay về QĐ điều chuyển.
--   3, 4. CHỈ khi Chi cục chưa có QĐ giao NV nào (nhánh cũ): giữ dòng Đến của QĐ điều chuyển như trước, tránh mất trần.
-- Nhãn ô (ẩn): "${L_OLD}" -> "${L_NEW}".
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in kết quả + ROLLBACK; c_dry := 0 = ghi thật + COMMIT. Chạy lại an toàn.
-- Nguồn khác mẫu ⇒ ORA-20001, chưa đổi gì. Chạy thật xong: PUT /category/api/doc-type/refresh-cache rồi F5.
-- ROLLBACK: ${NAME}-ROLLBACK.sql. Khối PL/SQL chạy Ctrl+A → Ctrl+Enter (DBeaver), không Alt+X.
`,
  check: `-- Kiểm SAU (chạy thật): 2 dòng, THEO_QD_GIAO_NV = 1 (dry-run: 0)\n${select('D48')}`,
}));
fs.writeFileSync(path.join(DB, NAME + '-ROLLBACK.sql'), body({
  from: NEW, to: OLD, label: L_OLD, by: 'nhap-hang-261217-d48-tran-dcnb-rb', err: -20002, done: 'đang là bản trước D48',
  head: `-- ROLLBACK T-445 / D48: trả nguồn + nhãn GOODS.TRANSFER_QUOTA_QTY (LNK, PNK) về bản trước D48 (bản 261214-v84-quota).
-- Script gốc: ${NAME}.sql
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in + ROLLBACK; c_dry := 0 = ghi thật + COMMIT. Chạy lại an toàn.
-- Chạy thật xong: PUT /category/api/doc-type/refresh-cache rồi F5. Khối PL/SQL chạy Ctrl+A → Ctrl+Enter.
`,
  check: `-- Kiểm SAU (chạy thật): 2 dòng, THEO_QD_GIAO_NV = 0\n${select('D48_ROLLBACK')}`,
}));
console.log('đã sinh 2 tệp');
