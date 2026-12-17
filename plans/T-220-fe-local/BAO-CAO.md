# T-220 — E2E-261211 nhóm C: PM-1991 + PM-1239 trên FE LOCAL (11/12/2026)

FE local `http://localhost:4400` (`npm run start:dtnn`, nhánh thuongtd6/feat/update-qlnh, proxy về DEV). Chỉ đọc: `page.route` chặn mọi POST/PUT/DELETE/PATCH ghi (ngoài Keycloak và POST truy vấn search/list/tree/route/query); bị chặn chỉ có `row-flags`, `ref-links`, `field-options/batch` (toast "0 Unknown Error" trong ảnh do đó, không phải lỗi DEV). KHÔNG ghi dữ liệu DEV nên không có gì để dọn. Tài khoản đọc từ bi-mat.env, không ghi mật khẩu ra tệp/ảnh (không chụp trang đăng nhập). Không commit, không đổi Jira, không sửa code.

## PM-1991 — BB giao nhận trong cây Tiến trình nhập hàng → KHỚP kết luận DEV (Đạt)
Tài khoản admin. Mỗi ảnh: chip Loại hàng + Hình thức đúng tên tệp (đọc từ DOM, `scan-*.json`).
| Luồng | Bản ghi | Ảnh | BBGN trên cây |
|---|---|---|---|
| LT · Nhập theo kế hoạch | 144/CV-DTNN, 17/QĐ-CC-HN | tree-LT-NHAP_DTHAU-0/1.png | Có (2/2) |
| LT · Điều chuyển nội bộ | 389/QĐ-CDTNN (gốc ĐCGCC), 1489/QĐ-CC-HN | tree-LT-NHAP_DCNB-0/1.png | Có (2/2) |
| Muối · Nhập theo kế hoạch | 05/CV-DTNN, 23/CV-DTNN | tree-MUOI-NHAP_DTHAU-0/1.png | Có (2/2) |
Vị trí BBGN (vd LT·ĐCNB 1489): sau "KNCL sau khi nhập kho", trước "KNCL sau khi nhập kho" thứ 2 và "BB đối chiếu" — như kết luận DEV (mục 3.1 của `plans/PM-1991-v2/PM-1991.md`: LT hiện 2 nút "KNCL sau khi nhập kho", Muối 1 nút — lưu ý ngoài phạm vi, vẫn còn trên bản local).

## PM-1239 — TBGH nhánh đã Kết thúc chỉ Xem/Xóa → KHỚP kết luận DEV (Đạt)
Tài khoản luong_chicuc3 (Chi cục KV3, đúng nhánh). Muối · ĐCNB · QĐNH 03/QĐ-CC-KV3 (id 37342, "Kết thúc nhập hàng — Hoàn thành").
- pm1239-1/2: cây nhánh đã Kết thúc; TBGH 3.1–3.6, 3.8 "Đã gửi", 3.7 "Dự thảo".
- pm1239-4: node 3.7 TBGH Dự thảo trên cây. pm1239-5: chuột phải node 3.7 → không mở menu nào (ctx rỗng).
- pm1239-6: chi tiết TBNH 37471 (Dự thảo), mode=view: nút hiển thị chỉ có **Xóa**; không Sửa / Lưu nháp / Gửi thông báo. (Không bấm Xóa.)
Khớp DEV: 37471 chỉ còn Xóa với Chi cục KV3.
Chưa chạy (đúng phạm vi chỉ xem): bấm Xóa thật; chặn API ghi vẫn dựa test BE `DocBranchActionGuardTest`.

## Tệp
`lib.cjs`, `scan.cjs`, `pm1239a/b/c.cjs`, `scan-*.json`, `anh/`.
