-- T-428 / D25 (= V84-Q23, BA-84:48): Thẻ kho — Mã QHNS nhập tay ≤ 20 ký tự (the-kho.md:114).
-- Thêm cột STOCK_CARD.BUDGET_REL_CODE VARCHAR2(20 CHAR) NULL. Thẻ cũ để trống (không backfill).
-- Không cần seed rule: sinh số Thẻ kho/Thẻ KK (D28) là việc riêng, không nằm trong script này.
-- Chạy lại được (bỏ qua nếu cột đã có). MẶC ĐỊNH DRY-RUN (c_dry = 1): chỉ in việc sẽ làm, KHÔNG ghi.
-- Muốn chạy thật: đổi c_dry thành 0 — CHỈ sau khi có OK của anh.
-- ROLLBACK: migrate-261217-stock-card-budget-rel-code-ROLLBACK.sql

DECLARE
  c_dry CONSTANT PLS_INTEGER := 0;   -- 1 = dry-run, 0 = chạy thật
  v_cnt PLS_INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_cnt FROM USER_TAB_COLUMNS WHERE TABLE_NAME = 'STOCK_CARD' AND COLUMN_NAME = 'BUDGET_REL_CODE';
  IF v_cnt > 0 THEN
    DBMS_OUTPUT.PUT_LINE('STOCK_CARD.BUDGET_REL_CODE đã có — bỏ qua');
  ELSIF c_dry = 1 THEN
    DBMS_OUTPUT.PUT_LINE('[DRY-RUN] sẽ chạy: ALTER TABLE STOCK_CARD ADD (BUDGET_REL_CODE VARCHAR2(20 CHAR))');
  ELSE
    EXECUTE IMMEDIATE 'ALTER TABLE STOCK_CARD ADD (BUDGET_REL_CODE VARCHAR2(20 CHAR))';
    EXECUTE IMMEDIATE 'COMMENT ON COLUMN STOCK_CARD.BUDGET_REL_CODE IS ''Mã QHNS nhập tay của Thẻ kho (≤20), sửa được khi Dự thảo; in ở đầu bản in S21-H. Thẻ cũ để trống''';
    DBMS_OUTPUT.PUT_LINE('Đã thêm STOCK_CARD.BUDGET_REL_CODE');
  END IF;
END;
/

-- Kiểm (mong đợi 1 dòng, CHAR_LENGTH 20 sau khi chạy thật)
SELECT COLUMN_NAME, DATA_TYPE, CHAR_LENGTH, NULLABLE FROM USER_TAB_COLUMNS
 WHERE TABLE_NAME = 'STOCK_CARD' AND COLUMN_NAME = 'BUDGET_REL_CODE';