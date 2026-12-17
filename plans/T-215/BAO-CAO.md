# T-215 — PM-2012/PM-1602 (ĐCNB) — KẾT LUẬN: KHÔNG ĐẠT / CHẶN, chọn hướng (3)

Làm theo hướng (2) của trưởng nhóm. FE local :4400 (nhánh thuongtd6/feat/update-qlnh), BE DEV, tài khoản luong_chicuc3. Không commit, không sửa code, không mật khẩu trong bằng chứng.

## SELECT chứng minh
- 03/QĐ-CC-KV3 (37342, Muối 52): LNK 0004 = 9999 + LNK 0008 = 1 → 10.000/10.000, hết hạn mức (bỏ qua).
- 07/QĐ-CC-KV3 (37390): CHỈ 1 dòng hàng, goods 10 (Muối ăn), DOC_QTY 1, TRANSFER_DIRECTION=DI (không có dòng DEN), không có PXK. V_NH_LOCATION_SOURCE không có dòng cho DOC_NO này ⇒ ô "Đơn vị/vị trí lưu kho" (LNK, SOURCE_REF lọc theo DECISION_NO) trả "Không có dữ liệu" (anh/x-kho-open.png) — ô bắt buộc nên Lưu không được. Cây Muối: bấm "Bắt đầu thực hiện nhập hàng" OK (POST start-execution 200) rồi mở form LNK (treeRoot=37390): ô QĐ tự điền 07/QĐ-CC-KV3, Số hợp đồng "Không có dữ liệu", Nhà cung cấp trống/khoá.
- 02/QĐ-CC-KV3 (37338, Muối 52, SL 10.000, kho 90056, có PXK ĐC 37363 Đã duyệt của KV2 giá 10.000 qua QĐ xuất 05/QĐ-CC-KV2): V_NH_LOCATION_SOURCE có kho 90056. Nhưng mở form LNK với treeRoot=37338/37342/37331 (goods MUOI/LT) ô "Số QĐ điều chuyển" rỗng, bị khoá (nguồn lọc h.PROCESS_INSTANCE_ID = PI của cây; PI 02 ≠ 03 ≠ 385) ⇒ không tạo được LNK cho 02 từ giao diện. Ngoài ra cây hiện LNK 0004/0006/0008 dưới 02 nhưng các LNK này DECISION=03.
- Vật tư (T-216): cây 390→15/QĐ-CC-KV3 hết 5.000/5.000.
⇒ Không có cây ĐCNB của KV3 nào còn hạn mức và lập được LNK/PNK mới. Không đạt phần tạo mới → PM-2012 (ca tự điền theo giá PXK + 1 cột Đơn giá lưu/in) và PM-1602 PNK (nguồn giá PXK) CHƯA kiểm được; form LNK 1 cột Đơn giá đã đạt ở T-216.

## Dữ liệu đã ghi (AC-2/AC-3)
- Tạo mới duy nhất: DOC_ATTR 851947 (cờ EXEC_STARTED_BRANCHES=90055 của QĐ 37390) do bấm Bắt đầu thực hiện. Ghi ở tao-moi.tsv; dọn/ROLLBACK: don-E2E-261211-t215.sql / -ROLLBACK.sql (LEAD chạy). 37390 UPDATED_AT đổi 14:22:44 (trước đó: 08/12 10:49:06). Không có LNK/PNK nào được lưu.
- Không sửa 37338/37342 (UPDATED_AT 07/12 14:21:03 và 10/12 13:29:32, không đổi).

## Đề xuất để mở chặn (chọn 1, không tự làm)
(A) LEAD/BA tạo QĐ nhập ĐCNB mới của KV3 có đủ 2 dòng DI/DEN + kho + PXK ĐC Đã duyệt tương ứng; (B) cho phép UPDATE hạn mức/hoặc thêm dòng DEN cho 07/QĐ-CC-KV3; (C) sửa nguồn DECISION_NO để chấp nhận QĐ 02 theo cây (ngoài phạm vi test).
