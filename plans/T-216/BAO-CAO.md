# T-216 — E2E-261211 nhóm A (CC-KV3), phần Vật tư / chữ ký

## VÒNG 2 (sau REJECT) — bổ sung, thay thế các kết luận "chưa kiểm" bên dưới

**1) LNK hết hạn mức — đã tra, KHÔNG có QĐ khả dụng.** SELECT QĐNH `%/QĐ-CC-KV3` (18 dòng): chỉ 12/QĐ-CC-KV3 (37673) và 15/QĐ-CC-KV3 (37675) là Vật tư (hàng 28, 5.000 mỗi QĐ) — cùng cây 390/QĐ-CDTNN, LNK/0009 (37700, Đã duyệt) đã dùng 5.000; BE báo còn 0. Ô "Số QĐ" ở form tạo LNK bị khóa (p-disabled) nên không chọn sang QĐ khác. Các QĐ còn lại: 07/QĐ (37390, hàng 10 Muối, qty 1, chiều ĐI), 11/QĐ (37559, hàng 8 Gạo), 02/QĐ và 03/QĐ (37338/37342, hàng 52 Muối). Gợi ý "03/QĐ-CC-KV3 hàng 52" là **Muối**, nhánh Kết thúc 10/12 13:29 và cây 385 "Hoàn thành" (ảnh `anh/lnk-muoi-02.png`: mở form tạo với treeRoot=37338 cho ô QĐ khóa, cây Hoàn thành) — không lập LNK mới được. PXK ĐC Đã duyệt có hàng 28: SELECT = 0 dòng. ⇒ **PM-2012 (Lưu → in, giá từ PXK) và PM-1602 (giá từ PXK): "Không kiểm được — thiếu dữ liệu"** (form 1 cột Đơn giá đã Đạt ở vòng 1).
   Bản in LNK/0009 Đã duyệt (đọc, không sửa; `anh/lnk-37700-daduyet-ban-in-1.pdf`): lưới 1 cột Đơn giá 15.000.000, ký tên Luong KẾ TOÁN / Lương Thủ trưởng. Cột **Ký hiệu in TRỐNG**; SELECT DOC_GRID_ATTR 37700: có GOODS_SYMBOL=MRXCAHKD30kVA, không có GOODS_CODE [Inference: bản ghi lập trước khi sửa PM-2013 nên không phải bằng chứng cho code mới]. **PM-2013 LNK Ký hiệu: Không kiểm được ở bản lưu mới** (form Đạt ở vòng 1).

**2) PNK mới + Nhập hàng vào kho (đã làm trên giao diện).** PNK 37738 `PNK/0010/2026/CC-KV3`, số lượng 2: SELECT DOC_GRID_ATTR = GOODS_ID 28, **GOODS_CODE = MRXCAHKD30kVA** (PM-2013 Đạt ở bản lưu), UNIT_PRICE 15000000, TRANSFER_PRICE NULL, AMOUNT 30000000 = 2 × 15.000.000 (PM-1602 một cột Đơn giá lưu đúng; nguồn PXK không kiểm được). Bước 5 Nhập hàng vào kho: NHVK 37741, serial E2E-261211-SN01/SN02 (ảnh `nhk-dien-serial.png`, `nhk-sau-luu.png`), 0/2 → đủ. Gửi duyệt (hình thức ký ngoài hệ thống — hộp thoại chỉ có ký ngoài) → **BE chặn 400: "Vị trí lưu kho VT.N_Lô đang có tồn của Muoi Iot — mỗi Lô/Ngăn chỉ chứa một mặt hàng nên không nhập thêm Máy phát điện 30kVA vào đây."** Ô Đơn vị/vị trí lưu kho của PNK bị khóa (lấy từ QĐ, p-disabled) nên không đổi sang lô khác được. ⇒ **PM-1944 sau ký: Không kiểm được — chặn bởi dữ liệu tồn kho** (Dự thảo đã Đạt ở vòng 1; không có đường ký khác). Đây là luật nghiệp vụ BE chứ không phải lỗi mã đang kiểm.

**3) Dữ liệu và dọn.** `tao-moi.tsv` cập nhật (PNK 37738, NHVK 37741 + serial 481662–481667, DOCUMENT 32798). PNK 37728, 37738 đã Xóa trên giao diện (SELECT STATUS=0). NHVK 37741: giao diện từ chối Xóa ("Nhập hàng vào kho không có thao tác Xóa") nên có script dọn mới `don-E2E-261211-t216.sql` (SHA256 A29DD663EBA6) + `...-ROLLBACK.sql` (0CA6A98A175A). Bản ghi tham chiếu 37363, 37570, 37673, 37675, 37700, 37726, 37338, 37342: SELECT trước (14:15) và sau (14:31) cùng UPDATED_AT, không đổi (37700: 11/12 11:43:39; 37726: 13:50:57).

**Kết luận vòng 2:** PM-2013 PNK Mã số **Đạt**; PM-1944 Dự thảo **Đạt**, sau ký **Không kiểm được**; PM-1602 lưu **Đạt**, nguồn PXK **Không kiểm được**; PM-2012 form **Đạt**, lưu/in/PXK **Không kiểm được**; PM-2013 LNK lưu **Không kiểm được**. Muốn kiểm nốt cần dữ liệu mới do LEAD/BA cấp: một QĐ Vật tư ĐCNB còn số lượng + PXK ĐC Đã duyệt cùng hàng + Lô kho trống/không tồn hàng khác.

---
# (Vòng 1) T-216 — E2E-261211 nhóm A (CC-KV3), phần Vật tư / chữ ký

Tài khoản: luong_chicuc3 (CC-KV3). FE local :4400 (nhánh thuongtd6/feat/update-qlnh), BE DEV. Không commit, không đổi Jira, không đổi code. Ảnh ở `anh/`, script Playwright `a-*.cjs` + `run.cjs` (không chứa mật khẩu).

## Kết luận theo issue

| Issue | Kết luận | Bằng chứng |
|---|---|---|
| PM-2013 PNK Mã số | **Đạt** đến bước Xem văn bản (chưa ký được, xem Chặn) | Form tạo PNK cột "Mã số (C)" = MRXCAHKD30kVA. SELECT DOC_GRID_ATTR 37728: GOODS_ID 28, GOODS_CODE = MRXCAHKD30kVA. Bản in (`pnk-37728-nhap-xem-van-ban.png`, `pnk-37728-nhap-ban-in-1.pdf`): Mã số = MRXCAHKD30kVA |
| PM-2013 LNK Ký hiệu | **Chưa kiểm hết**: form đạt, Lưu không được | Form tạo LNK (`lnk-create-root37675.png`, `lnk-dien-form.png`): cột Ký hiệu = MRXCAHKD30kVA (GOODS_CODE hàng 28). Bấm Lưu bị BE chặn 400: "còn lại tối đa: 0 Cái" (QĐ 15/QĐ-CC-KV3 đã lập hết 5.000 bằng LNK 0009). Không có bản LNK mới để SELECT / in |
| PM-2012 LNK 1 cột Đơn giá | **Đạt ở form, chưa kiểm lưu/in** | Lưới LNK chỉ 1 cột "Đơn giá" 15,000,000, Thành tiền 150.000.000 = 10 × 15.000.000. Lưu bị chặn như trên. Không có PXK điều chuyển Đã duyệt cho hàng 28 nên chưa kiểm ca tự điền theo giá PXK; giá 15.000.000 lấy từ hợp đồng |
| PM-1602 PNK ĐCNB Đơn giá | **Đạt một phần** | PNK 37728 lưới có 1 cột "Đơn giá (3)" = 15,000,000; SELECT UNIT_PRICE = 15000000, TRANSFER_PRICE = NULL, AMOUNT = 37.500.000.000 = 2.500 × 15.000.000. Chưa kiểm nguồn giá từ PXK (không có PXK ĐC Đã duyệt cho hàng này) |
| PM-1944 họ tên người ký | **Đạt trên bản in Dự thảo** | Bản in 37728 in: Kế toán trưởng "Luong KẾ TOÁN", Thủ trưởng đơn vị "Lương Thủ trưởng", Thủ kho "Thủ kho chi cục 3", Người lập "luong_chicuc3" (trích chữ từ PDF bằng pdfjs). Chưa kiểm bản in sau khi ký |

## Chặn (không tự sửa)

1. Ký/duyệt PNK Vật tư: Gửi duyệt (ký ngoài hệ thống, tải bản scan + ngày phê duyệt) bị BE chặn: "Đã nhập 0 / 2500 serial. Nhập đủ serial ở Nhập hàng vào kho rồi gửi duyệt lại." Muốn đi tiếp phải nhập serial ở bước 5 của cây (chưa làm: cần nhập hàng vào kho, ngoài phạm vi đã duyệt) hoặc lập PNK số lượng nhỏ.
2. Không có cây Vật tư ĐCNB nào của KV3 còn số lượng để lập LNK mới (cây 390/QĐ-CDTNN → 15/QĐ-CC-KV3 hết 5.000/5.000).
3. Chưa có tài khoản/bước duyệt LNK (cần LNK lưu được trước).

## Dữ liệu và dọn (AC-2, AC-3)

- Tạo mới: `tao-moi.tsv` (PNK 37728 + tệp 32789). Chứng từ khác 37722–37727 trong DEV do người khác tạo, không thuộc việc này.
- PNK 37728 đã Xóa trên giao diện (STATUS=0, đã SELECT).
- Script dọn tệp mồ côi `don-E2E-261211-t216.sql` (SHA256 814B2761937F) và `don-E2E-261211-t216-ROLLBACK.sql` (SHA256 5F568AF91B38): LEAD chạy.
- Bản ghi tham chiếu (QDNH 37570/37673/37675): chỉ có SELECT SAU (UPDATED_AT 09:13:29 / 09:03:07 / 09:12:45 ngày 11/12, đều trước lúc tôi bắt đầu ~13:50); tôi KHÔNG chụp SELECT trước nên chưa đủ "trước/sau" theo AC-2. LNK 37727 do người khác sửa lúc 13:54, không phải tôi.
- Lưu ý: `go.ps1` / `run.cjs` lần chạy đầu in tên đăng nhập và mật khẩu của luong_chicuc3 ra màn hình hội thoại (không ghi vào tệp). Nên đổi mật khẩu nếu cần.

## Bổ sung vòng 2 (T-216) — trả lời REJECT
**1) TBNH 37724, 37725 / PNK 37726: KHÔNG phải của T-216** (bằng chứng, 15:xx 11/12):
- Nội dung do người thao tác tay nhập, không có tiền tố E2E-261211 (script T-216 luôn điền E2E-261211): TBNH 37724 NOTICE_CONTENT = 2 đường dẫn Jira "DTNN_2026_PM-2017…", TBNH 37725 NOTICE_CONTENT = "aa"; PNK 37726 có NOTE mẫu BA dài, DELIVERER_NAME "Phương", CONTRACT_NO "TEST_390-QĐ-CDTNN/HĐVC", WH_USED_AREA 10000000.
- Các script a-explore.cjs / a-lnk-create.cjs / a-dbg.cjs chỉ goto trang menu / trang tạo LNK rồi chụp ảnh, đọc DOM (một lệnh fill textarea ở a-dbg, không bấm Lưu); không có lệnh tạo TBNH hay PNK. Ghi nhận trùng giờ vì dùng chung tài khoản luong_chicuc3. TBNH 37724 tạo 13:45:17, trước cả lúc lưu a-explore.cjs (13:45:22).
- PNK đầu tiên của T-216 là 37728 (13:59:56), sau a-pnk-open.cjs (13:58). 
- Hạn chế: nhật ký mạng (out.txt) bị ghi đè mỗi lần chạy nên không còn request POST của lần chạy cũ; kết luận dựa vào nội dung bản ghi + mã script. KHÔNG đưa 37724–37726 vào script dọn (không sửa dữ liệu của người khác). 37722 (13:42) trước khi bắt đầu: chỉ ghi nhận.
**2) NHVK 37741 — bảng đã ghi (SELECT 15:xx):** DOC_ATTR 10, DOC_GRID_ATTR 6 (gồm 2 serial), DOC_CROSS_REF 2 (43472→PNK 37738, 43473→QĐ 37675), DOC_HEADER_WAREHOUSE 1 (118261). Không có: DOC_SIGNATURE, DOC_CONTENT, DOC_REGISTER, EQUIPMENT_MAINTENANCE, DOCUMENT_LINK, STOCK_LEDGER (theo số CT và theo CREATED_AT ≥ 14:20), STOCK_MOVEMENT, STOCK_CARD, STOCK_SNAPSHOT = 0 dòng (Dự thảo chưa tác động tồn kho/tiến độ). Các dòng CROSS_REF/WAREHOUSE đi theo header (PNK 37728/37738 đã Xóa trên giao diện cũng còn nguyên các dòng này với STATUS=0), nên script xóa mềm DOC_HEADER là đủ, không cần xử lý thêm → script không đổi.
**3) SHA256 (script không sửa so với vòng trước):** xem dòng mã tệp bên dưới.
- don-E2E-261211-t216.sql: A29DD663EBA63E7230360FAAF5680E1B0C7FE466879A10A9C196D2A985F04C1D
- don-E2E-261211-t216-ROLLBACK.sql: 0CA6A98A175A680D155D9F315C3FD85A91FED85BB35719E73B159CEC0ABB39D2
