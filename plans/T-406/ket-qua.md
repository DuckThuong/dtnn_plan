# T-406 — E2E B4 (BBKK Tổ kiểm kê) và A70 (TBNH Số HĐ / Ngày ký HĐ) trên DEV

Môi trường: web DEV http://10.15.24.72:8095, tài khoản admin_dtnn; BE DEV. Chỉ kiểm thử, không sửa code/DB.
Kịch bản: `t406api.cjs` (B4, gọi POST `/config-engine/api/business-minutes/create`), `t406a70.cjs` (A70) — cùng thư mục.
Tiền điều kiện (SELECT DEV): DOC_FIELD_RULE 10875–10878 MSG_KEY = `Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký.` (UPDATED_BY nhap-hang-261216-b4-bbkk-to-kk-cau-bao); TBNH S01_INFO có CONTRACT_NO 35412 (SORT 8, SELECT) và CONTRACT_SIGN_DATE 35413 (SORT 9, LABEL, ALWAYS), NOTICE_SENT_AT SORT 10.

Cách chạy B4: lấy BBKK nháp 37593 (QĐ 910/QĐ-CC-HN) làm mẫu, chỉ đổi lưới STOCKTAKE_TEAM + 2 ô đếm NH_TEAM_LEADER_COUNT / NH_TEAM_SECRETARY_COUNT, rồi POST /create. Gọi BE thật nên chạy qua cả luật MIN/MAX lẫn các luật khác. Lý do không đi qua form: form Tạo mới bị chặn trước bởi luật dòng kết quả (xem mục "Ghi chú").

## Bảng kết quả

| # | Việc | Kết quả | Giá trị response / DOM |
|---|---|---|---|
| 1 | B4 ca 1 — chỉ có Thư ký (0 TT + 1 TK) | ĐẠT | HTTP 400, detail `Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký.`, code BUSINESS_VALIDATION_FAILED |
| 2 | B4 ca 2 — 2 Tổ trưởng + 1 Thư ký | ĐẠT | HTTP 400, cùng câu |
| 3 | B4 ca 3 — chỉ có Tổ trưởng (1 TT + 0 TK) | ĐẠT | HTTP 400, cùng câu |
| 4 | B4 ca 4 — 1 Tổ trưởng + 2 Thư ký | ĐẠT | HTTP 400, cùng câu |
| 5 | B4 ca 5 — lưới Tổ kiểm kê trống | ĐẠT | HTTP 400, cùng câu |
| 6 | B4 ca đủ vai (1 TT + 1 TK) — LƯU ĐƯỢC | ĐẠT | Lô 2426 (ngăn 999, kho 998, QĐ 910/QĐ-CC-HN, DOC_DATE 2026-12-17T08:00): POST /create HTTP 200, docHeaderId 38231, DOC_NO BBKK/0620/2026/CC-HN, DuThao; lưới STOCKTAKE_TEAM = Tổ trưởng + Thư ký (SELECT DB). Lô 2875: HTTP 200, id 38232, BBKK/0621/2026/CC-HN (chạy dư để kiểm lần 2). Tên hàng lấy từ POST /grid-rows theo tồn lô (`Gạo tẻ trắng các loại`), không gán cứng |
| 7 | A70 — TBNH 37470 xem (DuThao, NHAP_DTHAU, QĐ 16/QĐ-CC-HN) | ĐẠT | render CONTRACT_NO (35412, SORT 8, SELECT), CONTRACT_SIGN_DATE (35413, SORT 9, LABEL, readonlyWhen ALWAYS), NOTICE_SENT_AT SORT 10; field-options HĐ = `QA1201-TBNH2-02/HĐMB`, ngày ký = 2026-11-22 (khớp V_LNK_HOP_DONG.SIGN_DATE) |
| 8 | A70 ca a — chọn HĐ `QA1201-TBNH2-02/HĐMB` trên form Chỉnh sửa 37470 | ĐẠT | DOM sau chọn: ô Số HĐ `.p-select-label`=`QA1201-TBNH2-02/HĐMB`; ô Ngày ký hợp đồng `.p-select-label`=`22/11/2026`, p-select có class `p-disabled`, combobox `aria-disabled="true"`, `tabindex="-1"` ⇒ không nhập/mở được (click force: dropdown không mở, 0 option). Ảnh t406-a70-a-chon-HD.png |
| 9 | A70 ca b — bỏ chọn HĐ bằng nút x | ĐẠT | Sau bấm x: Số HĐ label rỗng, nút x biến mất; Ngày ký label = rỗng (vẫn p-disabled, aria-disabled=true). Ảnh t406-a70-b-bo-chon.png. Sau đó bấm Hủy → hộp "Hủy thao tác — Dữ liệu đã nhập chưa được lưu" và thoát, KHÔNG Lưu: 37470 không bị sửa (BLOCKED=[] vì không có request ghi) |
| 10 | A70 ca c — không chọn HĐ vẫn Lưu được | ĐẠT | Tạo mới qua ⊕ Thông báo giao hàng (QĐ 16/QĐ-CC-HN, DK-HN-01), Số HĐ trống (DOM label rỗng trước lưu), bấm Lưu nháp: POST /create HTTP 200, docHeaderId 38230, DuThao, attrs không có CONTRACT_NO / CONTRACT_SIGN_DATE, không báo lỗi. Ảnh t406-a70-c-truoc-luu.png / -sau-luu.png |

Mã lỗi traceId từng ca (tra log BE): ca1 0e2ed319-4807-4c92-9a49-ced0f9842a9e; ca2 c8d41fc1-df2c-4a18-bf0e-6a0f22afc801; ca3 78b2ebf0-c476-470c-bfc6-1b409dd7d12f; ca4 9a8b6018-a489-4243-ad36-bbb0c6edeca7; ca5 3be05de9-a7bc-47dc-9ddc-e238ae476a22.

## Ca KHÔNG ĐẠT — đề xuất sửa
Không có ca KHÔNG ĐẠT. (Vòng 1 ca đủ vai chưa lưu được; vòng 2 đã lưu được ở lô 2426/2875 — xem hàng 6.) Ghi chú cũ: vì thiếu dữ liệu sạch để lập BBKK mới (QĐ 910 không còn lô trống có tồn khớp). Đề xuất: nếu cần bằng chứng "lưu thành công", lập qua form Tạo mới với lô có tồn đang còn trong QĐ kiểm kê khác hoặc để tester dựng sẵn QĐ + tồn; hoặc BA/tester xác nhận bằng UI. Không cần sửa script `update-nhap-hang-261216-b4-…sql` / `…-a70-…sql`.

## Ghi chú
- Chưa chạy qua form UI cho B4: form Tạo mới bị chặn bởi lỗi dòng kết quả (Tên hàng trống/ngăn-lô hàng thừa) ở QĐ 910, không liên quan B4. Ảnh trước/sau của lần thử V1 trên form: t406-V1-truoc.png (bản sau lưu báo lỗi dòng kết quả, không tới luật Tổ kiểm kê).
- Dữ liệu có sẵn không bị sửa. Chứng từ tạo trên DEV (vòng 2) ghi ở `tao-moi.tsv`: TBNH 38230, BBKK 38231, BBKK 38232 (đều DuThao, admin_dtnn). Ca 1–5 B4 đều bị chặn 400 nên không tạo gì. Script ghi trực tiếp vào tao-moi.tsv.


## Vòng 2 — cách chạy
- A70: 	406a70-form.cjs (ca a, b; không ghi), 	406a70-c.cjs (ca c, ALLOW_WRITE=1).
- B4 đủ vai: CASES=OK LOT=2426 CMP=999 STORE=998 DOCDATE=2026-12-17T08:00 ALLOW_WRITE=1 node dev.cjs … t406api.cjs; GOODS_NAME lấy từ /grid-rows (CATEGORY_CODES=01 cho Lương thực; DOC_DATE phải ≥ ngày duyệt các phiếu tồn, nếu không grid trả 0 dòng).
- Lô được chọn bằng SELECT DEV: lô LOT có tồn (STOCK_MOVEMENT APPROVED tổng > 0) và không có BBKK chưa huỷ/từ chối trong QĐ 910 (DOC_HEADER_WAREHOUSE).
- Không sửa dữ liệu có sẵn; không sửa code/DB.

