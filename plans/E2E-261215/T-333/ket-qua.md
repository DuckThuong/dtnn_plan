# T-333 / D37b — E2E local bản in Thẻ kho / Thẻ KK (15/12/2026)

Môi trường: inventory-service LOCAL :8103 (bootRun cây làm việc, nhánh `thuongtd6/feat/update-qlnh`, log `inv.log`), FE local :4400 (`ng serve dtnn`), DB DEV, SSO thật (admin_dtnn). Harness `harness.cjs` chỉ đọc (chặn ghi), `INV_LOCAL=http://localhost:8103`. Token không ghi ra tệp.
Cách lấy bản in: `GET /bin-card/{id}` (dữ liệu thẻ thật từ DB DEV) → `POST /bin-card/preview` (PDF mẫu S21-H, không ghi DB) → trích chữ PDF (`*.txt`). Thẻ KK: `GET /stock-card/{id}` → `POST /stock-card/preview`. In sổ: `GET /bin-card/book`. Kịch bản: `e2e.cjs`; UI: `ui.cjs`, `ui2.cjs` (ảnh `ui-*.png`, FE gọi BE local — `INV_LOCAL hits` có `/bin-card/search`, `/bin-card/2921`, `/render`).

| # | Hành vi | Ca / mã DEV | Kỳ vọng (docs) | Thực tế | KL |
|---|---|---|---|---|---|
| 1a | Đơn vị = Chi cục của Điểm kho (Thẻ kho) | STOCK_CARD 2921 (WH 92273 → Điểm kho Vũ Thư → BRANCH WH 90055) | "Chi cục DTNN khu vực III" | GET: `branchName`=Chi cục DTNN khu vực III; PDF `TK-2921-CC3-co-HD.txt`: "Đơn vị: Chi cục DTNN khu vực III", Điểm kho "DK-KV3-VT — Điểm kho Vũ Thư" | Khớp |
| 1b | idem, Chi cục khác | STOCK_CARD 2927 / 760 (Điểm kho Phúc Lý → BRANCH WH 6 "DTNN khu vực I") | tên BRANCH WH 6 | PDF: "Đơn vị: DTNN khu vực I" | Khớp |
| 1c | Thiếu Chi cục → dòng chấm | thẻ 2921 giả lập `branchName=null` (DEV không có thẻ thiếu Chi cục) | `................` | PDF `TK-2921-gia-lap-...txt`: "Đơn vị: ................" | Khớp (ca giả lập) |
| 1d | Đơn vị Thẻ KK | COUNT_CARD 2919 (Điểm kho Đông Anh), 2911 (Điểm kho Phúc Lý) | Chi cục, khác tên Điểm kho | PDF `KK-2919.txt`: "Đơn vị: DTNN khu vực I" ≠ "Điểm kho: DK-HN-02 — Điểm kho Đông Anh"; `KK-2911.txt` tương tự | Khớp |
| 1e | Thẻ KK thiếu Chi cục | 2919 giả lập `branchName=null` | dòng chấm | `KK-2919-gia-lap-thieu-ChiCuc.txt`: "Đơn vị: ................" | Khớp (ca giả lập) |
| 2a | Quy cách = câu cố định, có HĐ | 2921 (HĐ `TEST1_391-QĐ-CDTNN/HĐMB` 12/12/2026) | "Đúng quy định tại HĐ số <số> ngày <dd/MM/yyyy>, phụ lục hợp đồng kèm theo." | PDF đúng nguyên câu: "…HĐ số TEST1_391-QĐ-CDTNN/HĐMB ngày 12/12/2026, phụ lục hợp đồng kèm theo." | Khớp |
| 2b | Quy cách thiếu HĐ | 2927 (không có số/ngày HĐ) | "HĐ số ...... ngày ......" | PDF: "Đúng quy định tại HĐ số ...... ngày ......, phụ lục hợp đồng kèm theo." | Khớp |
| 2c | In sổ nhiều HĐ nối "; " | `GET /bin-card/book` WH 16 (Nhà kho A2) × 10.000đ, 01/01–31/12/2026 | các HĐ nối "; " | `contractText` = 9 HĐ nối "; " (vd "G1-261029-MUOI/HĐMB ngày 01/10/2026; P12-261109-lt-dthau/HĐMB ngày 20/10/2026; …"); WH 16 × 25.000đ: 4 HĐ nối "; "; WH 1402/92273/311: 1 HĐ, không dấu "; " | Khớp |
| 3a | Kiểm kê cuối kỳ = thực tế thẻ KK Đã duyệt, khớp đơn giá | thẻ kho 760 (WH 1402, hàng 8, 10.000đ) ↔ COUNT_CARD 778 (TKK-2026/060, ACTUAL_QTY 590) | 590 | GET `closingCountQty`=590; PDF `TK-760-...txt`: "Kiểm kê cuối kỳ 590"; In sổ WH 1402 `closingCountQty`=590 | Khớp |
| 3b | idem (sổ Lô khác) | WH 311 × 10.000đ ↔ COUNT_CARD 631 (ACTUAL_QTY 36200) | 36200 | In sổ WH 311 `closingCountQty`=36200 | Khớp |
| 3c | Không có thẻ KK → để trống | thẻ 2921 / sổ WH 92273 (không có COUNT_CARD Đã duyệt ở WH này) | trống | PDF `TK-2921-...txt`: "Kiểm kê cuối kỳ" không có số; sổ `closingCountQty` không có | Khớp |

Lưu ý (không phải lệch docs):
- In sổ chọn Nút cha (WH 16) → `closingCountQty` để trống vì truy vấn khớp đúng `WAREHOUSE_ID` của thẻ KK (thẻ KK ghi ở Lô). Màn In sổ chọn Ngăn/Lô nên đúng ý docs; chỉ nêu để Lead biết.
- Không có thẻ KK Đã duyệt ở Chi cục III trên DEV ⇒ ca Chi cục III của Thẻ KK chưa có; ca thiếu Chi cục (1c, 1e) là giả lập bằng dữ liệu gửi `/preview`, không phải thẻ DEV thật.
- Thẻ 2921 là thẻ trình ký ngoài: `/{id}/render` trả tệp người dùng tải lên nên UI "Xem văn bản" (`ui-4-…png`) không hiện mẫu S21-H; bản in S21-H lấy qua `/preview`.
- Hai hành vi hàng thừa và BBGN thuộc T-332, không làm.
- Không sửa mã nghiệp vụ; không phát hiện ca nào lệch docs.
