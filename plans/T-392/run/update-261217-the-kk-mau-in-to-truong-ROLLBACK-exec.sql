-- ROLLBACK của update-261217-the-kk-mau-in-to-truong.sql: trả mẫu in Thẻ kiểm kê về bản 261119 (nhãn "TRƯỞNG BAN KIỂM KÊ").
-- ⚠ Trả mẫu thì phải trả cả BPMN stock-card-approval-v1 (bước 3 "Trưởng ban kiểm kê"), nếu không khung ký cấp 3 mất chữ neo.
-- MẶC ĐỊNH DRY-RUN (c_dry = 1): ROLLBACK, không ghi. Chạy thật: c_dry = 0.
DECLARE
  c_dry CONSTANT PLS_INTEGER := 0;
  c_old CONSTANT VARCHAR2(200) := 'category/doc-templates/mauin-the-kiem-ke-261119/2026/11/19/the-kiem-ke-261119_20261119140715000.docx';
  c_new CONSTANT VARCHAR2(200) := 'category/doc-templates/mauin-the-kiem-ke-261217/the-kiem-ke-261217-to-truong.docx';
BEGIN
  UPDATE DOC_TYPE
     SET TEMPLATE_PATH = c_old, UPDATED_BY = 'T-427-D27-ROLLBACK', UPDATED_AT = SYSDATE
   WHERE DOC_TYPE_CODE = 'CT-THE-KK' AND TEMPLATE_PATH = c_new;
  DBMS_OUTPUT.PUT_LINE('CT-THE-KK: trả TEMPLATE_PATH ' || SQL%ROWCOUNT || ' dòng (kỳ vọng 1 / 0 khi chạy lại)');
  IF c_dry = 1 THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('*** DRY-RUN: đã ROLLBACK, chưa ghi gì ***');
  ELSE
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Đã COMMIT');
  END IF;
END;
/

SELECT DOC_TYPE_CODE, TEMPLATE_PATH, UPDATED_BY FROM DOC_TYPE WHERE DOC_TYPE_CODE = 'CT-THE-KK';