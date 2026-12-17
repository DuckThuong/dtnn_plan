-- BỎ — không chạy. (LEAD chốt 14/12: chỉ dùng plans/verify-261214/sql/a12-tat-ktt-kv3-261214.sql mã 543b2025f6fd / ROLLBACK c52a3366c5cd)
-- E2E-261214 (T-259, A12 LNK): GO TAM nguoi ky cap 1 'Phong TCKT' (luong_kt_cc3, CHIEF_ACCOUNTANT) cua Chi cuc KV3 = tat quyen kho Xem WAREHOUSE_PERMISSION 3185 @ kho 90055 -> LNK 38024 het chan cap 1.
-- SELECT truoc (DEV 14/12): trong pham vi 90055/90056 chi co 1 nguoi mang vai CHIEF_ACCOUNTANT (luong_kt_cc3, 3185, STATUS=1, UPDATED_BY=admin_dtnn 2026-12-09 18:04:45). Ky vong UPDATE 1 dong.
-- Chi 1 dong, khong xoa cung. ROLLBACK: a12-go-ketoan-cc3-261214-ROLLBACK.sql (chay ngay sau khi chup bang chung).
UPDATE WAREHOUSE_PERMISSION SET STATUS = 0, UPDATED_BY = 'E2E-261214-a12', UPDATED_AT = SYSDATE
 WHERE WH_PERMISSION_ID = 3185 AND USER_ID = 'e568f47e-c670-4d32-9f4d-33ea1a8ded0c' AND WAREHOUSE_ID = 90055
   AND STATUS = 1 AND UPDATED_BY = 'admin_dtnn';
-- Kiem sau: 3185 STATUS=0
SELECT WH_PERMISSION_ID, WAREHOUSE_ID, STATUS, UPDATED_BY FROM WAREHOUSE_PERMISSION WHERE WH_PERMISSION_ID = 3185;