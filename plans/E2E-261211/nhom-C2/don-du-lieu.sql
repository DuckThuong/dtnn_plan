-- E2E-261211 nhóm C2 (T-223, PM-2004) — script dọn dữ liệu. MÃ TỆP UTF-8. DO LEAD CHẠY — thành viên KHÔNG tự chạy.
-- Nguồn ID: tao-moi.tsv. Xoá mềm = STATUS=0. ROLLBACK mặc định: kiểm số dòng rồi đổi thành COMMIT.
SELECT DOC_HEADER_ID, DOC_NO, APPROVAL_STATUS, STATUS FROM DOC_HEADER WHERE DOC_HEADER_ID IN (37743,37752,37757);
UPDATE DOC_HEADER SET STATUS = 0 WHERE DOC_HEADER_ID IN (37743,37752,37757) AND STATUS = 1;
-- Kỳ vọng: 3 dòng.
SELECT DOC_HEADER_ID, STATUS FROM DOC_HEADER WHERE DOC_HEADER_ID IN (37743,37752,37757);
ROLLBACK;   -- đổi thành COMMIT khi LEAD duyệt
-- Tệp ký ngoài (không xoá cứng, chỉ liệt kê để LEAD quyết): DOCUMENT_LINK 31972, 31996, 32018; DOCUMENT 32805, 32829, 32851; DOCUMENT_FILE 32820, 32844, 32866.
-- Tệp ở lưới 'File đính kèm biên bản đã ký' (3 tệp của 37743, 1 tệp của 37752, 1 tệp của 37757) lưu qua /category/api/file/upload — chưa truy ra bảng; hỏi LEAD nếu cần xoá.
-- [Bổ sung] 37750 (nhóm C, BBXNKL/0796/2026/CC-HN, Dự thảo) — CHỜ DỌN, chưa xác nhận STATUS vì mất mạng:
--   Bước 1: SELECT DOC_HEADER_ID, APPROVAL_STATUS, STATUS FROM DOC_HEADER WHERE DOC_HEADER_ID = 37750;
--   Bước 2: nếu STATUS=1 và còn Dự thảo → xóa trên giao diện: node ../nhom-C/xoa-37750.cjs 37750 (hoặc nút Xóa ở màn Xem), rồi SELECT lại, mong đợi STATUS=0.
--   (Nếu LEAD dọn bằng SQL: UPDATE DOC_HEADER SET STATUS = 0 WHERE DOC_HEADER_ID = 37750 AND STATUS = 1; — ROLLBACK mặc định.)
-- Không sinh tồn kho / thẻ kho (BBXNKL không có số lượng nhập).
