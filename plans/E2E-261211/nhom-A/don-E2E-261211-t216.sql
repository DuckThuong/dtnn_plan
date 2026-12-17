-- T-216 dọn dữ liệu E2E-261211: xóa mềm. Chạy trên DEV bởi LEAD.
-- PNK 37728, 37738 đã Xóa trên giao diện (STATUS=0), không cần lệnh.
-- NHVK 37741 (Nhập hàng vào kho + 2 serial E2E-261211-SN01/02): giao diện không có thao tác Xóa -> xóa mềm bằng SQL.
UPDATE DOC_HEADER SET STATUS = 0 WHERE DOC_HEADER_ID = 37741 AND DOC_TYPE_CODE = 'NHVK' AND STATUS = 1;
-- Tệp tải lên mồ côi (PNK đã xóa)
UPDATE DOCUMENT SET STATUS = 0 WHERE DOCUMENT_ID IN (32789, 32798) AND DOCUMENT_NAME = 'E2E-261211-pnk-ky-ngoai.pdf' AND STATUS = 1;
COMMIT;
