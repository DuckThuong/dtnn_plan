# T-300 [D8] — Bằng chứng E2E AC-1 (vòng 2)

Môi trường: FE local `ng serve dtnn --port 4401` (proxy `proxy.dtnn.json` → DEV 10.15.24.72), tài khoản admin_dtnn. Cổng 4400 là server cũ của T-287 trỏ BE local :8104 (không chạy → 500), không dùng. Chỉ ĐỌC trên DEV; KHÔNG Gửi duyệt/Lưu/Kết thúc thật.

## Ca (a) — mặt hàng KHÔNG cờ MANAGE_SERIAL
- PNK/11348/2026/CC-HN (DOC_HEADER_ID 38118, Dự thảo, nhánh 30421:6, QĐ 1294/QĐ-CC-HN id 30594), hàng `TESTPROTO-VT-001` (GOODS_ID 25, `MANAGE_SERIAL = 0`, SELECT Oracle).
- Ảnh: `T-300-pnk-38118.png` (UI phiếu + cây tiến trình, không có huy hiệu serial chặn); `T-300-ket-thuc-dialog.png` (bấm node "Kết thúc nhập hàng" → hộp thoại).
- `GET /config-engine/api/business-minutes/30594/finish-execution/check` → 200, `blockedReason` chỉ nêu chứng từ chờ duyệt (LNK/2850…), `openDocs` = LNK 30601 ChoDuyet + PNK 37986/38000/38118 DuThao. KHÔNG có lý do serial. Hộp thoại FE chỉ liệt kê chứng từ Dự thảo/Chờ duyệt, không báo serial "Đang nhập".
- Lưu ý: BE DEV chưa chắc chạy mã D8 (E2E này chạy FE local + BE DEV); kết luận phía BE dựa vào unit.

## Ca (b) — mặt hàng CÓ cờ, thiếu serial
- DEV không có endpoint kiểm Gửi duyệt mà không ghi DB, và PNK 38118 không có hàng cờ nên không kiểm được trực tiếp. Bằng chứng chính: unit `DocImportSerialRulesTest` (ca "AC-1: serial chỉ chặn…": có cờ → chặn `stock.serial.submitIncomplete`; không cờ → 'Không áp dụng'); LEAD đã chạy `:config-engine-service:test` 3293 test 0 lỗi.
- Phần thêm (tìm PNK Dự thảo có hàng cờ trên DEV): CHƯA làm → ghi tồn, không chặn bài nộp.

## Regression serial PM-2065/2066/2059/2039
Chưa chạy UI; phủ bằng Karma serial-progress-badge + serial-gate + process-tree (235/235 do LEAD chạy) và các test BE serial hiện có.
