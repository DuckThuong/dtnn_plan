-- E2E-261211 nhóm B (T-213 / T-217) — script dọn dữ liệu. MÃ TỆP UTF-8. DO LEAD CHẠY — thành viên KHÔNG tự chạy.
-- Nguồn ID: tao-moi.tsv (chỉ 1 chứng từ: QĐ Chi cục 37732 = 12/QĐ-CC-KV2, Đã duyệt => không Xóa được trên giao diện).
-- Không có bản Dự thảo nào của nhánh E2E-261211-B (SELECT 11/12/2026: BRANCH_KEY='30798:90070' chỉ có 37732).
-- Xoá mềm = STATUS=0 (giống cách giao diện xoá Dự thảo, vd LNK 29137 STATUS=0). ROLLBACK mặc định: kiểm số dòng rồi đổi thành COMMIT.

-- (0) Kiểm trước — kỳ vọng đúng 1 dòng, DOC_NO=12/QĐ-CC-KV2, ABSTRACT bắt đầu 'E2E-261211-B'
SELECT DOC_HEADER_ID, DOC_TYPE_CODE, DOC_NO, APPROVAL_STATUS, STATUS, BRANCH_KEY, CREATED_BY, ABSTRACT
  FROM DOC_HEADER
 WHERE DOC_HEADER_ID IN (37732) OR BRANCH_KEY = '30798:90070';

-- Bảng con của 37732 (SELECT 11/12/2026): DOC_ATTR 11, DOC_GRID_ATTR 5, DOC_CROSS_REF 1, DOC_HEADER_WAREHOUSE 1, DOC_CONTENT 0, DOC_REGISTER 0.
-- Không xoá bảng con: header STATUS=0 là đủ để ẩn khỏi cây/danh sách (cùng cách xoá Dự thảo). LEAD cần xoá cứng thì dùng khối (c).
SELECT 'DOC_ATTR' T, COUNT(*) N FROM DOC_ATTR WHERE DOC_HEADER_ID = 37732
UNION ALL SELECT 'DOC_GRID_ATTR', COUNT(*) FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID = 37732
UNION ALL SELECT 'DOC_CROSS_REF', COUNT(*) FROM DOC_CROSS_REF WHERE DOC_HEADER_ID = 37732
UNION ALL SELECT 'DOC_HEADER_WAREHOUSE', COUNT(*) FROM DOC_HEADER_WAREHOUSE WHERE DOC_HEADER_ID = 37732;

-- (a) Xoá mềm
UPDATE DOC_HEADER SET STATUS = 0
 WHERE DOC_HEADER_ID = 37732 AND STATUS = 1 AND DOC_NO = '12/QĐ-CC-KV2' AND ABSTRACT LIKE 'E2E-261211-B%';
-- Kỳ vọng: 1 dòng bị cập nhật.
SELECT DOC_HEADER_ID, STATUS FROM DOC_HEADER WHERE DOC_HEADER_ID = 37732;
ROLLBACK;   -- đổi thành COMMIT khi LEAD duyệt

-- (b) Tồn kho: nhánh CHƯA có LNK/PNK nào (dừng ở Lệnh nhập kho vì thiếu hợp đồng) => không sinh sổ/thẻ kho. Kiểm (phải 0):
SELECT COUNT(*) AS CON_TRONG_NHANH FROM DOC_HEADER WHERE BRANCH_KEY = '30798:90070' AND DOC_HEADER_ID <> 37732;

-- (c) TUỲ CHỌN — xoá cứng (chỉ khi LEAD muốn; chạy trong cùng giao dịch, ROLLBACK mặc định)
-- DELETE FROM DOC_ATTR             WHERE DOC_HEADER_ID = 37732;   -- kỳ vọng 11
-- DELETE FROM DOC_GRID_ATTR        WHERE DOC_HEADER_ID = 37732;   -- kỳ vọng 5
-- DELETE FROM DOC_CROSS_REF        WHERE DOC_HEADER_ID = 37732;   -- kỳ vọng 1
-- DELETE FROM DOC_HEADER_WAREHOUSE WHERE DOC_HEADER_ID = 37732;   -- kỳ vọng 1
-- DELETE FROM DOC_HEADER           WHERE DOC_HEADER_ID = 37732;   -- kỳ vọng 1
-- ROLLBACK;

-- (d) Ngoài DB nghiệp vụ (ghi nhận, script này KHÔNG xử lý):
--   - Tiến trình BPM 4188735e-f531-11f1-9c31-0242ac140006 (sinh khi "Bắt đầu thực hiện") — cần người quản trị BPM huỷ nếu muốn sạch hẳn.
--   - Số văn bản ký ngoài 1277/QĐ-QLVB của QLVB giả lập DEV.
--   - Tác động phụ lên bản ghi CÓ SẴN, KHÔNG sửa: DOC_HEADER 30798 (280/QĐ-CUC-TEST) bị cập nhật UPDATED_BY=luong_chicuc2,
--     UPDATED_AT=11/12/2026 14:07:50; APPROVAL_STATUS vẫn DaDuyet, EXECUTION_STATUS vẫn NULL.
