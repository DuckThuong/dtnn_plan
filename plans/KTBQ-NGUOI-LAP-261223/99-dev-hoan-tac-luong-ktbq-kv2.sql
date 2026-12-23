-- DEV — Hoàn tác 01-dev-tam-luong-ktbq-kv2-thanh-chuyen-vien.sql (nhãn e2e-ktbq-nguoi-lap-261223).
--   SYNC_USER: trả POSITION_ID / ORG_UNIT_ID theo giá trị cũ ghi ở UPDATED_BY '<nhãn>#pos=..;org=..'.
--   WAREHOUSE_PERMISSION: xoá dòng script đã thêm (CREATED_BY = nhãn).
-- CÁCH CHẠY (DBeaver): Ctrl+A → Ctrl+Enter. Chạy lại vô hại.
DECLARE
  c_tag CONSTANT VARCHAR2(60) := 'e2e-ktbq-nguoi-lap-261223';
BEGIN
  FOR r IN (SELECT USER_ID, UPDATED_BY FROM SYNC_USER WHERE UPDATED_BY LIKE c_tag || '#pos=%') LOOP
    UPDATE SYNC_USER
       SET POSITION_ID = TO_NUMBER(REGEXP_SUBSTR(r.UPDATED_BY, 'pos=([0-9]+)', 1, 1, NULL, 1)),
           ORG_UNIT_ID = TO_NUMBER(REGEXP_SUBSTR(r.UPDATED_BY, 'org=([0-9]+)', 1, 1, NULL, 1)),
           UPDATED_BY = c_tag || '-hoan-tac', UPDATED_AT = SYSDATE
     WHERE USER_ID = r.USER_ID;
  END LOOP;
  DELETE FROM WAREHOUSE_PERMISSION WHERE CREATED_BY = c_tag;
  COMMIT;
EXCEPTION WHEN OTHERS THEN ROLLBACK; RAISE;
END;
