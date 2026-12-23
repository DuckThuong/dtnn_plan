# #25 VIS-1812 bổ sung — kết quả E2E 23/12/2026

Phạm vi: ② Thông báo giao hàng (TBNH) chưa gửi chỉ người soạn thấy · ③ NHVK ẩn PNK Dự thảo của người khác + chặn lưu serial ·
⑤ cây: node QĐ con Dự thảo của người khác. ④ BCKQ chiều nhập đã nằm trong script VIS-1812 chạy DEV sáng 23/12 (`a125d0655501`).

Môi trường: FE local :4400 + config-engine local (code #25 chưa commit) + DB DEV. So A/B với BE DEV (bản cũ, `DEV-CU`).
Script DEV: `update-nhap-hang-261223-vis1812-tbnh-chua-gui-chi-nguoi-soan.sql`, mã `f30c0a2b1657`, chạy 13:20 23/12, COMMIT 1 dòng,
đã refresh cache. BE cũ bỏ qua khoá `draftOnlyCreatorUntil` nên web DEV chưa đổi gì tới khi deploy.

Chạy lại: `E2E_PASS=<mật khẩu> TBNH=… VOUCHERS=… TREE=… bash run.sh <user> <tag> LOCAL|DEV` (kịch bản `e25.cjs`, log `log-*.txt`).

## Kết quả

| Ca | Tài khoản | Dữ liệu | DEV-CU (cũ) | LOCAL (#25) | Kết luận |
|---|---|---|---|---|---|
| ② TBNH chưa gửi của người khác | admin_dtnn | 37725 (luong_chicuc3, chưa có `NOTICE_SENT_AT`) | danh sách THẤY, chi tiết 200 | danh sách KHÔNG, chi tiết 400 "không có quyền xem" | ĐẠT |
| ② TBNH đã gửi của người khác | admin_dtnn | 38391 (luong_chicuc3, đã gửi) | THẤY / 200 | THẤY / 200 | ĐẠT |
| ② TBNH chưa gửi của chính mình | admin_dtnn | 37470 | THẤY / 200 | THẤY / 200 | ĐẠT |
| ② Người soạn thấy bản của mình | luong_chicuc3 | 37725 | THẤY / 200 | THẤY / 200 | ĐẠT |
| ③ Lưới PNK của NHVK | admin_dtnn | QĐ `1421/QĐ-CC-HN` | 11 phiếu | 4 phiếu (34050 Đã duyệt, 35411 Đã hủy, 35419, 35500 Đã duyệt) — ẩn 7 PNK Dự thảo của qa9.hn.thukho, t114.lap, ab27v1t2_test8_ketoantruong | ĐẠT |
| ③ Lưu serial cho PNK Dự thảo của người khác | admin_dtnn | NHVK 38297 → `PNK/11324/2026/CC-HN` (Dự thảo, ab27v1t2_test8_ketoantruong) | không chạy (BE cũ không chặn ⇒ sẽ ghi thật) | 400 "Phiếu nhập kho PNK/11324/2026/CC-HN là bản Dự thảo của người khác — chỉ người lập phiếu mới nhập serial"; DB: `UPDATED_AT` của 38297 vẫn rỗng | ĐẠT |
| ⑤ Cây QĐ 38434 | admin_dtnn | QĐ con 38458 (luong_qlh_cc3), 38440 (luong_chicuc3), cả 2 Dự thảo | THẤY cả 2 | KHÔNG cả 2 | ĐẠT |
| ⑤ Cây QĐ 38434 | luong_chicuc3 | như trên | THẤY cả 2 | 38440 (của mình) THẤY, 38458 KHÔNG | ĐẠT |
| ⑤ Cây QĐ 35571 | admin_dtnn / luong_chicuc3 | QĐ con 38456, 38384 (luong_chicuc3, Dự thảo) | THẤY | admin KHÔNG · luong_chicuc3 THẤY | ĐẠT |

Không ghi dữ liệu nào lên DEV ngoài script cấu hình (harness chặn ghi từ trang; lần PUT serial duy nhất chỉ gọi BE local và bị chặn).

## Bổ sung 13:34–13:45 (anh duyệt): giao diện + serial chiều người lập

| Ca | Tài khoản | Dữ liệu | DEV-CU (cũ) | LOCAL (#25) | Kết luận |
|---|---|---|---|---|---|
| ③ Người lập PNK lưu serial của phiếu mình (ghi thật, anh duyệt) | admin_dtnn | NHVK 38001 → `PNK/11347/2026/CC-HN` (Dự thảo, admin_dtnn), gửi lại nguyên nội dung | — | 200; DB: `UPDATED_BY` = admin_dtnn, `UPDATED_AT` 13:34:12; serial (1 ô lưới, `SERIAL_ENTERED_QTY`=1) giữ nguyên | ĐẠT |
| ② Cây QĐ 37675 (`15/QĐ-CC-KV3`, VT · Điều chuyển nội bộ), nhóm Thông báo giao hàng | admin_dtnn | TBNH 37722 (đã gửi), 37724 + 37725 (Dự thảo) — cả 3 của luong_chicuc3 | 3 node: TB-01 + 2 Dự thảo | 1 node TB-01; badge nhóm "Đã gửi" | ĐẠT |
| ② Như trên | luong_chicuc3 | như trên | — | 3 node (TB-01 + 2 Dự thảo của mình) | ĐẠT |
| ② / PM-2562 Tab tra cứu Thông báo giao hàng (VT · Điều chuyển nội bộ) | admin_dtnn | như trên | Tổng 71, trang 1 có 37725, 37724, 37722 | Tổng 69, trang 1 chỉ có 37722 | ĐẠT |
| ② / PM-2562 Như trên | luong_chicuc3 | như trên | — | Tổng 3: 37725, 37724, 37722 | ĐẠT |

Ảnh: `anh/` (cây + tab tra cứu, 3 lượt). Kịch bản giao diện: `ui25.cjs` (`SCEN=ui25.cjs TREE=… LIST=… IDS=… bash run.sh …`).

Ghi chú lần lưu 38001: BE tính lại `SERIAL_PROGRESS` mỗi lần lưu ⇒ dòng DOC_ATTR này ghi lại thành `KhongApDung` (13:34:13). Giá trị
trước đó không đọc lại được. `KhongApDung` đúng với dữ liệu hiện tại: hàng trên PNK 38000 không mang cờ quản lý serial
(`DocSerialProgress.serialApplicable`; `GOODS_ID` của 38001 bị remap 16/12). Đây là luật có từ trước, không thuộc #25.

## Triển khai

Deploy config-engine + category-service (khoá `draftOnlyCreatorUntil` nằm trong whitelist `DocTypeConfigKeyValidator`) rồi
`PUT /category/api/doc-type/refresh-cache`. Script TBNH đã có trên DEV, không cần chạy lại (chạy lại = 0 dòng).
