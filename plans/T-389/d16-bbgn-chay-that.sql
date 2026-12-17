-- *** CHƯA CHẠY *** Oracle DTNN_BUSINESS. T-389 (D16 = V84-Q12), BA-84 Q12: BBGN tổng theo ĐVT trên form + bản in
-- (bien-ban-giao-nhan.md:97-98). Mỗi ĐVT một dòng tổng, thứ tự theo ĐVT xuất hiện trong lưới; áp cả bản in.
--   1) DOC_TYPE_GRID(GOODS).HAS_TOTAL_ROW = 1 (hiện BBGN chưa có dòng tổng lưới) để FE vẽ dòng Cộng.
--   2) 1 luật ACTION_POLICY gắn ô DOC_NO đầu form (mọi chiều, APPLY_WHEN NULL):
--      {"gridTotalsByUnit":{"GOODS":{"quantityField":"ACTUAL_QTY","unitField":"UOM","printTotalField":"TOTAL_QTY","printUnitField":"UOM"}},
--       "gridTotalLabels":{"GOODS":"Cộng"}}
--      FE (gridUnitTotalText) đọc quantityField/unitField → "1.300 kg · 20 Bộ". BE in (DocTemplateRenderServiceImpl.putUnitTotals)
--      đọc thêm printTotalField/printUnitField: ghi đè placeholder ${TOTAL_QTY} và ${UOM} (ô đầu văn bản) bằng N dòng, mỗi dòng 1 ĐVT.
--   Không đụng mẫu in .docx. Luật QDXH 12785 (EXPORT_DIRECTIVE) không đổi.
-- MÃ DRY-RUN: đặt c_dry := 1 (MẶC ĐỊNH) = chỉ in thông báo + ROLLBACK, không ghi gì; c_dry := 0 = ghi thật + COMMIT.
-- Chạy lại nhiều lần được. Cách chạy (DBeaver): Execute script (Alt+X). Không có dòng trống trong khối PL/SQL.
-- Chạy xong: PUT /category/api/doc-type/refresh-cache rồi F5. Khôi phục: update-nhap-hang-261216-d16-bbgn-tong-theo-dvt-ROLLBACK.sql

-- (0) Kiểm TRƯỚC: kỳ vọng HAS_TOTAL_ROW = 0 và 0 luật
SELECT g.GRID_KEY, g.HAS_TOTAL_ROW FROM DOC_TYPE_GRID g JOIN DOC_TYPE t ON t.DOC_TYPE_ID = g.DOC_TYPE_ID
 WHERE t.DOC_TYPE_CODE = 'BBGN' AND g.GRID_KEY = 'GOODS';
SELECT r.DOC_FIELD_RULE_ID, r.RULE_PARAM FROM DOC_FIELD_RULE r JOIN DOC_TYPE_FIELD f ON f.DOC_TYPE_FIELD_ID = r.DOC_TYPE_FIELD_ID
  JOIN DOC_TYPE t ON t.DOC_TYPE_ID = f.DOC_TYPE_ID
 WHERE t.DOC_TYPE_CODE = 'BBGN' AND r.RULE_KIND = 'ACTION_POLICY' AND r.RULE_PARAM LIKE '%gridTotalsByUnit%';

DECLARE
    c_dry CONSTANT NUMBER := 0;
    c_by  CONSTANT VARCHAR2(60) := 'nhap-hang-261216-d16-bbgn-tong-theo-dvt';
    v_cnt   NUMBER;
    v_field NUMBER;
    v_type  NUMBER;
BEGIN
    SELECT t.DOC_TYPE_ID INTO v_type FROM DOC_TYPE t WHERE t.DOC_TYPE_CODE = 'BBGN';
    SELECT COUNT(*) INTO v_cnt FROM DOC_TYPE_GRID g WHERE g.DOC_TYPE_ID = v_type AND g.GRID_KEY = 'GOODS';
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20389, 'BBGN: lưới GOODS khớp ' || v_cnt || ' dòng (cần 1)');
    END IF;
    SELECT COUNT(*) INTO v_cnt FROM DOC_TYPE_FIELD f WHERE f.DOC_TYPE_ID = v_type AND f.FIELD_KEY = 'DOC_NO' AND f.GRID_KEY IS NULL;
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20390, 'BBGN: ô DOC_NO đầu form khớp ' || v_cnt || ' dòng (cần 1)');
    END IF;
    SELECT f.DOC_TYPE_FIELD_ID INTO v_field FROM DOC_TYPE_FIELD f WHERE f.DOC_TYPE_ID = v_type AND f.FIELD_KEY = 'DOC_NO' AND f.GRID_KEY IS NULL;
    UPDATE DOC_TYPE_GRID g SET g.HAS_TOTAL_ROW = 1, g.UPDATED_BY = c_by, g.UPDATED_AT = SYSDATE
     WHERE g.DOC_TYPE_ID = v_type AND g.GRID_KEY = 'GOODS' AND g.HAS_TOTAL_ROW <> 1;
    DBMS_OUTPUT.PUT_LINE('HAS_TOTAL_ROW: ' || SQL%ROWCOUNT || ' dòng đổi');
    SELECT COUNT(*) INTO v_cnt FROM DOC_FIELD_RULE r WHERE r.DOC_TYPE_FIELD_ID = v_field AND r.RULE_KIND = 'ACTION_POLICY' AND r.CREATED_BY = c_by;
    IF v_cnt = 0 THEN
        INSERT INTO DOC_FIELD_RULE (DOC_FIELD_RULE_ID, DOC_TYPE_FIELD_ID, RULE_KIND, RULE_PARAM, APPLY_WHEN, MSG_KEY, SEVERITY, SORT_ORDER,
                                    STATUS, CREATED_BY, CREATED_AT)
        VALUES (SEQ_DOC_FIELD_RULE.NEXTVAL, v_field, 'ACTION_POLICY',
                q'~{"gridTotalsByUnit":{"GOODS":{"quantityField":"ACTUAL_QTY","unitField":"UOM","printTotalField":"TOTAL_QTY","printUnitField":"UOM"}},"gridTotalLabels":{"GOODS":"Cộng"}}~',
                NULL, 'validation.invalid', 'ERROR', 953, 1, c_by, SYSDATE);
        DBMS_OUTPUT.PUT_LINE('Đã thêm luật gridTotalsByUnit');
    ELSE
        DBMS_OUTPUT.PUT_LINE('Đã có luật ' || c_by || ' — bỏ qua');
    END IF;
    IF c_dry = 1 THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');
    ELSE
        COMMIT;
    END IF;
END;
/

-- (2) Kiểm SAU (chạy thật): kỳ vọng HAS_TOTAL_ROW = 1 và 1 luật STATUS 1
SELECT g.GRID_KEY, g.HAS_TOTAL_ROW FROM DOC_TYPE_GRID g JOIN DOC_TYPE t ON t.DOC_TYPE_ID = g.DOC_TYPE_ID
 WHERE t.DOC_TYPE_CODE = 'BBGN' AND g.GRID_KEY = 'GOODS';
SELECT r.DOC_FIELD_RULE_ID, r.RULE_PARAM, r.APPLY_WHEN, r.STATUS FROM DOC_FIELD_RULE r
 WHERE r.RULE_KIND = 'ACTION_POLICY' AND r.CREATED_BY = 'nhap-hang-261216-d16-bbgn-tong-theo-dvt';
