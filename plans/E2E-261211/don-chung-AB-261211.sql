-- E2E-261211: dọn dữ liệu test nhóm A (CC-KV3, T-215/T-216) + nhóm B (CC-KV2, T-213). DEV, LEAD chạy.
-- Nguồn: nhom-A/tao-moi.tsv, plans/T-215/tao-moi.tsv, nhom-B/tao-moi.tsv. Không đụng bản ghi có sẵn.

-- Nhóm B: QĐ Chi cục 37732 (12/QĐ-CC-KV2, Đã duyệt, không Xóa được trên giao diện) -> xoá mềm. Kỳ vọng 1 dòng.
UPDATE DOC_HEADER SET STATUS = 0
 WHERE DOC_HEADER_ID = 37732 AND STATUS = 1 AND ABSTRACT LIKE 'E2E-261211-B%';

-- Nhóm A (T-216): NHVK 37741 Dự thảo (giao diện không có Xóa) -> xoá mềm. Kỳ vọng 1 dòng.
UPDATE DOC_HEADER SET STATUS = 0
 WHERE DOC_HEADER_ID = 37741 AND DOC_TYPE_CODE = 'NHVK' AND STATUS = 1;

-- Nhóm A (T-216): 2 tệp ký ngoài mồ côi -> xoá mềm. Kỳ vọng 2 dòng.
UPDATE DOCUMENT SET STATUS = 0
 WHERE DOCUMENT_ID IN (32789, 32798) AND DOCUMENT_NAME = 'E2E-261211-pnk-ky-ngoai.pdf' AND STATUS = 1;

-- Nhóm A (T-215): cờ "Bắt đầu thực hiện" trên QĐ 07/QĐ-CC-KV3 (37390) do E2E bấm -> gỡ. Kỳ vọng 1 dòng.
DELETE FROM DOC_ATTR
 WHERE DOC_ATTR_ID = 851947 AND DOC_HEADER_ID = 37390
   AND FIELD_KEY = 'EXEC_STARTED_BRANCHES' AND VALUE = '90055' AND CREATED_BY = 'luong_chicuc3';
