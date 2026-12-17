-- T-445 / D48: câu báo vượt trần ĐCNB của LNK (luật 11305) nói chung "theo QĐ".
-- Trước: "dòng Đến trên QĐ điều chuyển" — sai nguồn, vì trần nay lấy từ QĐ giao NV; nhánh cũ chưa có QĐ giao NV vẫn lấy dòng Đến.
-- PNK (luật 12303) đổi ở khoá i18n businessMinutes.validation.transferQtyExceeded, không cần script.
-- ROLLBACK: update-nhap-hang-261217-d48-cau-bao-vuot-tran-lnk-ROLLBACK.sql
-- MÃ DRY-RUN: c_dry := 1 (MẶC ĐỊNH) = chỉ in kết quả + ROLLBACK; c_dry := 0 = ghi thật + COMMIT. Chạy lại an toàn.
-- Luật khác mẫu ⇒ ORA-20001, chưa đổi gì. Chạy thật xong: PUT /category/api/doc-type/refresh-cache rồi F5.
-- Khối PL/SQL chạy Ctrl+A → Ctrl+Enter (DBeaver), không Alt+X.

DECLARE
    c_dry  CONSTANT NUMBER := 1;
    c_by   CONSTANT VARCHAR2(100) := 'nhap-hang-261217-d48-cau-bao';
    c_from CONSTANT VARCHAR2(200) := 'Số lượng nhập kho vượt số lượng còn lại của dòng Đến trên QĐ điều chuyển. Số lượng dòng Đến: {1} {UOM}; đã lập: {2} {UOM}; còn lại tối đa: {3} {UOM}.';
    c_to   CONSTANT VARCHAR2(200) := 'Số lượng nhập kho vượt số lượng còn lại của điểm kho theo QĐ. Số lượng theo QĐ: {1} {UOM}; đã lập: {2} {UOM}; còn lại tối đa: {3} {UOM}.';
    v_n    NUMBER;
BEGIN
    UPDATE DOC_FIELD_RULE SET MSG_KEY = c_to, UPDATED_BY = c_by, UPDATED_AT = SYSDATE
     WHERE DOC_FIELD_RULE_ID = 11305 AND RULE_KIND = 'SUM_SCOPED' AND COMPARE_FIELD = 'TRANSFER_QUOTA_QTY' AND MSG_KEY = c_from;
    v_n := SQL%ROWCOUNT;
    IF v_n = 0 THEN
        SELECT COUNT(*) INTO v_n FROM DOC_FIELD_RULE WHERE DOC_FIELD_RULE_ID = 11305 AND MSG_KEY = c_to;
        IF v_n <> 1 THEN
            RAISE_APPLICATION_ERROR(-20001, 'Luật 11305: câu báo khác mẫu — dừng, chưa đổi gì');
        END IF;
        DBMS_OUTPUT.PUT_LINE('Luật 11305: đã đổi từ trước — bỏ qua');
    ELSE
        DBMS_OUTPUT.PUT_LINE('Luật 11305: đổi ' || v_n || ' dòng (kỳ vọng 1)');
    END IF;

    IF c_dry = 1 THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì. Đặt c_dry := 0 để ghi thật ***');
    ELSE
        COMMIT;
        DBMS_OUTPUT.PUT_LINE('Đã COMMIT. Nhớ PUT /category/api/doc-type/refresh-cache rồi F5.');
    END IF;
END;
/

-- Kiểm SAU (chạy thật): 1 dòng, MSG_KEY có "theo QĐ"
SELECT DOC_FIELD_RULE_ID, MSG_KEY, UPDATED_BY FROM DOC_FIELD_RULE WHERE DOC_FIELD_RULE_ID = 11305;
