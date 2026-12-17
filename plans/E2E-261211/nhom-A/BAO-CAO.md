# E2E-261211 nhóm A (CC-KV3) — T-212: PM-2012, PM-2013, PM-1944, PM-1602

Người thực hiện: THUONGTD7 (việc con T-216, đã duyệt). Bằng chứng chi tiết, ảnh, PDF bản in, script Playwright: `plans/T-216/` (`BAO-CAO.md`, `anh/`). FE local :4400 nhánh `thuongtd6/feat/update-qlnh`, BE DEV, tài khoản lập luong_chicuc3. Không commit, không đổi Jira, không sửa code. Script đăng nhập đọc mật khẩu từ biến môi trường (không có trong tệp).

## Kết luận

| Issue | Phần đã kiểm | Kết luận | Phần chưa kiểm — nguyên nhân |
|---|---|---|---|
| PM-2012 LNK ĐCNB 1 cột Đơn giá | Form tạo LNK: 1 cột "Đơn giá" 15.000.000, Thành tiền = SL × giá | **Đạt ở form** | Lưu / ký / in: **Không kiểm được** — BE chặn 400 "còn lại tối đa: 0 Cái" (QĐ 15/QĐ-CC-KV3 hàng 28 đã dùng hết 5.000 bởi LNK/0009 37700). QĐ 03/QĐ-CC-KV3 hàng 52 là Muối, cây 385 đã Hoàn thành → không lập LNK mới. Không có PXK ĐC Đã duyệt cho hàng 28 → chưa kiểm ca tự điền/nhiều giá từ PXK |
| PM-2013 Mã số (PNK) | PNK 37738: form "Mã số" = MRXCAHKD30kVA; SELECT DOC_GRID_ATTR GOODS_CODE = MRXCAHKD30kVA; bản in PNK 37728 Mã số đúng | **Đạt** (form, lưu, bản in Dự thảo) | Bản in sau ký: không kiểm được (xem PM-1944) |
| PM-2013 Ký hiệu (LNK) | Form tạo LNK: Ký hiệu = MRXCAHKD30kVA | **Đạt ở form** | Lưu/in LNK mới: **Không kiểm được** (hết hạn mức, như PM-2012). LNK 37700 cũ in Ký hiệu trống — [Inference] bản ghi lập trước bản sửa, không dùng làm bằng chứng |
| PM-1944 họ tên người ký (PNK) | Bản in PNK 37728 Dự thảo: KTT "Luong KẾ TOÁN", Thủ trưởng "Lương Thủ trưởng", Thủ kho "Thủ kho chi cục 3" | **Đạt ở bản in Dự thảo** | Sau ký: **Không kiểm được** — gửi duyệt PNK 37738 bị BE chặn 400: lô "VT.N_Lô" đang tồn Muối Iot, không nhập Máy phát điện 30kVA; ô vị trí kho khóa theo QĐ. Luật nghiệp vụ BE, không phải lỗi mã đang kiểm |
| PM-1602 PNK ĐCNB 1 cột Đơn giá | PNK 37738: 1 cột Đơn giá; SELECT UNIT_PRICE 15000000, TRANSFER_PRICE NULL, AMOUNT 30000000 = 2 × 15.000.000 | **Đạt** (form + lưu) | Nguồn giá từ PXK: **Không kiểm được** — không có PXK ĐC Đã duyệt cho hàng 28 |

Muốn kiểm nốt cần dữ liệu do LEAD/BA cấp: một QĐ Vật tư ĐCNB KV3 còn số lượng + PXK ĐC Đã duyệt cùng hàng + lô kho trống (không tồn hàng khác).

## Dữ liệu tạo mới và dọn (AC-2, AC-3)

- Danh sách: `tao-moi.tsv` (bản sao từ T-216).
- Đã Xóa trên giao diện: PNK 37728, 37738 (STATUS=0, SELECT lại 11/12 khi duyệt).
- Còn lại cho LEAD chạy trên DEV: `don-E2E-261211-t216.sql` — xóa mềm NHVK 37741 (giao diện không có Xóa) và DOCUMENT 32789, 32798.
  - SHA256 `don-E2E-261211-t216.sql`: A29DD663EBA63E7230360FAAF5680E1B0C7FE466879A10A9C196D2A985F04C1D
  - SHA256 `don-E2E-261211-t216-ROLLBACK.sql`: 0CA6A98A175A680D155D9F315C3FD85A91FED85BB35719E73B159CEC0ABB39D2
- TBNH 37724, 37725, PNK 37726 (cùng tài khoản luong_chicuc3) không có tiền tố E2E-261211, không thuộc việc này → không đưa vào dọn.
- Bản ghi tham chiếu 37338, 37342, 37363, 37570, 37673, 37675, 37700, 37726: SELECT trước (14:15) / sau (14:31) cùng UPDATED_AT. Vòng 1 thiếu SELECT trước cho 37570/37673/37675 (UPDATED_AT 09:xx, trước lúc bắt đầu ~13:50).

## Lưu ý an toàn

Lần chạy đầu `go.ps1`/`run.cjs` in tên đăng nhập + mật khẩu luong_chicuc3 ra hội thoại của agent (không ghi tệp). Nên đổi mật khẩu tài khoản này.
