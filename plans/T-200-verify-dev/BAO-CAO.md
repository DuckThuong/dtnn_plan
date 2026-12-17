# T-200 — Verify DEV PM-1239 + PM-1602 (chỉ đọc) — 11/12/2026

DEV: http://10.15.24.72:8095 · Jira: DTNN_2026_PM-1239, DTNN_2026_PM-1602 (key đầy đủ có tiền tố `DTNN_2026_`).

## Kết luận

| Issue | Kết luận DEV |
|---|---|
| PM-1239 (TBGH nhánh đã Kết thúc chỉ Xem/Xóa) | **Đạt** (ghi chú về admin ở mục 1.3) |
| PM-1602 (PNK ĐCNB 1 cột đơn giá từ PXK Đã duyệt) | **Chưa đạt trên bản ghi Jira nêu (37511)** — cấu hình đã đúng, dữ liệu cũ vẫn lệch |

## 1. PM-1239

Mô tả Jira: sau Kết thúc nhập hàng vẫn Sửa/Gửi được TBGH. Mong muốn: chỉ Xem / Xóa.

### 1.1 Mốc "đã Kết thúc"
QĐNH `03/QĐ-CC-KV3` (id 37342) có `EXEC_FINISHED_AT = 2026-12-10T13:29:31` (DOC_ATTR). Cây tiến trình hiện "Kết thúc nhập hàng — Hoàn thành".
Cấu hình AP_DOMAIN `DOC_EXECUTION_CONFIG.finish-delete-draft-doc-types = TBNH` (STATUS=1, tạo 08/12) có trên DEV.

### 1.2 Đối chứng bản Dự thảo TBNH (mode=edit)
| Bản ghi | Nhánh | Tài khoản | Kết quả trên DEV | Ảnh |
|---|---|---|---|---|
| 37471 (DT-…) | 03/QĐ-CC-KV3 — ĐÃ Kết thúc | Chi cục KV3 | Chỉ còn nút **Xóa**; không Hủy/Lưu nháp/Gửi thông báo; không "Thêm dòng" | `DTNN_CHICUC3-tbnh-37471-du-thao-edit-cuoi.png` |
| 37471 | như trên | admin | Không có nút ghi nào (chỉ xem) | `tbnh-37471-du-thao-edit-cuoi.png` |
| 37470 (DT-…) | 16/QĐ-CC-HN — CHƯA Kết thúc | admin | Có đủ **Hủy · Lưu nháp · Gửi thông báo**, "Thêm dòng" | `tbnh-37470-du-thao-chua-ket-thuc-edit-cuoi.png` |
| 37474 (TB-07, đã gửi) | 03/QĐ-CC-KV3 | admin | Chỉ xem | `tbnh-37474-da-gui-view.png` |

API `GET /config-engine/api/business-minutes/render?code=TBNH&id=…`: 37471 `readOnlyRecord=true`; 37474 `readOnlyRecord=true`; 37470 `readOnlyRecord=false`.

### 1.3 Ghi chú
- Với admin, `finishedDeleteAllowed=false` nên không có nút Xóa; với Chi cục KV3 (đúng nhánh) thì có Xóa. Hành vi này khớp `DocFormRenderService.finishedDeleteAllowed` (người xem ngoài phạm vi nhánh ⇒ không Xóa) — không phải lỗi.
- Chưa bấm Xóa/Lưu/Gửi (chỉ đọc), nên chặn ở API ghi chỉ được xác nhận qua mã + test BE (`DocBranchActionGuardTest`, commit `716953aa3` "PM-1239 T-137"), chưa gọi thật trên DEV.
- Jira PM-1239 vẫn ở trạng thái Open.

## 2. PM-1602

Mô tả Jira: bản ghi PNK 37511 (Muối · NHAP_DCNB) còn trường "Đơn giá theo phiếu xuất" và tính thành tiền theo trường đó. Mong muốn: chỉ 1 trường đơn giá, lấy từ PXK điều chuyển Đã duyệt.

### 2.1 Cấu hình DEV (DOC_TYPE_FIELD, PNK / GOODS) — Đạt
- `TRANSFER_PRICE` (34133): `VISIBLE_WHEN = FALSE` ⇒ ẩn hẳn. Cập nhật 10/12 14:42 bởi `nhap-hang-261210-pnk-dcnb-don-gia`.
- `UNIT_PRICE` (34139): nhãn **"Đơn giá (3)"**, `READONLY_WHEN = METHOD NOT IN ('NHAP_DCNB','NHAP_DCGCC')`; SOURCE_REF với ĐCNB/ĐCGCC lấy giá từ PXK `STATUS=1, APPROVAL_STATUS='DaDuyet'` (QĐXH Đã duyệt, QĐ điều chuyển theo chuỗi `V_QDNH_INFO`), khớp GOODS_ID; 1 giá duy nhất thì chọn sẵn.
- `AMOUNT` (34140): `ROUND(ACTUAL_QTY × UNIT_PRICE)` ⇒ thành tiền tính theo đơn giá duy nhất.

Lưu ý: DEV đang chạy biến thể khác với script trong repo `update-nhap-hang-261210-pnk-dcnb-don-gia.sql` (script: `TRANSFER_PRICE` đổi nhãn + `UNIT_PRICE` ẩn khi ĐC; DEV: ngược lại — `UNIT_PRICE` hiện, `TRANSFER_PRICE` ẩn). Kết quả hiển thị đúng mong muốn nhưng script trong repo và DEV **không khớp**, cần thống nhất (xem 2.3).

### 2.2 Bản ghi 37511 trên giao diện — Chưa đạt
Lưới "Chi tiết hàng hóa": chỉ 1 cột **Đơn giá (3) = 9.500** (hết cột "theo phiếu xuất") — đạt. Nhưng **Thành tiền (4) = 50.000.000** trong khi 5.000 × 9.500 = **47.500.000**. DB: `ACTUAL_QTY=5000, UNIT_PRICE=9500, TRANSFER_PRICE=10000, AMOUNT=50000000` ⇒ AMOUNT được lưu từ lúc còn tính theo TRANSFER_PRICE (5.000 × 10.000). Màn xem chỉ hiển thị giá trị đã lưu, không tính lại. Ảnh: `luoi-pnk-37511-view-2.png`.

### 2.3 Nguyên nhân + phần thiếu + hướng xử lý
- Nguyên nhân: dữ liệu cũ lưu trước khi đổi cấu hình; script cấu hình không có bước vá dữ liệu.
- Thiếu: (a) migration dữ liệu `AMOUNT = ROUND(ACTUAL_QTY × UNIT_PRICE)` cho các PNK ĐCNB/ĐCGCC đã lưu, hoặc mở bản ghi 37511 và Lưu lại để tính lại (cần quyết định của BA nếu bản Đã duyệt không được sửa); (b) đồng bộ script repo với cấu hình DEV (hoặc ngược lại) để SIT/PROD không ra khác DEV.
- Phần Dev xử lý: viết script vá AMOUNT (có ROLLBACK) + sửa script cấu hình cho khớp DEV. Phần BA: có cho vá số liệu PNK Đã duyệt không.
- Chưa kiểm: nhập mới/chọn giá ở mode edit (cần Lưu để tính thành tiền — vi phạm chỉ đọc). Công thức AMOUNT/UNIT_PRICE xác nhận qua cấu hình, chưa chạy thao tác thật.

## 3. Bằng chứng chỉ đọc (AC-4)
- Script `shot.js` chạy Chrome headless, chặn POST/PUT/DELETE/PATCH có `create|update|delete|save|send|submit|approve|draft` trong URL (kết quả: 0 yêu cầu bị chặn); chỉ GET/render + đăng nhập Keycloak. Tài khoản lấy từ bi-mat.env, không in/không ghi mật khẩu.
- SELECT trước (≈10:20) → sau (≈10:33): DOC_HEADER 30931→30934; DOC_ATTR 728300→728421; DOC_GRID_ATTR 409965→409988; DOC_TYPE_FIELD MAX(UPDATED_AT) 10:11:50→10:26:30.
  Các dòng mới thuộc người khác, không phải phiên này: DOC_HEADER 37680 (`bm26_test7_tdk`), 37681 (`qa9.hn.cct`), 37682 (`phamvanthu`/`qa9.hn.tdk`); DOC_TYPE_FIELD DECISION_NO do `tuyenhd-decision-no-sql-261211`. Không có bản ghi nào do `admin`/`luong_chicuc3` tạo/sửa.
