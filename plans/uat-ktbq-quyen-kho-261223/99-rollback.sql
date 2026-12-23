-- UAT — Hoàn tác 01-cap-quyen-chi-cuc.sql (nhãn thuongtd6-uat-ktbq-kho-261223).
--   Dòng do script THÊM (CREATED_BY = nhãn, chưa ai sửa sau đó) ⇒ xóa.
--   Dòng do script BẬT (UPDATED_BY = '<nhãn>#cv=..;st=..') ⇒ trả CAN_VIEW / STATUS về giá trị cũ.
-- CÁCH CHẠY (DBeaver, kết nối UAT): Ctrl+A → Ctrl+Enter. Chạy lại vô hại.

DECLARE
  c_tag CONSTANT VARCHAR2(60) := 'thuongtd6-uat-ktbq-kho-261223';
BEGIN
  DELETE FROM WAREHOUSE_PERMISSION
   WHERE CREATED_BY = c_tag AND UPDATED_BY IS NULL;

  FOR r IN (SELECT WH_PERMISSION_ID, UPDATED_BY FROM WAREHOUSE_PERMISSION WHERE UPDATED_BY LIKE c_tag || '#cv=%') LOOP
    UPDATE WAREHOUSE_PERMISSION
       SET CAN_VIEW   = TO_NUMBER(NULLIF(REGEXP_SUBSTR(r.UPDATED_BY, 'cv=([^;]+)', 1, 1, NULL, 1), 'null')),
           STATUS     = TO_NUMBER(NULLIF(REGEXP_SUBSTR(r.UPDATED_BY, 'st=([^;]+)', 1, 1, NULL, 1), 'null')),
           UPDATED_BY = c_tag || '-rollback',
           UPDATED_AT = SYSDATE
     WHERE WH_PERMISSION_ID = r.WH_PERMISSION_ID;
  END LOOP;

  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
