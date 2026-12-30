-- SIT: trả lại chức vụ cũ cho tài khoản do gan-vai-ky.sql đổi. CÁCH CHẠY (DBeaver, kết nối SIT): Ctrl+A rồi Ctrl+Enter.
BEGIN
  UPDATE SYNC_USER
     SET POSITION_ID = TO_NUMBER(REGEXP_SUBSTR(UPDATED_BY, '#pos=(\d+)$', 1, 1, NULL, 1)),
         UPDATED_BY = 'thuongtd6-hoan-tac-261230', UPDATED_AT = SYSDATE
   WHERE UPDATED_BY LIKE 'thuongtd6-sit-tchckt-kv1-261230#pos=%';
  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE;
END;
