# Rà soát chỗ còn dùng GOODS.SYMBOL — T-207 (PM-2013 phần B), 11/12/2026

Môi trường: DEV, chỉ SELECT (không ghi, không commit). Cột `GOODS.SYMBOL` đã bỏ (`USER_TAB_COLUMNS` trả 0 dòng).
Lưu ý: `REGULATION_TYPES.SYMBOL` và `DOC_TYPE.SYMBOL` là cột KHÁC (ký hiệu quy chuẩn / ký hiệu đánh số chứng từ) — không thuộc phạm vi.

| # | Chỗ | Hiện trạng (đo trên DEV) | Xử lý |
|---|---|---|---|
| 1 | Cấu hình `DOC_TYPE_FIELD` LNK / GOODS / GOODS_SYMBOL (id 32255) | SOURCE_REF = `SELECT g.GOODS_CODE VALUE FROM GOODS g WHERE g.GOODS_ID=TO_NUMBER(:GOODS_ID)` (UPDATED_BY `lnk-ky-hieu-goods-code-261211`) | ĐÃ SỬA bằng `update-lnk-ky-hieu-goods-code-261211.sql` (+ ROLLBACK). Không cần script mới |
| 2 | `DOC_TYPE_FIELD` BBLM_VT/GOODS (5182), BBLM/VT_SAMPLING_GOODS (23180) | WIDGET INPUT, SOURCE_REF null — người dùng nhập tay, không đọc GOODS.SYMBOL | Không sửa |
| 3 | `DOC_TYPE_FIELD` BBBGM/SAMPLE_GOODS (19759), BBBGM_VT/GOODS (4533, LABEL) | SOURCE_REF null; BBBGM_VT lấy từ lưới GOODS của BBLM_VT (xem #4) | Không sửa |
| 4 | `DOC_TYPE_GRID` BBBGM_VT/GOODS SOURCE_REF | Đọc `GOODS_SYMBOL` từ `DOC_GRID_ATTR` của BBLM_VT (giá trị đã lưu), không đọc bảng GOODS | Không sửa |
| 5 | `DOC_FIELD_KEY` GOODS_SYMBOL, NH_GOODS_SYMBOL_TEXT, NH_LNK_GOODS_SYMBOL_SUFFIX | Hai khoá NH_* không còn dòng nào trong `DOC_TYPE_FIELD` dùng (0 dòng); câu nguồn trả `:OPTION_VALUE`, không đọc SYMBOL | Không sửa (khoá mồ côi, dọn nếu BA muốn) |
| 6 | View `V_NH_GOODS_SOURCE.GOODS_SYMBOL`, `V_LNK_HANG_HD.SYMBOL` | `CAST(NULL AS VARCHAR2(50))`; không `SOURCE_REF` nào tham chiếu hai cột này | Không sửa (cột NULL cố định, chưa có nơi tiêu thụ). Nếu sau này cần: đổi thành `g.GOODS_CODE` |
| 7 | Data API `DAPI_ENDPOINT` 1190, 1351, 1359, 1368, 1372 | Đọc `GOODS_SYMBOL` từ `DOC_GRID_ATTR` (giá trị lưu), không đọc GOODS | Không sửa |
| 8 | Data API 2199 `/partner/goods` | Trả `CAST(NULL AS VARCHAR2(50)) AS SYMBOL` (giữ field cho hợp đồng với Liên danh) | Không sửa; đổi thành GOODS_CODE là đổi hợp đồng API → SA/BA quyết |
| 9 | Báo cáo (`REPORT_*`, `REPORT_API.CONTENTS`), `NTF_TEMPLATE`, `DOC_CONTENT` | 0 dòng chứa SYMBOL/GOODS_SYMBOL | Không có gì |
| 10 | Code backend (`*.java`) | Các `getSymbol()` thuộc RegulationType / DocType; `QualityDocumentServiceHelpers:234` chỉ copy khoá `GOODS_SYMBOL` giữa các lưới; không có chỗ nào đọc `Goods.symbol` | Không sửa |
| 11 | Code FE (`goods.dto.ts`) | Có match `symbol` — đã xem qua đếm, không thuộc luồng LNK/PNK (chưa kiểm sâu, xem "Chưa kiểm") | Không sửa |
| 12 | Dữ liệu cũ `DOC_GRID_ATTR` FIELD_KEY=GOODS_SYMBOL | 1294 dòng, 368 dòng có giá trị | Giữ nguyên (lệnh cũ không đổi) |
| 13 | PNK "Mã số (C)" | Đã đọc `GOODS.GOODS_CODE` sẵn (theo ghi chú script) | Không sửa |

## Kết luận
Chỉ có MỘT chỗ cần sửa (#1) và đã có script + ROLLBACK, đã chạy DEV 10:11. Rà không phát hiện chỗ thứ hai nên không tạo script mới.

## Mã tệp SHA-256 (12 ký tự, tính lúc 11/12/2026)
- `update-lnk-ky-hieu-goods-code-261211.sql` — `27cab212228c`
- `update-lnk-ky-hieu-goods-code-261211-ROLLBACK.sql` — `2ae4f027f972`

(Khác với mã 2ba37940a15f / 9aee58d40786 / ... trưởng nhóm báo cho T-202: đó là 4 tệp khác; hai tệp này đang nằm ở thư mục làm việc chung và có thể đã bị sửa sau khi duyệt — cần đối chiếu.)

## Chưa kiểm
- Mẫu in .docx/.jrxml lưu ở MinIO/file (không truy cập được từ DB) — chưa kiểm có placeholder SYMBOL.
- FE `goods.dto.ts` chưa mở đọc.
- Chưa mở form LNK trên giao diện (không có phiên trình duyệt) — chỉ kiểm cấu hình DB.
- SIT chưa quét.

## Bổ sung sau khi nhận brief đầy đủ (11/12/2026)
- DOC_TEMPLATE_FIELD: 0 dòng có FIELD_KEY/PLACEHOLDER chứa SYMBOL (SELECT COUNT). REPORT_CONFIG không có cột SQL (câu SQL báo cáo nằm ở nơi khác, đã quét REPORT_API.CONTENTS = 0) — không có gì.
- FE `goods.dto.ts:138` `symbol` nằm trong interface `RegulationType` (QCVN/TCVN) — KHÔNG liên quan GOODS.
- docs/business (KHÔNG đổi): `nhap-hang/nhap-hang/lenh-nhap-kho.md:109,172` — LNK có cột "Ký hiệu", chỉ hiện với vật tư (khớp cấu hình LNK 32255 đã sửa). Các chỗ "Số/Ký hiệu" ở tài liệu lấy mẫu/bàn giao là Ký hiệu văn bản QCVN/TCVN, không phải ký hiệu hàng.
- Script thứ hai `update-nhap-hang-261211-goods-symbol-code.sql` KHÔNG tạo: rà không có chỗ nào khác trống/lỗi do cột đã bỏ (mục 2–8 là ô nhập tay hoặc đọc giá trị đã lưu). Nếu lead muốn BBLM_VT/BBBGM nhập tay cũng tự điền GOODS_CODE thì đó là đổi hành vi, cần BA chốt.
- Mẫu in .docx: chưa kiểm (không truy cập được tệp mẫu từ DB).

## ĐÍNH CHÍNH (quan trọng) — mẫu in LNK
Dòng "DOC_TEMPLATE_FIELD: 0 dòng" ở trên SAI (truy vấn lúc đó lỗi, tôi chưa chạy được). Chạy lại: có 3 dòng DOC_TEMPLATE_FIELD chứa SYMBOL:
| Chỗ | Hiện trạng | Xử lý |
|---|---|---|
| LNK, id 12424, placeholder GOODS_GOODS_SYMBOL, TRANSFORM OPTION_LABEL(NH_GOODS_SYMBOL_TEXT) | LỖI/TRỐNG: câu nguồn của khoá (DOC_FIELD_KEY 9236) trả LABEL = UNISTR('\00A0') từ 02/12 → bản in LNK cột Ký hiệu luôn trắng. Chỉ LNK dùng khoá này | SỬA: `update-nhap-hang-261211-goods-symbol-code.sql` (+ROLLBACK) đổi LABEL = g.GOODS_CODE |
| LNK, id 14158, placeholder GOODS_GOODS_CODE, OPTION_LABEL(NH_LNK_GOODS_SYMBOL_SUFFIX)+DROP_IF_EMPTY | Cũng trả NBSP (hậu tố sau tên hàng) | KHÔNG sửa, chờ BA: đổi sang GOODS_CODE sẽ in mã hàng sau tên hàng |
| BBBGM_VT id 15074, BBLM_VT id 9222, FIELD_KEY GOODS_SYMBOL | Đọc giá trị đã lưu của ô nhập tay | Không sửa |

Script mới (đã chạy thử, KHÔNG --execute, kết quả "CHẠY THỬ — chưa kết nối DB", 1 câu PL/SQL mỗi tệp, không lỗi):
- `update-nhap-hang-261211-goods-symbol-code.sql` — `59b16d743fec`
- `update-nhap-hang-261211-goods-symbol-code-ROLLBACK.sql` — `82167a135b35`
Trạng thái DEV trước (SELECT): DOC_FIELD_KEY NH_GOODS_SYMBOL_TEXT SOURCE_REF còn bản NBSP, UPDATED_BY song-xuan-drop-cot-261202. Chưa chạy thật, chưa kiểm bản in.
