-- E2E-261214 (T-247): bật lại quyền kho Chi cục CC-HN (kho 6) + Điểm kho DK-HN-01 (kho 9) cho admin_dtnn để verify PM-2062 / PM-1990 / PM-1947 / PM-2064 ca 1 PNK.
-- Anh @thuongtd6 cho phép 14/12 10:09. Hai dòng này do 'tuyenhd-admin-period-lock-1112' tắt lúc 2026-12-11 16:27:54.
-- Verify xong chạy ROLLBACK để trả đúng trạng thái của tuyenhd. Kỳ vọng 2 dòng.
UPDATE WAREHOUSE_PERMISSION SET STATUS = 1, UPDATED_BY = 'E2E-261214-lead', UPDATED_AT = SYSDATE
 WHERE WH_PERMISSION_ID IN (50, 1385) AND USER_ID = '05ef6864-c8af-47eb-b72d-69ce6884d074'
   AND STATUS = 0 AND UPDATED_BY = 'tuyenhd-admin-period-lock-1112';
