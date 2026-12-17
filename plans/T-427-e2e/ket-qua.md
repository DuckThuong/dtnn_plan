# T-427 — Kết quả E2E local (17/12/2026)

Môi trường: inventory-service local :8103 + FE local :4400 → DB/kho tệp DEV. Đi qua menu Lưu kho. Người dùng: thukho_kv3 (ghi), admin_dtnn (chỉ đọc, chặn ghi).
Nhật ký gốc: `run/*.out.txt`, text PDF: `run/*.txt`, PDF/ảnh: `anh/`.

## 1. Thẻ kho

| Ca | Kết quả | Bằng chứng |
|---|---|---|
| QHNS 20 ký tự lưu được | **ĐẠT** | `PUT bin-card/update` 200, thẻ 2930 = `QHNS-T427-V2-ABCDEFG` (20); DB khớp (`tk3.out.txt`) |
| QHNS 21 bị chặn | **ĐẠT** | Ô: gõ 21 còn 20 (maxlength=20). API 21 ký tự ⇒ 400 "Mã QHNS không được vượt quá 20 ký tự" |
| In sổ in QHNS chung | **ĐẠT** (1 bước giả lập) | `GET bin-card/book` thật trả `budgetRelCode=1135600`; DOM "Mã QHNS: 1135600" = SYNC_ORG_UNIT của Chi cục KV III, khác QHNS riêng của thẻ 2930 (`book2.out.txt`). **Giả lập**: chỉ danh sách đơn giá (`book-prices`), vì kho KV3 chưa có thẻ kho Đã duyệt nên danh sách rỗng; sổ in ra vì vậy không có dòng phát sinh |
| Tổng hợp thẻ → số theo rule | **ĐẠT** | 5 thẻ mới `CT-THE-NK/0001…0005/CC-KV3` (id 2930–2934) |
| Thẻ cũ giữ số | **ĐẠT** | 2921 vẫn `TK-2026/998` sau khi tổng hợp |
| Số tờ = số trang PDF (≥2 trang) | **ĐẠT** | Thẻ Đã duyệt có sẵn 2382, 2388: PDF 2 trang, in "Số tờ: 02", "Thẻ này có 02 trang". Dựng thử 45 dòng qua `/preview` (không ghi DB): PDF 4 trang, in 04 |

## 2. Thẻ kiểm kê (thẻ mới id 2935)

| Ca | Kết quả | Bằng chứng |
|---|---|---|
| Số theo `{MaChungTu}/{So}/{ChiCuc}` | **ĐẠT** | `CT-THE-KK/0001/CC-KV3` |
| QHNS ≤20 lưu + in đầu trang | **ĐẠT** | Gõ 21 còn 20; API 21 ⇒ 400; lưu và in "Mã QHNS: QHNS-TKK-20-KY-TU-01" |
| Thẻ cũ trống in chấm | **ĐẠT** | Thẻ 2653: "Mã QHNS: ................" |
| Ghi chú dòng lưu + in | **ĐẠT** | Nhập 501 còn 500, API 501 ⇒ 400 "Dòng 1: ghi chú không được vượt quá 500 ký tự". Lưu 499 (bản thử có dấu cách cuối, BE cắt khoảng trắng hai đầu); in ở cột Ghi chú |
| Nạp lại vẫn giữ | **ĐẠT** | Mở sửa lại: còn 499. Bỏ chọn rồi chọn lại đơn giá: còn 499. (Lô chỉ có 1 đơn giá còn tồn nên chưa thử được ca 2 đơn giá) |
| Không ở Dự thảo thì không sửa được | **ĐẠT** (giao diện) | Đã duyệt / Chờ duyệt / Từ chối: danh sách chỉ có "Xem", "Thao tác khác"; form không có "Chỉnh sửa", không có ô nhập ghi chú, ô QHNS khoá. Không gọi API sửa lên thẻ có sẵn; chặn ở BE xác nhận bằng đọc mã (`StockCardServiceImpl.updateStockCard` kiểm trạng thái trước mọi thay đổi) |
| Số trang theo PDF | **ĐẠT** | Thẻ 2935 PDF 2 trang, in "Thẻ này có 02 trang" |
| Nhãn TỔ TRƯỞNG trên form | **ĐẠT** | TKK-2026/118: "Chuỗi ký số: ✓ Thủ kho → ⏳ Kế toán trưởng → Tổ trưởng" |
| Nhãn TỔ TRƯỞNG trên bản in | **KHÔNG ĐẠT trên DEV** | Bản in thẻ 2935 và 2653 vẫn "TRƯỞNG BAN KIỂM KÊ": DEV còn gắn mẫu 261119. Mẫu mới dựng bằng mã thật + đổi PDF thì đúng "TỔ TRƯỞNG" (`anh/tkk-mau-moi.pdf`) |

## 3. Việc cần LEAD xử lý (ghi DEV, cần OK)

1. **Đổi mẫu in Thẻ KK — nên làm sớm.** BPMN trên DEV đã là bản mới (version 230, 11:05, bước "Tổ trưởng") nhưng mẫu còn "TRƯỞNG BAN KIỂM KÊ". Tên bước là chữ neo đặt khung ký, nên thẻ trình ký trong hệ thống từ lúc đó có nguy cơ khung ký cấp 3 đặt sai chỗ (suy từ mã + chú thích BPMN, chưa ký thử).
   Upload `tools/the-kiem-ke-template/the-kiem-ke-261217-to-truong.docx` → `category/doc-templates/mauin-the-kiem-ke-261217/the-kiem-ke-261217-to-truong.docx`, rồi chạy `inventory-service/src/main/resources/db/update-261217-the-kk-mau-in-to-truong.sql` (mặc định dry-run, có ROLLBACK).
2. **Khôi phục thẻ 2921 (lỗi của tôi).** 11:52:22 kịch bản lưu nhầm lên thẻ có sẵn TK-2026/998: BUDGET_REL_CODE NULL → `QHNS-T427-0123456789`, UPDATED_BY/UPDATED_AT đổi theo. Đến 13:5x VẪN chưa khôi phục. Script: `khoi-phuc-the-2921.sql`. Kịch bản sau đó đã chốt đúng id / số thẻ trước khi lưu.

Thẻ tạo mới còn để lại trên DEV (Dự thảo): xem `tao-moi.tsv`.