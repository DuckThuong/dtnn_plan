# T-311 — E2E AC-3 (D42) sau khi LEAD chạy script trên DEV

Thời điểm: 15/12/2026 ~17:31 · FE local `:4400` (mã nhánh `thuongtd6/feat/update-qlnh`, proxy `proxy.t311.nobom.json`: `/config-engine/api/` → config-engine LOCAL `:8104`, rewrite `^/config-engine`) · DB DEV.
Đăng nhập SSO thật trên FE :4400 bằng tài khoản Chi Cục 3 (`DEV_ACC_LUONG_CHICUC3_USER` — tên biến; mật khẩu không ghi). Token lấy từ phiên trình duyệt, gọi API qua chính FE :4400 với header `X-Doc-Screen: DOCUMENT_MANAGEMENT` như màn Quản lý văn bản gửi.
Script: `plans/verify-261214/scripts/t311-d42-e2e.js` → `d42-e2e-result.json`.

Luật trên DEV: `DOC_FIELD_RULE` 14244 (REQUIRED, `PARENT_DECISION_NO`, DOC_TYPE_FIELD 27054, `CREATED_BY='qdxh-chi-cuc-can-cu-261215'`, STATUS 1) + luật cũ 10936 (ĐCNB).

| Ca | Request | Response | Kết quả |
|---|---|---|---|
| (a) Chi Cục, hình thức thường (Xuất bán), bỏ trống Số VB căn cứ | `PUT /config-engine/api/business-minutes/update` — bản 37405 (`09/QĐ-CC-KV3`, XUAT_XBAN, ISSUER_LEVEL 4, Dự thảo), `PARENT_DECISION_NO = null`; lưới GOODS điền đủ Thời hạn thực hiện từ/đến để chỉ còn ô căn cứ là biến số | **400** `BUSINESS_VALIDATION_FAILED` — "Quyết định xuất cấp Chi Cục phải có Số văn bản căn cứ (QĐ cấp Cục chiều Xuất Đã duyệt, cùng Hình thức, cùng Loại hàng)." (traceId `2054008a-…`) | **ĐẠT** — bị chặn đúng câu D42 |
| (b) Chi Cục, Cứu trợ + Chỉ thị xuất = Khác, bỏ trống căn cứ | `POST /config-engine/api/business-minutes/create` — khuôn 37405, `menuCode=XUAT_HANG_QT`, `categoryCode=LT`, `method=XUAT_CTRO`, `EXPORT_DIRECTIVE='Khác'`, `LY_DO_XUAT='Hỗ trợ Tết'`, `PARENT_DECISION_NO = null` | **200** Success — tạo **38173** `26/QĐ-CC-KV3`, Dự thảo, processKey `XUAT_LTM_CTRO`, ISSUER_LEVEL 4 | **ĐẠT** — không bị chặn |
| (c) Chi Cục, ĐCNB, bỏ trống căn cứ | `PUT …/update` — bản 37405 đổi tạm `METHOD = XUAT_DCNB` trong request, `PARENT_DECISION_NO = null` | **400** — "QĐ xuất điều chuyển nội bộ phải có Số văn bản căn cứ (QĐ điều chuyển Đã duyệt, cùng Loại hàng)." — **chỉ** câu luật 10936, không có câu D42 (traceId `ef9d4f98-…`) | **ĐẠT** — không trùng câu báo |

Kiểm DB sau khi chạy: 37405 giữ nguyên (XUAT_XBAN, EXPORT_DIRECTIVE "Quyết định/Công văn xuất", UPDATED_AT null) — ca (a)/(c) bị chặn nên không ghi gì. 38173: XUAT_CTRO, EXPORT_DIRECTIVE = Khác, ISSUER_LEVEL 4, không có Số VB căn cứ.

**Kết luận AC-3: ĐẠT** (3/3 ca).

Ghi chú quá trình (không ảnh hưởng kết luận):
- Proxy cũ `proxy.t311.nobom.json` có rewrite sai `^config-engine` (thiếu `/`) → 404; đã sửa thành `^/config-engine` / `^/import` / `^/export`.
- Admin (cấp Cục) bị chặn "Chỉ được thao tác văn bản do cấp đơn vị của mình ban hành" → dùng tài khoản Chi Cục 3. Bản ĐCNB Chi Cục duy nhất ở Dự thảo (35488) thuộc Chi Cục 1, ngoài phạm vi xem của CC3 → ca (c) đổi Hình thức trong request trên 37405.

## Phần không sửa (theo chỉ đạo LEAD)
- D44 **Lệch** (không có Sửa/Xong cho doc 339) — giữ nguyên kết luận ở `BAO-CAO.md`, LEAD đưa vào Bảng 3 / câu hỏi SA-BA.
- Mẫu in 339 thiếu 2 cột Thời hạn thực hiện từ/đến ngày + ô Đơn vị tiếp nhận (QLVB:123) — không sửa.

Chứng từ thử tạo ra: xem `tao-moi.tsv`.
