-- E2E-261211: dọn dữ liệu test nhóm C (T-214: PM-1995 / PM-2004, BBXNKL CC-HN lập bằng admin_dtnn). DEV, LEAD chạy.
-- Nguồn: nhom-C/tao-moi.tsv. 37750 đã Xóa trên giao diện. Không đụng bản ghi có sẵn.

-- 6 BBXNKL test -> xoá mềm. Kỳ vọng 6 dòng.
UPDATE DOC_HEADER SET STATUS = 0
 WHERE DOC_HEADER_ID IN (37743, 37752, 37757, 37760, 37761, 37762)
   AND DOC_TYPE_CODE = 'BBXNKL' AND STATUS = 1;

-- 6 tệp ký ngoài đính kèm khi duyệt -> xoá mềm. Kỳ vọng 6 dòng.
UPDATE DOCUMENT SET STATUS = 0
 WHERE DOCUMENT_ID IN (32805, 32829, 32851, 32861, 32865, 32866)
   AND CREATED_BY = 'admin_dtnn' AND STATUS = 1;
