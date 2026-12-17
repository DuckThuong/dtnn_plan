# T-311 — D41 + D42 + D44 (QĐ xuất hàng, doc 339)

Ngày: 15/12/2026 · Nhánh: `thuongtd6/feat/update-qlnh` (backend) · E2E: FE local :4400 (mã nhánh này, proxy mặc định → BE DEV), tài khoản `DTNN_ADMIN_USER` (tên biến), CHỈ ĐỌC (0 request ghi bị chặn/gửi).
Script E2E: `plans/verify-261214/scripts/t311-e2e.js` → `e2e-result.json` + ảnh `e2e-*.png`.

## D41 — Đơn vị tiếp nhận hàng DTQG + dữ liệu cũ + bản in

| Ca | Kết quả | Bằng chứng |
|---|---|---|
| Ô chọn có ô tìm kiếm | **Khớp** — `hasFilterInput=true`, 45 lựa chọn (34 tỉnh → Bộ GD&ĐT → Bộ DT&TG → các Bộ khác → `Khác` cuối) | `e2e-result.json` `d41Select`; DOC_TYPE_FIELD 32361 |
| Gõ không dấu | `khac` → [`Khác`]; `nghe an` → [`Tỉnh Nghệ An`] | `e2e-d41-loc-khac.png`, `e2e-d41-loc-nghe-an.png` |
| Bản ghi cũ hiện 'Khác' + chữ cũ | **Khớp** — 37563 hiện `Khác` + ô (Khác) = "cHI CỤC 3" | `e2e-d41-ban-ghi-cu.png` |
| Dữ liệu cũ DEV | Đã chuyển 165 bản ghi ngày 11/12 (dấu `truongvt3-qdxh-1211`); còn lệch = 0 (7 dòng còn lại đều thuộc danh sách) | truy vấn DEV 15/12 |
| Bản in ngày dd/mm/yyyy | **Khớp** — "Thời gian thực hiện từ/đến ngày: 15/12/2026 / 22/12/2026", Ngày QĐ căn cứ `dd/MM/yyyy`. Dòng "Hà Nội, ngày 15 tháng 12 năm 2026" là thể thức VB hành chính (DATE_VI) — **giữ nguyên** | `qdxh-38135-truoc.pdf`, `e2e-d44-popup-xem-van-ban.png` |

Script (chạy lại an toàn, DEV = 0 dòng; dùng cho môi trường chưa chuyển):
`code/backend/config-engine-service/src/main/resources/db/data-261215-qdxh-don-vi-tiep-nhan-khac.sql` + `-ROLLBACK.sql`.

**Phát hiện ngoài phạm vi:** mẫu in 339 (`QDXH-97c9….docx`) CHƯA có 2 cột *Thời hạn thực hiện từ/đến ngày* và ô *Đơn vị tiếp nhận hàng DTQG* như QLVB:123 mô tả (bảng in: STT…Số lượng). Cần sửa mẫu docx + DOC_TEMPLATE_FIELD (`GOODS_EXEC_FROM_DATE/TO_DATE` `dd/MM/yyyy`) — chưa làm.
Hiển thị phụ: màn Xem 37563 ô *Cấp trên* hiện "3" thay vì "Cấp Cục".

## D42 — QĐ xuất cấp Chi Cục bắt buộc Số văn bản căn cứ

Luật mới (REQUIRED trên `PARENT_DECISION_NO`, DOC_TYPE_FIELD 27054):
`APPLY_WHEN = ISSUER_LEVEL = '4' AND NOT (METHOD = 'XUAT_CTRO' AND EXPORT_DIRECTIVE = 'Khác') AND NOT (<ca ĐCNB của luật 10936>)`
- Miễn Cứu trợ + Chỉ thị xuất = Khác (QLVB:188, ô Số QĐ bị ẩn theo VISIBLE_WHEN).
- Ca ĐCNB giữ luật 10936 (câu báo riêng) → không báo trùng.
- Chiều Xuất chỉ có Phân loại `QD` (AP_DOMAIN `VB_PHAN_LOAI_XUAT`) ⇒ CV/TTr không ảnh hưởng (76 R11).

Script: `data-261215-qdxh-chi-cuc-bat-buoc-can-cu.sql` + `-ROLLBACK.sql` — **CHƯA chạy trên DEV** (cần anh duyệt mã tệp qua `run-dev-sql.js`).
Unit test: `QdxhChiCucParentDecisionRequiredTest` — 12/12 xanh (8 hình thức Chi Cục thiếu căn cứ ⇒ chặn; có căn cứ ⇒ qua; CTRO+Khác ⇒ miễn; Cấp Cục ⇒ không chặn; ĐCNB ⇒ chỉ câu báo cũ).
E2E sau khi chạy script: mở QĐ xuất Chi Cục Dự thảo, bỏ Số QĐ, bấm Lưu ⇒ phải báo câu D42.

## D44 — Sửa/Xong ở bản dự thảo QĐ/CV xuất + gửi QLVB

**Kết luận: LỆCH.**
- QLVB:273-276 (11/12): bản Dự thảo có *Sửa/Xong* (sửa trực tiếp nội dung), áp cả QĐ và CV chiều Xuất; nội dung đã sửa gửi QLVB khi Gửi duyệt.
- Thực tế (E2E 38135 Dự thảo): popup *Xem mẫu in chứng từ* chỉ có `Tải file Word | Tải lên file Word | Tải file | In | Đóng | Đính kèm` — **không có Sửa/Xong** (`e2e-d44-popup-xem-van-ban.png`).
- Nguyên nhân: nút Sửa/Xong (`document-print-preview-dialog.component.ts:135-138`) chỉ hiện khi loại chứng từ khai ACTION_POLICY `previewFields`; trên DEV chỉ doc 310 có. Doc 339 không có ô nội dung RICHTEXT/CONTENT nào trong mẫu để sửa ⇒ không sửa được bằng FE đơn thuần (cần thiết kế ô nội dung + mẫu docx + cấu hình — phạm vi SA/BA).
- Gửi QLVB: đường sửa nội dung hiện có là *Tải lên file Word* → khi Gửi duyệt `DocTemplateRenderServiceImpl.renderAndStore` lấy file Word tải lên (DRAFT_WORD, dòng ~971) → `DocExtSignService.prepare/send` gửi QLVB. Phần này khớp ý "nội dung đã sửa được gửi sang QLVB" (đọc mã; không bấm Gửi duyệt vì là thao tác ghi).
- "Công văn xuất": DEV chưa có Phân loại CV chiều Xuất (`VB_PHAN_LOAI_XUAT` chỉ `QD`) ⇒ không kiểm được ca Công văn.
- Không sửa mã cho D44 (không có commit `[D44]`).
