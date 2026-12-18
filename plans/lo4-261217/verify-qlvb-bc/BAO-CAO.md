# T-463 — E2E QLVB: breadcrumb/tiêu đề Xem – Sửa + Quay lại (18/12/2026)

Cách chạy: FE local :4400 (FE commit 6fef9370 + 8b2f1dd5), đi qua menu **Căn cứ quản lý hàng**, tài khoản admin (CC-HN), harness `dev.cjs` (chặn mọi request ghi — không lưu gì). Kịch bản: `e2e.cjs`; log thô: `ket-qua-raw.txt`; ảnh: `ac1-view.png`, `ac2-edit.png`, `ac2-confirm.png`, `ac2-after-confirm.png`.

Lưu ý môi trường: cổng :8104 (config-engine local) KHÔNG chạy lúc test; FE :4400 proxy về BE DEV. Hành vi kiểm (breadcrumb/tiêu đề/Quay lại) là thuần FE nên không phụ thuộc BE, nhưng chưa chạy với BE local build như brief ghi.

| AC | Bước & giá trị đọc từ DOM | Kết quả |
|---|---|---|
| AC-1 | Mở QĐ 405/QĐ-CDTNN (id 38292) → `/document-management/38292/view`; breadcrumb "Home / Căn cứ quản lý hàng / **Xem chi tiết**", tiêu đề "Xem văn bản". Bấm Quay lại → về `/document-management` ngay, không có hộp thoại | ĐẠT |
| AC-2 | Mở chứng từ Dự thảo id 38247 (E2E D20 T-425 ca 4), bấm Chỉnh sửa tại chỗ (URL vẫn `/view`) → breadcrumb "…/ **Chỉnh sửa**", tiêu đề "Sửa văn bản". Gõ thêm " x" vào Trích yếu rồi Quay lại → hiện hộp "Thoát không lưu – Dữ liệu đã thay đổi sẽ không được lưu…" (Hủy / Xác nhận), vẫn ở trang. Bấm Xác nhận → về danh sách | ĐẠT |
| AC-3 | Mở id 38247, bấm Chỉnh sửa, không đổi gì, bấm Quay lại → về danh sách ngay, không hộp thoại | ĐẠT |

Ghi chú: dòng đầu danh sách (Đã duyệt) không có nút Chỉnh sửa, nên AC-2/3 dùng chứng từ Dự thảo 38247; không lưu thay đổi nào (request ghi bị chặn, BLOCKED rỗng vì không có ghi nào được phát ra).
Đã kiểm lại: không sửa mã nguồn.
