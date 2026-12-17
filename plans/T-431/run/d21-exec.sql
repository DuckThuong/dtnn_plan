-- T-431 / D21 (= V84-Q14) Bug: BBKK chỉ nạp dòng tồn khớp CẶP (điểm kho × tên hàng) của QĐ kiểm kê mở nhánh.
-- Docs: docs/business chi-cuc-bb-kk.md:69 ("áp theo cặp (điểm kho × tên hàng) của từng dòng QĐ"); BA-84:41.
-- Lỗi E2E 17/12 (T-394): QĐ chỉ có Muối, BBKK lô 311 vẫn nạp Gạo — câu nguồn lưới 1196 không đụng tới dòng QĐ.
-- CHỈ ĐỔI CẤU HÌNH (không đổi Java): BE bind :TEN trong câu SQL nguồn lưới theo giá trị ô cùng tên trên form
--   (DocGridRowSourceService.run + sourceParams) nên chỉ cần thêm :DECISION_NO vào câu SQL — FE tự gửi và tự nạp lại khi đổi QĐ.
--   Không cần DOC_TYPE_GRID_PARAM (BE không đọc bảng này).
-- Sửa DOC_TYPE_GRID 1196 (BBKK, STOCKTAKE_RESULT):
--   (1) thêm CTE qr = các dòng (WAREHOUSE_ID, GOODS_ID) của lưới PERIODIC_STOCKTAKE trong QĐ QDNH có DOC_NO = :DECISION_NO;
--       wt/gt = cây con của điểm kho / của mặt hàng ở mỗi dòng (hàng con của mặt hàng QĐ cũng khớp); qp = cặp được phép (WID, GID).
--   (2) thêm điều kiện: NOT EXISTS (SELECT 1 FROM qr) OR cặp (x.W, x.G) thuộc qp.
--       QĐ không chọn được / không có dòng (BB cũ, thiếu :DECISION_NO) ⇒ qr rỗng ⇒ KHÔNG lọc, giữ hành vi cũ.
--       QĐ có dòng mà lô không có cặp nào khớp ⇒ bảng rỗng.
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in kết quả + ROLLBACK, không ghi gì; c_dry := 0 = ghi thật + COMMIT.
-- Chạy lại an toàn (đã áp thì bỏ qua). Thiếu mẫu cũ ⇒ ORA-20001, chưa đổi gì. Chạy thật xong: PUT /category/api/doc-type/refresh-cache rồi F5.
-- ROLLBACK: update-nhap-hang-261217-d21-bbkk-nap-theo-cap-qd-ROLLBACK.sql
-- Khối PL/SQL chạy Ctrl+A → Ctrl+Enter (DBeaver), không Alt+X.

DECLARE
    c_dry CONSTANT NUMBER := 0;
    c_by  CONSTANT VARCHAR2(100) := 'nhap-hang-261217-d21-bbkk-cap-qd';
    v_sql VARCHAR2(32000);
    v_u   NUMBER := 0;

    c_a1 CONSTANT VARCHAR2(200) := q'~CONNECT BY PRIOR WAREHOUSE_ID=PARENT_ID) SELECT '1' NH_SOURCE_ROW~';
    c_a2 CONSTANT VARCHAR2(200) := q'~WHERE x.Q<>0 AND (:CATEGORY_CODES~';
    c_cte CONSTANT VARCHAR2(4000) :=
        q'~),qr AS (SELECT TO_NUMBER(a.VALUE DEFAULT NULL ON CONVERSION ERROR) RW,TO_NUMBER(b.VALUE DEFAULT NULL ON CONVERSION ERROR) RG FROM DOC_HEADER h JOIN DOC_GRID_ATTR a ON a.DOC_HEADER_ID=h.DOC_HEADER_ID AND a.GRID_KEY='PERIODIC_STOCKTAKE' AND a.FIELD_KEY='WAREHOUSE_ID' JOIN DOC_GRID_ATTR b ON b.DOC_HEADER_ID=a.DOC_HEADER_ID AND b.GRID_KEY=a.GRID_KEY AND b.ROW_NO=a.ROW_NO AND b.FIELD_KEY='GOODS_ID' WHERE h.DOC_TYPE_CODE='QDNH' AND h.DIRECTION='IMPORT' AND h.STATUS=1 AND h.DOC_NO=:DECISION_NO),~'
        || q'~wt AS (SELECT CONNECT_BY_ROOT WAREHOUSE_ID RW,WAREHOUSE_ID WID FROM WAREHOUSE START WITH WAREHOUSE_ID IN (SELECT RW FROM qr) CONNECT BY NOCYCLE PRIOR WAREHOUSE_ID=PARENT_ID),~'
        || q'~gt AS (SELECT CONNECT_BY_ROOT GOODS_ID RG,GOODS_ID GID FROM GOODS START WITH GOODS_ID IN (SELECT RG FROM qr) CONNECT BY NOCYCLE PRIOR GOODS_ID=PARENT_ID),~'
        || q'~qp AS (SELECT DISTINCT wt.WID,gt.GID FROM qr JOIN wt ON wt.RW=qr.RW JOIN gt ON gt.RG=qr.RG)~';
    c_cond CONSTANT VARCHAR2(500) :=
        q'~WHERE x.Q<>0 AND (NOT EXISTS (SELECT 1 FROM qr) OR EXISTS (SELECT 1 FROM qp WHERE qp.WID=x.W AND qp.GID=x.G)) AND (:CATEGORY_CODES~';

    v_n NUMBER;
BEGIN
    SELECT SOURCE_REF INTO v_sql FROM DOC_TYPE_GRID
     WHERE DOC_TYPE_GRID_ID = 1196 AND GRID_KEY = 'STOCKTAKE_RESULT'
       AND DOC_TYPE_ID = (SELECT DOC_TYPE_ID FROM DOC_TYPE WHERE DOC_TYPE_CODE = 'BBKK');

    IF INSTR(v_sql, ':DECISION_NO') > 0 THEN
        DBMS_OUTPUT.PUT_LINE('Lưới 1196 đã có :DECISION_NO — bỏ qua (chạy lại an toàn)');
    ELSE
        IF INSTR(v_sql, c_a1) = 0 OR INSTR(v_sql, c_a2) = 0 THEN
            RAISE_APPLICATION_ERROR(-20001, 'Không thấy mẫu cũ của câu nguồn lưới 1196 — dừng, chưa đổi gì');
        END IF;
        v_sql := REPLACE(v_sql, c_a1, 'CONNECT BY PRIOR WAREHOUSE_ID=PARENT_ID' || c_cte || ' SELECT ''1'' NH_SOURCE_ROW');
        v_sql := REPLACE(v_sql, c_a2, c_cond);
        UPDATE DOC_TYPE_GRID SET SOURCE_REF = v_sql, UPDATED_BY = c_by, UPDATED_AT = SYSDATE WHERE DOC_TYPE_GRID_ID = 1196;
        v_u := SQL%ROWCOUNT;
    END IF;

    SELECT COUNT(*) INTO v_n FROM DOC_TYPE_GRID WHERE DOC_TYPE_GRID_ID = 1196 AND INSTR(SOURCE_REF, ':DECISION_NO') > 0;
    DBMS_OUTPUT.PUT_LINE('Lưới 1196: đổi ' || v_u || ' dòng (kỳ vọng 1 lần đầu, 0 khi chạy lại); có :DECISION_NO = ' || v_n || ' (kỳ vọng 1)');

    IF c_dry = 1 THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');
    ELSE
        COMMIT;
        DBMS_OUTPUT.PUT_LINE('Đã COMMIT. Nhớ PUT /category/api/doc-type/refresh-cache rồi F5.');
    END IF;
END;
/

-- Kiểm SAU (chạy thật): DAT = 1 (dry-run: DAT = 0)
SELECT 'D21_LUOI_1196' MUC, COUNT(*) SO,
       SUM(CASE WHEN INSTR(SOURCE_REF, ':DECISION_NO') > 0 AND INSTR(SOURCE_REF, 'FROM qp WHERE qp.WID=x.W') > 0 THEN 1 ELSE 0 END) DAT
  FROM DOC_TYPE_GRID WHERE DOC_TYPE_GRID_ID = 1196;
