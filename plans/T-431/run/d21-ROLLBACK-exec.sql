-- ROLLBACK T-431 / D21: trả câu nguồn lưới BBKK 1196 về bản trước khi lọc theo cặp (điểm kho × tên hàng) của QĐ
-- (gỡ 4 CTE qr/wt/gt/qp và điều kiện NOT EXISTS ... qp). Script gốc: update-nhap-hang-261217-d21-bbkk-nap-theo-cap-qd.sql
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in + ROLLBACK; c_dry := 0 = ghi thật + COMMIT. Chạy lại an toàn.
-- Chạy thật xong: PUT /category/api/doc-type/refresh-cache rồi F5. Khối PL/SQL chạy Ctrl+A → Ctrl+Enter.

DECLARE
    c_dry CONSTANT NUMBER := 0;
    c_by  CONSTANT VARCHAR2(100) := 'nhap-hang-261217-d21-bbkk-cap-qd-rollback';
    v_sql VARCHAR2(32000);
    v_s   NUMBER;
    v_e   NUMBER;
    v_u   NUMBER := 0;
    c_start CONSTANT VARCHAR2(60) := q'~),qr AS (SELECT TO_NUMBER~';
    c_end   CONSTANT VARCHAR2(60) := q'~JOIN gt ON gt.RG=qr.RG)~';
    c_cond  CONSTANT VARCHAR2(300) := q'~WHERE x.Q<>0 AND (NOT EXISTS (SELECT 1 FROM qr) OR EXISTS (SELECT 1 FROM qp WHERE qp.WID=x.W AND qp.GID=x.G)) AND (:CATEGORY_CODES~';
BEGIN
    SELECT SOURCE_REF INTO v_sql FROM DOC_TYPE_GRID WHERE DOC_TYPE_GRID_ID = 1196 AND GRID_KEY = 'STOCKTAKE_RESULT';
    IF INSTR(v_sql, ':DECISION_NO') = 0 THEN
        DBMS_OUTPUT.PUT_LINE('Lưới 1196 chưa có :DECISION_NO — không có gì để khôi phục');
    ELSE
        v_s := INSTR(v_sql, c_start);
        v_e := INSTR(v_sql, c_end);
        IF v_s = 0 OR v_e = 0 OR INSTR(v_sql, c_cond) = 0 THEN
            RAISE_APPLICATION_ERROR(-20001, 'Không thấy mẫu của bản D21 — dừng, chưa đổi gì');
        END IF;
        v_sql := SUBSTR(v_sql, 1, v_s) || SUBSTR(v_sql, v_e + LENGTH(c_end));  -- giữ lại ")" đóng CTE w
        v_sql := REPLACE(v_sql, c_cond, 'WHERE x.Q<>0 AND (:CATEGORY_CODES');
        UPDATE DOC_TYPE_GRID SET SOURCE_REF = v_sql, UPDATED_BY = c_by, UPDATED_AT = SYSDATE WHERE DOC_TYPE_GRID_ID = 1196;
        v_u := SQL%ROWCOUNT;
    END IF;
    DBMS_OUTPUT.PUT_LINE('Lưới 1196: khôi phục ' || v_u || ' dòng (kỳ vọng 1 lần đầu, 0 khi chạy lại)');
    IF c_dry = 1 THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');
    ELSE
        COMMIT;
        DBMS_OUTPUT.PUT_LINE('Đã COMMIT. Nhớ PUT /category/api/doc-type/refresh-cache rồi F5.');
    END IF;
END;
/

-- Kiểm SAU (chạy thật): CON_DECISION_NO = 0
SELECT 'D21_ROLLBACK' MUC, COUNT(*) SO, SUM(CASE WHEN INSTR(SOURCE_REF, ':DECISION_NO') > 0 THEN 1 ELSE 0 END) CON_DECISION_NO
  FROM DOC_TYPE_GRID WHERE DOC_TYPE_GRID_ID = 1196;
