-- E2E-261214 (T-260, A12 BKPNK): GO TAM vai Truong diem kho DUY NHAT cua Diem kho Vu Thu (DK-KV3-VT, kho 90056) = tat quyen kho Xem WAREHOUSE_PERMISSION 3284 (thuong_test) -> ca het chan.
-- SELECT truoc (DEV 14/12 13:3x) xac nhan: kho 90056 chi co 1 SITE_HEAD hieu luc (thuong_test, 3284); khong co SITE_HEAD o tang 90055 hay giua. Ky vong UPDATE 1 dong.
-- Chi gio ghi 1 dong; khong xoa cung. ROLLBACK: a12-tat-truong-dk-vu-thu-261214-ROLLBACK.sql. Chay xong lap BKPN thu 2 + Gui duyet, ghi bang chung, bao LEAD chay ROLLBACK ngay.
UPDATE WAREHOUSE_PERMISSION SET STATUS = 0, UPDATED_BY = 'E2E-261214-a12', UPDATED_AT = SYSDATE
 WHERE WH_PERMISSION_ID = 3284 AND USER_ID = '2d9a61ce-d708-43f0-8a7b-6dc5de5535fa' AND WAREHOUSE_ID = 90056
   AND STATUS = 1 AND UPDATED_BY = 'admin_dtnn';
-- Kiem sau: 3284 STATUS=0
SELECT WH_PERMISSION_ID, WAREHOUSE_ID, STATUS, UPDATED_BY FROM WAREHOUSE_PERMISSION WHERE WH_PERMISSION_ID = 3284;