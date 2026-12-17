# T-388 AC-2 — bản in PNK mẫu C20a-HD trên DEV (17/12/2026, LEAD)

Anh OK "D11" 09:10. LEAD làm:
- Upload `PNK-261216.docx` lấy từ commit BE 8fd4a380c (SHA12 `56fa03ad3139`, 37.867 byte) → `ims:category/doc-templates/mauin-pnk-261216/pnk-261216.docx` (HTTP 200, 09:11).
- Chạy `update-nhap-hang-261216-d11-pnk-mau-in-c20a.sql` bản `c_dry := 0` (`plans/T-388/run/d11-exec.sql`, mã `34768d1ba468`) → COMMIT: NH_PNK_LNK_TEXT 1 dòng, `${LNK_TEXT}` 1 dòng STATUS 1, PNK TEMPLATE_PATH `mauin-pnk-261211/pnk-261211.docx` → `mauin-pnk-261216/pnk-261216.docx`. Log: `tools/dev-sql-runner/logs/run-log.md`.
- `PUT /category/api/doc-type/refresh-cache` → HTTP 200.

## Kết quả
Lấy bản in bằng `GET /config-engine/api/business-minutes/{id}/render-current-template` (`tools/dev-sql-runner/dev-get-file.js`), trích text bằng pdf-parse (`pdf2txt.cjs`).

| PNK | Số | PDF | Kiểm text | Kết quả |
|---|---|---|---|---|
| 38118 (mới) | PNK/11348/2026/CC-HN | `pnk-38118.pdf` (56.432 byte, 1 trang) | Có `Mẫu số C20a-HD`, đầu mẫu Đơn vị / Mã QHNS / Bộ phận; hợp đồng + `Lệnh nhập kho số LNK/2850/2026/CC-HN/QLHDT ngày 27 tháng 11 năm 2026`; `Tích lượng kho sử dụng: 2 kg.`; cột A B C D 1 2 3 4; dòng Cộng có `x`; câu "04 bản"; 5 ô ký 1 hàng. 0 lần "Nợ", "Có", "tài khoản", "${" | ĐẠT |
| 37877 (cũ) | PNK/11344/2026/CC-HN | `pnk-37877.pdf` (57.794 byte, 1 trang) | Như trên, LNK `LNK/3097/2026/CC-HN ngày 7 tháng 12 năm 2026`; hàng lương thực nên không có dòng Tích lượng (đúng khối if vật tư). 0 lần "Nợ", "Có", "tài khoản", "${" | ĐẠT |

## Ghi nhận (không chặn AC)
- Dòng "Bộ phận: Điểm kho Điểm kho Phúc Lý" lặp chữ "Điểm kho" (nhãn mẫu + tên điểm kho đã có tiền tố). Cần dev mẫu xem lại ở đợt sau.
- Cột Đơn giá / Mã số hẹp nên số và mã bị xuống dòng (`1.500.0` / `00`, `TESTPROT` / `O-VT-001`) — chỉ thấy trong text, chưa xem hình.
- PNK 38118 không có người giao hàng nên dòng "Họ, tên người giao hàng:Địa chỉ:" trống (dữ liệu thử).
