Bước 4 — Hoàn nguyên qua giao diện: DỪNG (không chọn lại được Họ tên ban đầu).

Lý do: giá trị gốc PARTY_A_REP_NAME='song-xuan-test-g1-261029' là chữ nhập tự do (không phải người trong danh sách).
Lần mở form đầu (bước 2) danh sách có thêm mục này vì FE chèn giá trị đang lưu; sau khi đã lưu tên khác thì danh sách
(58 mục, xem b4-hoan-nguyen-ket-qua.json) KHÔNG còn mục 'song-xuan-test-g1-261029'. Không có request ghi nào được gửi ở bước 4.
Tôi KHÔNG chạy SQL ghi.

Trạng thái hiện tại 14093 (sau bước 3b, SELECT 2026-12-14 ~09:38 giờ DB):
  280292 PARTY_A_ORG          = Chi cục DTNN khu vực I   (UPDATED admin_dtnn 2026-12-14 09:35:47)
  280293 PARTY_A_REP_NAME     = T123 Duyệt               (UPDATED admin_dtnn 2026-12-14 09:38:12)
  280294 PARTY_A_REP_POSITION = Phó Chi cục trưởng       (UPDATED admin_dtnn 2026-12-14 09:38:12)
  DOC_HEADER 14093: APPROVAL_STATUS=DuThao, UPDATED_BY=admin_dtnn, UPDATED_AT=2026-12-14 09:38:12

GIÁ TRỊ GỐC (để LEAD làm script hoàn nguyên):
  DOC_ATTR 280292 PARTY_A_ORG          VALUE='Chi cục Dự trữ Hà Nội'     UPDATED_BY=NULL UPDATED_AT=NULL
  DOC_ATTR 280293 PARTY_A_REP_NAME     VALUE='song-xuan-test-g1-261029'  UPDATED_BY=NULL UPDATED_AT=NULL
  DOC_ATTR 280294 PARTY_A_REP_POSITION VALUE='Chi cục trưởng'            UPDATED_BY=NULL UPDATED_AT=NULL
  DOC_HEADER 14093 UPDATED_BY='thuong_test' UPDATED_AT=TO_DATE('2026-11-18 09:00:12','YYYY-MM-DD HH24:MI:SS')
  Các bảng/dòng khác của 14093 không đổi (DOC_GRID_ATTR 6 dòng hash 8598157995; 22 DOC_ATTR còn lại giữ UPDATED_AT cũ).

Ghi chú: PARTY_A_ORG đổi là do FE tự điền lại "Bên A — Đơn vị" từ nguồn khi mở form Sửa (ô chỉ đọc), không phải thao tác của tôi.
