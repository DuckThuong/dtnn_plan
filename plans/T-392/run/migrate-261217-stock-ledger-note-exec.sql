-- T-429 / D33 (= V84-Q26, BA-84:51): Thẻ kiểm kê — ghi chú từng dòng ≤ 500 ký tự (the-kiem-ke.md:84).
-- Thêm cột STOCK_LEDGER.LINE_NOTE VARCHAR2(500 CHAR) NULL. Thẻ cũ để trống. Thẻ kho không dùng cột này.
-- Chạy lại được (bỏ qua nếu cột đã có). MẶC ĐỊNH DRY-RUN (c_dry = 1): chỉ in việc sẽ làm, KHÔNG ghi.
-- Muốn chạy thật: đổi c_dry thành 0 — CHỈ sau khi có OK của anh.
-- ROLLBACK: migrate-261217-stock-ledger-note-ROLLBACK.sql

DECLARE
  c_dry CONSTANT PLS_INTEGER := 0;   -- 1 = dry-run, 0 = chạy thật
  v_cnt PLS_INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_cnt FROM USER_TAB_COLUMNS WHERE TABLE_NAME = 'STOCK_LEDGER' AND COLUMN_NAME = 'LINE_NOTE';
  IF v_cnt > 0 THEN
    DBMS_OUTPUT.PUT_LINE('STOCK_LEDGER.LINE_NOTE đã có — bỏ qua');
  ELSIF c_dry = 1 THEN
    DBMS_OUTPUT.PUT_LINE('[DRY-RUN] sẽ chạy: ALTER TABLE STOCK_LEDGER ADD (LINE_NOTE VARCHAR2(500 CHAR))');
  ELSE
    EXECUTE IMMEDIATE 'ALTER TABLE STOCK_LEDGER ADD (LINE_NOTE VARCHAR2(500 CHAR))';
    EXECUTE IMMEDIATE 'COMMENT ON COLUMN STOCK_LEDGER.LINE_NOTE IS ''Ghi chú từng dòng của Thẻ kiểm kê (≤500), chỉ sửa ở Dự thảo; in ở cột Ghi chú''';
    DBMS_OUTPUT.PUT_LINE('Đã thêm STOCK_LEDGER.LINE_NOTE');
  END IF;
END;
/

-- Kiểm (mong đợi 1 dòng, DATA_LENGTH 2000 byte, CHAR_LENGTH 500 sau khi chạy thật)
SELECT COLUMN_NAME, DATA_TYPE, CHAR_LENGTH, NULLABLE FROM USER_TAB_COLUMNS
 WHERE TABLE_NAME = 'STOCK_LEDGER' AND COLUMN_NAME = 'LINE_NOTE';