# PM-1988 — Bằng chứng cột "Số chứng từ nhập" (RECONCILE_LINES) + lưới IMPORT_PACKAGE

- Ngày chụp: 11/12/2026 (ảnh BBĐC-0499 / QDNH-36716), riêng ảnh Sửa BBĐC-1029 chụp 10/12/2026 14:08.
- Mã local: fe-angular nhánh `thuongtd6/feat/update-qlnh`, HEAD `c051607f` (gồm d22685da), `ng serve dtnn --port 4400`.
- Tài khoản: admin của phòng (không ghi mật khẩu vào bằng chứng). Chỉ MỞ XEM (`mode=view`), không Lưu/Gửi.
- URL (không kèm mật khẩu):
  - DEV: `http://10.15.24.72:8095/document-dynamic/import/<ID>?mode=view`
  - Local: `http://localhost:4400/document-dynamic/import/<ID>?mode=view`

## AC-1 — Số chứng từ nhập (BBĐC có nhiều PNK)
Chứng từ: BBĐC `BBDC/0499/2026/CC-HN`, DOC_HEADER_ID **13106** (dòng 1 có 13 số PNK).

| Ảnh | Nội dung |
|---|---|
| anh/PM1988-truoc-DEV-BBDC-0499-view.png | TRƯỚC (DEV): ô bị cắt "PNK/0476/2026/CC-HN, F…" |
| anh/PM1988-sau-local-BBDC-0499-view-HEAD-c051607f.png | SAU (local, HEAD c051607f, chụp lại 11/12): đủ 13 số PNK, xuống dòng, không cần hover |
| anh/PM1988-sau-local-BBDC-1029-sua-10-12.png | Tham khảo: màn Sửa BBĐC-1029 (local, 10/12) |

Kiểm DOM local: ô `PNK/0476…` đến `PNK/1219/2026/CC-HN` hiện đủ 13 số trong một ô.

## AC-2 — Lưới IMPORT_PACKAGE không đổi
Chứng từ: QDNH `17/QĐ-CC-HN`, DOC_HEADER_ID **36716** (tìm bằng DOC_GRID_ATTR GRID_KEY=IMPORT_PACKAGE, FIELD_KEY=BID_PACKAGE_NO; DEV chỉ đọc). Lưới "Thông tin chi tiết" có cột Gói thầu số (BID_PACKAGE_NO) = GT-QA1201-TBNH2 và Tên nhà thầu (SUPPLIER_NAME) = Công ty CP Lương thực Kinh Bắc.

| Ảnh | Nội dung |
|---|---|
| anh/PM1988-truoc-DEV-QDNH-36716-view-IMPORT_PACKAGE.png | TRƯỚC (DEV) |
| anh/PM1988-sau-local-QDNH-36716-view-IMPORT_PACKAGE.png | SAU (local, mã nguồn local `main.js`) |

Chụp lại ảnh DEV lần 2 (11/12): trang thật `http://10.15.24.72:8095/...` (nginx, bundle `main-KHDC33IG.js`; URL xác nhận bằng location.href trước khi chụp). SHA256 (16 ký tự đầu) hai ảnh đều `E0185C2E7287A617` — hai ảnh giống nhau từng pixel. So nội dung lưới: cột Gói thầu số, Số hợp đồng, Tên nhà thầu nhập hàng, Địa điểm nhập hàng (ellipsis "Phú…" cùng vị trí), Tên hàng (cắt "ngắr" cùng vị trí) — độ rộng cột, ellipsis, không xuống dòng đều như nhau. Lưu ý: trên DEV hiện nút loại hàng ghi "Vật tư"; ảnh DEV chụp 10/12 của BBĐC-0499 ghi "Vật tư - Thiết bị" — tôi không giải thích được chênh lệch này (có thể DEV đã đổi cấu hình/bản triển khai giữa hai lần chụp; chưa kiểm). Không ảnh hưởng nội dung lưới. Kết luận: lưới IMPORT_PACKAGE không đổi giữa DEV và local ở chứng từ này. Spec nằm ở T-140/T-190 (`dynamic-document-workspace-import-package.spec.ts`).

## Cột khác của RECONCILE_LINES (không đổi)
anh/PM1988-sau-local-BBDC-0499-view-cot-Ngan-kho-GOODS.png — local, BBĐC-0499: cột STT, Ngăn kho (dòng tên hàng vẫn ellipsis "Muoi Iot - 2026 - xuất x…" như cũ), ĐVT, Số lượng theo HĐ ký, Số lượng thực hiện, Chênh lệch giữ nguyên một dòng; chỉ ô Số chứng từ nhập xuống dòng.

## SHA256 (16 ký tự đầu)
| Ảnh | SHA256 |
|---|---|
| PM1988-sau-local-BBDC-0499-view-HEAD-c051607f.png | 139488C704E03D83 |
| PM1988-truoc-DEV-BBDC-0499-view.png | 7E7799BAA04ED1C4 |
| PM1988-sau-local-QDNH-36716-view-IMPORT_PACKAGE.png | E0185C2E7287A617 |
| PM1988-truoc-DEV-QDNH-36716-view-IMPORT_PACKAGE.png | E0185C2E7287A617 |

## AC-4
Chỉ đọc DEV (oracle chỉ SELECT, web chỉ xem), không Lưu/Gửi, không commit.

