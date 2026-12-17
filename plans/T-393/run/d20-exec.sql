-- Oracle DTNN_BUSINESS. T-409 (D20 = V84-Q15), BA-84 Q15 (quan-ly-van-ban.md:184,247): QĐ kiểm kê chỉ CẢNH BÁO (không chặn lưu) đúng 2 ca
-- lệch giữa ô Loại kiểm kê (STOCKTAKE_KIND) và việc có / không có căn cứ (Số văn bản căn cứ = DECISION_NO), áp cho loại văn bản
-- "QĐ kiểm kê định kỳ/đột xuất" của Chi cục (DECISION_KIND). Ca khớp và "Tổng kiểm kê" không cảnh báo.
--   Ca 1: trống căn cứ nhưng chọn Đột xuất  → REQUIRED + WARN trên DECISION_NO   (cảnh báo khi DECISION_NO trống)
--   Ca 2: có căn cứ nhưng chọn Định kỳ      → MAX_LEN 0 + WARN trên DECISION_NO  (cảnh báo khi DECISION_NO có giá trị — dài > 0)
-- SEVERITY = WARN: BE gom câu vào DocHeaderDto.warning (DocValidationWarnings), FE toast — luật KHÔNG chặn lưu. MAX_LEN WARN + APPLY_WHEN
-- không đặt maxlength cho ô nhập (FE maxLengthOf bỏ luật WARN / có APPLY_WHEN).
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in thông báo + ROLLBACK, không ghi gì; c_dry := 0 = ghi thật + COMMIT.
-- Chạy lại nhiều lần được. Cách chạy (DBeaver): Execute script (Alt+X). Không có dòng trống trong khối PL/SQL.
-- Chạy xong: PUT /category/api/doc-type/refresh-cache rồi F5. Khôi phục: update-nhap-hang-261216-d20-qdnh-kiem-ke-canh-bao-loai-can-cu-ROLLBACK.sql

-- (0) Kiểm TRƯỚC: kỳ vọng 0 luật của script này
SELECT r.DOC_FIELD_RULE_ID, r.RULE_KIND, r.SEVERITY FROM DOC_FIELD_RULE r
 WHERE r.CREATED_BY = 'nhap-hang-261216-d20-qdnh-kiem-ke-canh-bao';

DECLARE
    c_dry CONSTANT NUMBER := 0;
    c_by  CONSTANT VARCHAR2(60) := 'nhap-hang-261216-d20-qdnh-kiem-ke-canh-bao';
    v_cnt   NUMBER;
    v_field NUMBER;
    v_type  NUMBER;
BEGIN
    SELECT t.DOC_TYPE_ID INTO v_type FROM DOC_TYPE t WHERE t.DOC_TYPE_CODE = 'QDNH';
    SELECT COUNT(*) INTO v_cnt FROM DOC_TYPE_FIELD f WHERE f.DOC_TYPE_ID = v_type AND f.FIELD_KEY = 'DECISION_NO' AND f.GRID_KEY IS NULL AND f.STATUS = 1;
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20409, 'QDNH: ô DECISION_NO đầu form khớp ' || v_cnt || ' dòng (cần 1)');
    END IF;
    SELECT COUNT(*) INTO v_cnt FROM DOC_TYPE_FIELD f WHERE f.DOC_TYPE_ID = v_type AND f.FIELD_KEY = 'STOCKTAKE_KIND' AND f.GRID_KEY IS NULL AND f.STATUS = 1;
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20410, 'QDNH: ô STOCKTAKE_KIND đầu form khớp ' || v_cnt || ' dòng (cần 1)');
    END IF;
    SELECT f.DOC_TYPE_FIELD_ID INTO v_field FROM DOC_TYPE_FIELD f WHERE f.DOC_TYPE_ID = v_type AND f.FIELD_KEY = 'DECISION_NO' AND f.GRID_KEY IS NULL AND f.STATUS = 1;
    -- Ca 1: trống căn cứ + Đột xuất
    SELECT COUNT(*) INTO v_cnt FROM DOC_FIELD_RULE r WHERE r.DOC_TYPE_FIELD_ID = v_field AND r.CREATED_BY = c_by AND r.RULE_KIND = 'REQUIRED';
    IF v_cnt = 0 THEN
        INSERT INTO DOC_FIELD_RULE (DOC_FIELD_RULE_ID, DOC_TYPE_FIELD_ID, RULE_KIND, RULE_PARAM, APPLY_WHEN, MSG_KEY, SEVERITY, SORT_ORDER, STATUS, CREATED_BY, CREATED_AT)
        VALUES (SEQ_DOC_FIELD_RULE.NEXTVAL, v_field, 'REQUIRED', NULL,
                q'~DECISION_KIND = 'QĐ kiểm kê định kỳ/đột xuất' AND STOCKTAKE_KIND = 'DotXuat'~',
                'Loại kiểm kê là Đột xuất nhưng chưa có Số văn bản căn cứ (Quyết định kiểm kê từ Cục). Bạn vẫn có thể lưu.',
                'WARN', 960, 1, c_by, SYSDATE);
        DBMS_OUTPUT.PUT_LINE('Đã thêm luật WARN ca 1 (Đột xuất, trống căn cứ)');
    ELSE
        DBMS_OUTPUT.PUT_LINE('Đã có luật ca 1 — bỏ qua');
    END IF;
    -- Ca 2: có căn cứ + Định kỳ
    SELECT COUNT(*) INTO v_cnt FROM DOC_FIELD_RULE r WHERE r.DOC_TYPE_FIELD_ID = v_field AND r.CREATED_BY = c_by AND r.RULE_KIND = 'MAX_LEN';
    IF v_cnt = 0 THEN
        INSERT INTO DOC_FIELD_RULE (DOC_FIELD_RULE_ID, DOC_TYPE_FIELD_ID, RULE_KIND, RULE_PARAM, APPLY_WHEN, MSG_KEY, SEVERITY, SORT_ORDER, STATUS, CREATED_BY, CREATED_AT)
        VALUES (SEQ_DOC_FIELD_RULE.NEXTVAL, v_field, 'MAX_LEN', '0',
                q'~DECISION_KIND = 'QĐ kiểm kê định kỳ/đột xuất' AND STOCKTAKE_KIND = 'DinhKy'~',
                'Loại kiểm kê là Định kỳ nhưng đã có Số văn bản căn cứ (Quyết định kiểm kê từ Cục). Bạn vẫn có thể lưu.',
                'WARN', 961, 1, c_by, SYSDATE);
        DBMS_OUTPUT.PUT_LINE('Đã thêm luật WARN ca 2 (Định kỳ, có căn cứ)');
    ELSE
        DBMS_OUTPUT.PUT_LINE('Đã có luật ca 2 — bỏ qua');
    END IF;
    IF c_dry = 1 THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');
    ELSE
        COMMIT;
    END IF;
END;
/

-- (2) Kiểm SAU (chạy thật): kỳ vọng 2 luật STATUS 1 (dry-run: 0)
SELECT r.DOC_FIELD_RULE_ID, r.RULE_KIND, r.SEVERITY, r.APPLY_WHEN, r.MSG_KEY, r.STATUS FROM DOC_FIELD_RULE r
 WHERE r.CREATED_BY = 'nhap-hang-261216-d20-qdnh-kiem-ke-canh-bao';
