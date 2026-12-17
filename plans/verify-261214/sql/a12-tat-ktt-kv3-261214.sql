-- E2E-261214 (T-259, A12 LNK): tat quyen kho cua Ke toan truong DUY NHAT tai CC-KV3 (kho 90055, luong_kt_cc3, LNK_k2) -> ca het chan.
-- Chi chay SAU KHI LNK-DC (doi chung) da Gui duyet xong. Cho phep: cho anh @thuongtd6. Ky vong 1 dong.
UPDATE WAREHOUSE_PERMISSION SET STATUS = 0, UPDATED_BY = 'E2E-261214-a12', UPDATED_AT = SYSDATE
 WHERE WH_PERMISSION_ID = 3185 AND USER_ID = 'e568f47e-c670-4d32-9f4d-33ea1a8ded0c' AND WAREHOUSE_ID = 90055
   AND STATUS = 1 AND UPDATED_BY = 'admin_dtnn';
