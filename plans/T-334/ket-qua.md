# T-334 [D41] QĐ xuất 339 — kết quả

Môi trường: DB DEV (chỉ đọc). FE :4400 và BE :8104 KHÔNG đang lắng nghe lúc kiểm (Get-NetTCPConnection trả rỗng) nên chưa chạy E2E qua menu.

| AC | Kết quả | Bằng chứng |
|---|---|---|
| AC-1 cấu hình ô | ĐẠT (mức DB) | DOC_TYPE_FIELD 32361 `EXPORT_RECEIVING_UNIT` WIDGET=SELECT, SQL có 'Khác'; 35368 `..._OTHER` VISIBLE_WHEN `EXPORT_RECEIVING_UNIT = 'Khác'` |
| AC-1 tìm kiếm trên FE | CHƯA KIỂM | cần E2E FE |
| AC-1 bản ghi cũ → 'Khác' | CHƯA CHẠY SCRIPT | DEV: 0 dòng lệch nguồn (165 'Khác', 7 tỉnh hợp lệ). Script sửa DOC_ATTR ⇒ chờ OK của anh theo quy ước lô 2 |
| AC-2 bản in dd/mm/yyyy | CHƯA ĐẠT/CHƯA KIỂM | DOC_TEMPLATE_FIELD 11697 `${DOC_DATE}` hiện TRANSFORM=DATE_VI; script đổi sang FORMAT_PATTERN dd/MM/yyyy (LEAD chạy). Chưa xem bản in; chưa biết docx có chữ "ngày" đứng trước placeholder |

Tệp: `data-261215-qdxh-don-vi-tiep-nhan-khac.sql` + `-ROLLBACK.sql` (docs/database và config-engine-service/src/main/resources/db). Chưa chạy.
Lưu ý: script gộp phần dữ liệu (DOC_ATTR, chờ OK) và phần cấu hình in (DOC_TEMPLATE_FIELD, LEAD chạy ngay được) — nếu cần tách để LEAD chạy phần cấu hình trước, báo tôi tách.
