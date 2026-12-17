-- ROLLBACK bat-quyen-kho-cchn-admin-261214.sql: trả 2 dòng quyền kho của admin_dtnn về đúng trạng thái tuyenhd để lại (11/12 16:27:54). Kỳ vọng 2 dòng.
UPDATE WAREHOUSE_PERMISSION SET STATUS = 0, UPDATED_BY = 'tuyenhd-admin-period-lock-1112', UPDATED_AT = TO_DATE('2026-12-11 16:27:54', 'YYYY-MM-DD HH24:MI:SS')
 WHERE WH_PERMISSION_ID IN (50, 1385) AND USER_ID = '05ef6864-c8af-47eb-b72d-69ce6884d074'
   AND STATUS = 1 AND UPDATED_BY = 'E2E-261214-lead';
