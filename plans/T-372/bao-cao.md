# T-372 — PM-2543 B1: dựng QĐ → LNK Dự thảo trên web DEV (UI Playwright) — HOÀN THÀNH 16/12/2026

Sau khi LEAD đổi GOODS_ID 16 → 1537 (03-doi-goods.sql), toàn bộ làm bằng UI (luong_chicuc1), không gọi API ghi trực tiếp, không chạy 98/99, không sửa dữ liệu có sẵn.

| Bước | Kết quả (SELECT DB DEV, chỉ đọc) |
|---|---|
| QĐ giao NV CC KV I | DOC_HEADER **38206** `1558/QĐ-CC-HN`, DuThao → Gửi QLVB (EXT_SYSTEM, QLVB-20261216-0001) → **DaDuyet**; dòng WH_ASSIGN: kho 9 (Điểm kho Phúc Lý), GOODS_ID **1537**, DOC_QTY 500000, UOM 5. Ô "Tên hàng" tự ra "Gạo trắng trong - Hạt ngắn". |
| HĐ | Không cần tạo: LNK tự điền Số hợp đồng `T371-PM2543-LT-01/HĐMB` + dòng hàng từ SYNC_CONTRACT. |
| LNK Dự thảo | DOC_HEADER **38208** `LNK/3144/2026/CC-HN`, DuThao. Lưới GOODS: GOODS_ID 1537, UOM 5, CONTRACT_QTY 500000, DOC_QTY 250000, UNIT_PRICE 11312, AMOUNT 2828000000, **LINE_NOTE = "GC-T372 ghi chu dong hang LNK PM-2543"** (VALUE không rỗng). DOC_ATTR CONTRACT_NO / DECISION_NO đúng. |

Điểm quan trọng cho PM-2543: trên DEV, đường tạo mới qua UI LƯU ĐƯỢC Ghi chú dòng hàng (khác SIT 31273 có LINE_NOTE nhưng VALUE rỗng).

Lưu ý thao tác: kho chọn là nhà kho lá `E2E1114BLK NK BG lt-dthau` (WAREHOUSE 1156) dưới Điểm kho Phúc Lý (Điểm kho là nút cha, không chọn được làm vị trí lưu kho). Gửi trình QĐ phải chọn người nhận QLVB (e2e261114.cct, vai "Ký (giả lập)"), rồi ở cây tiến trình bấm "+" nút DTNN khu vực I (start-execution) mới mở được Lệnh nhập kho.

Id đầy đủ: `tao-moi.tsv`. Ảnh: r2-truoc-luu/sau-luu.png, r5/r8, s3-sau-bat-dau.png, s7-truoc-luu.png, s7-sau-luu.png (không có mật khẩu).

## Tên hàng DEV khác SIT
- DEV: GOODS_ID **1537** = 'Gạo trắng trong - Hạt ngắn' (trên LNK hiện 'Gạo trắng trong - Hạt ngắn - Đông Xuân - 2026 - xuất xứ Trong nước').
- SIT: GOODS_ID **16** = 'Gạo Tẻ - Hạt ngắn'.
- Số liệu dòng hàng giữ đúng như SIT (500000 / 250000 / 11312 / 2828000000 / UOM 5).
- 03-doi-goods 16→1537 do LEAD chạy (4cccdf7dfe3f); tôi không chạy UPDATE/INSERT GOODS hay 98/99.
