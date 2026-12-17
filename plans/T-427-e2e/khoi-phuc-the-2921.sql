-- T-427 E2E: KHÔI PHỤC thẻ kho có sẵn STOCK_CARD_ID=2921 (TK-2026/998) bị kịch bản E2E lưu nhầm lúc 17/12/2026 11:52:22
-- (chạy lại thiếu biến lọc dòng ⇒ bấm Cập nhật dòng đầu danh sách của thukho_kv3). Chỉ 3 cột bị đổi:
--   BUDGET_REL_CODE  NULL                                   -> 'QHNS-T427-0123456789'
--   UPDATED_BY       'truongvt3-remap-goods-stock-261216'   -> 'thukho_kv3'
--   UPDATED_AT       2026-12-16 22:56:34                     -> 2026-12-17 11:52:22
-- (DESCRIPTION trước/sau đều rỗng — request gửi description rỗng; dòng STOCK_LEDGER không bị đụng: bin-card/update chỉ sửa đầu thẻ.)
-- Giá trị gốc lấy từ response bin-card/search NGAY TRƯỚC lần lưu (updatedBy/updatedAt) + cột BUDGET_REL_CODE mới thêm 11:29 cùng ngày (NULL cho mọi thẻ cũ).
-- Guard: chỉ UPDATE khi hiện trạng đúng như trên; SQL%ROWCOUNT phải = 1.
-- MẶC ĐỊNH DRY-RUN (c_dry = 1): ROLLBACK cuối khối. Chạy thật: bản sao run/khoi-phuc-the-2921-exec.sql (c_dry = 0).
DECLARE
  c_dry CONSTANT PLS_INTEGER := 1;
  v_n   PLS_INTEGER;
BEGIN
  UPDATE STOCK_CARD
     SET BUDGET_REL_CODE = NULL,
         UPDATED_BY      = 'truongvt3-remap-goods-stock-261216',
         UPDATED_AT      = TO_DATE('2026-12-16 22:56:34', 'YYYY-MM-DD HH24:MI:SS')
   WHERE STOCK_CARD_ID = 2921
     AND CARD_NO = 'TK-2026/998'
     AND BUDGET_REL_CODE = 'QHNS-T427-0123456789'
     AND UPDATED_BY = 'thukho_kv3'
     AND UPDATED_AT = TO_DATE('2026-12-17 11:52:22', 'YYYY-MM-DD HH24:MI:SS');
  v_n := SQL%ROWCOUNT;
  IF v_n <> 1 THEN
    RAISE_APPLICATION_ERROR(-20001, 'Khôi phục thẻ 2921: số dòng = ' || v_n || ' (mong 1) — hiện trạng đã khác, dừng');
  END IF;
  IF c_dry = 1 THEN
    ROLLBACK;
  ELSE
    COMMIT;
  END IF;
END;
/
