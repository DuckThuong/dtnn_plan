# T-359 / PM-2550 — QLVB: hàng tiêu đề + nút lên trên thanh 4 ô, căn phải

Phần code do T-365 (LINHDT101) làm — xem `plans/verify-261216/T-365/BAO-CAO.md`. File này là kết quả trưởng nhóm tự kiểm lại.

## AC-1 — E2E local (FE :4400, proxy DEV, tài khoản DTNN_ADMIN, viewport 1600×1000)
Script: `e2e-ui.cjs` (bản sao script T-365, sửa route `/document-management/create` — `/add` bị hiểu là id ⇒ "Không tải được dữ liệu"; chặn mọi POST/PUT/DELETE/PATCH ghi sau đăng nhập). Log: `log-ui.json`, ảnh: `ui-1-header-above-bar.png`, `ui-2-after-save-empty.png`.

| Phần tử | x | y | width | height |
|---|---|---|---|---|
| Hàng tiêu đề (`form-header-outside`) | 320 | 132 | 1260 | 61 |
| Nhóm nút (`form-header-actions`) | 954.7 | 144 | 600.3 | 36 |
| Thanh 4 ô (`.document-management-detail__bar`) | 320 | 193 | 1260 | 163 |
| Form động (`app-dynamic-document-workspace`) | 320 | 356 | 1260 | 776 |

- Đáy hàng tiêu đề 193 = đỉnh thanh 4 ô 193 ⇒ nằm TRÊN Nhập/Xuất · Loại hàng · Hình thức · Phân loại.
- Mép phải nhóm nút 1555 = mép phải hàng 1580 − 25 (lề trong) ⇒ căn phải. Nút: Hủy · Đặt lại · Xem văn bản · Lưu và gửi trình · Lưu.
- Hàng tiêu đề không nằm trong `app-dynamic-document-workspace` (đếm 0).

## AC-2
- Bấm Lưu với form trống: toast "Vui lòng nhập đầy đủ các trường bắt buộc.", vẫn ở /create, không có request ghi nào bị chặn (`blockedWrites: []`) ⇒ kiểm tra bắt buộc vẫn chạy như cũ. Bấm Đặt lại: chạy được.
- `tsc -p projects/dtnn/tsconfig.spec.json --noEmit`: exit 0.
- `biome lint --log-level=error` (document-management + workspace.ts): exit 0, 0 lỗi (77 warning có sẵn).
- Karma `document-management/**` + `dynamic-document-workspace/**`: 1504/1504 SUCCESS.

## Ghi chú
- Giữa thanh 4 ô và "Đơn vị thực hiện" còn khoảng trống ~97px: p-6 của thẻ form + gap-6 với các phần tử rỗng có sẵn trong workspace, không do PM-2550 thêm. Ngoài phạm vi issue.
- Toàn bộ suite có 3 test đỏ (ProcessContextFacade ×2, DynamicParamFieldComponent ×1) theo báo cáo T-365 — không thuộc tệp của PM-2550; tôi chưa tự chạy lại toàn suite.
