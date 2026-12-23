-- SIT — HOÀN TÁC 01-gan-ben-giao-nhan.sql (nhãn 'thuongtd6-sit-bgk-dk1415-261223').
--   · SYNC_USER: trả POSITION_ID cũ ghi trong UPDATED_BY '<nhãn>#pos=<id>'. Dòng IAM đã ghi đè (mất nhãn) thì không đụng.
--   · WAREHOUSE_PERMISSION: xoá dòng script thêm; dòng script bật thì trả CAN_VIEW / STATUS cũ.
-- CÁCH CHẠY (DBeaver, SIT): Ctrl+A → Ctrl+Enter.

DECLARE
  c_tag CONSTANT VARCHAR2(60) := 'thuongtd6-sit-bgk-dk1415-261223';
BEGIN
  UPDATE SYNC_USER
     SET POSITION_ID = CASE WHEN SUBSTR(UPDATED_BY, LENGTH(c_tag) + 6) = 'null' THEN NULL
                            ELSE TO_NUMBER(SUBSTR(UPDATED_BY, LENGTH(c_tag) + 6)) END,
         UPDATED_BY  = c_tag || '-rollback',
         UPDATED_AT  = SYSDATE
   WHERE UPDATED_BY LIKE c_tag || '#pos=%';

  DELETE FROM WAREHOUSE_PERMISSION WHERE CREATED_BY = c_tag;

  UPDATE WAREHOUSE_PERMISSION
     SET CAN_VIEW = CASE WHEN REGEXP_SUBSTR(UPDATED_BY, 'cv=([^;]+)', 1, 1, NULL, 1) = 'null' THEN NULL
                         ELSE TO_NUMBER(REGEXP_SUBSTR(UPDATED_BY, 'cv=([^;]+)', 1, 1, NULL, 1)) END,
         STATUS   = CASE WHEN REGEXP_SUBSTR(UPDATED_BY, 'st=(.+)$', 1, 1, NULL, 1) = 'null' THEN NULL
                         ELSE TO_NUMBER(REGEXP_SUBSTR(UPDATED_BY, 'st=(.+)$', 1, 1, NULL, 1)) END,
         UPDATED_BY = c_tag || '-rollback',
         UPDATED_AT = SYSDATE
   WHERE UPDATED_BY LIKE c_tag || '#cv=%';

  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
