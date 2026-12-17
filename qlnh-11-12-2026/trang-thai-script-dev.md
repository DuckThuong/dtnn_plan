# Trạng thái script / deploy trên DEV — 11/12/2026

Chỉ chạy trên DEV (DTNN_BUSINESS 10.15.24.105). Mỗi đợt chạy đều đã được @thuongtd6 xác nhận. SIT chưa chạy.

| # | Giờ | Việc | Tệp | Mã tệp | Anh xác nhận | Kết quả |
|---|---|---|---|---|---|---|
| 1 | ~10:19 | Script PM-1995 (BBXNKL: Chức vụ Bên A lấy lại khi đổi Họ tên) | `code/backend/config-engine-service/src/main/resources/db/update-nhap-hang-261211-bbxnkl-chuc-vu-ben-a.sql` | 89da4bc07353 | 10:18 "Có làm đi" | COMMIT. Thêm 1 luật (DOC_FIELD_RULE 14110). SELECT kiểm tra MOI = 1 |
| 2 | ngay sau 1 | Làm mới cache cấu hình chứng từ | `PUT /category/api/doc-type/refresh-cache` | — | như trên | HTTP 200 |
| 3 | 10:22–10:26 | Kiểm tra trên web DEV, chỉ đọc | `plans/PM-1995/e2e-dev/` | — | như trên | **Đạt**, chi tiết bên dưới |

**Chi tiết bước 3**
- Bản kiểm tra: BBXNKL 14093 (`BBXNKL/0522/2026/CC-HN`), trạng thái Dự thảo, mở bằng nút Chỉnh sửa.
- Đổi Họ tên sang T123 Duyệt thì Chức vụ thành "Phó Chi cục trưởng". Đổi về T175 thì Chức vụ về "Chi cục trưởng".
- Không lưu: 0 request ghi. SELECT trước và sau giống nhau.

| 4 | ~10:50 | Script PM-1944 (gắn vai ký KEEPER cho chức vụ Thủ kho TEST_TK) | `docs/database/data-261210-chuc-vu-thu-kho-gan-vai-keeper.sql` (nhánh fix/bkch-nguoi-giao-diem-kho-di-261207) | 4b59e5303e20 | 10:49 "Oce confirm" | COMMIT. rowsAffected 1, POSITION_ID 9 → SIGN_ROLE KEEPER. Kiểm: render PNK 37391 trên DEV (`GET /config-engine/api/business-minutes/37391/render-current-template`, HTTP 200) in đủ cả 3 họ tên: KTT "Luong KẾ TOÁN", Thủ trưởng "Lương Thủ trưởng", Thủ kho "Thủ kho chi cục 3". Tệp: `plans/PM-1944/dev-sau-script/37391-render-dev.pdf`. Khôi phục: `...-keeper-ROLLBACK.sql` |

| 5 | ~11:40 | Script PM-2012 (LNK ĐCNB/ĐCGCC chỉ còn 1 cột Đơn giá) | `update-nhap-hang-261211-lnk-dcnb-don-gia.sql` | 2ba37940a15f | 11:28 "anh confirm chạy" | COMMIT. 32260 UNIT_PRICE thành SELECT + SOURCE_FIRST(), 2 luật chuyển sang ô này; 32330 TRANSFER_PRICE VISIBLE_WHEN FALSE |
| 6 | ngay sau 5 | Script backfill PM-2012 (bổ sung Đơn giá cho LNK cũ) | `update-nhap-hang-261211-lnk-dcnb-don-gia-backfill.sql` | aef2df6e9335 | như trên | COMMIT. LNK 37566 dòng 1 UNIT_PRICE = 25000. Bản in LNK 37508: Đơn giá 10.000, Thành tiền 10.000 |
| 7 | ~11:50 | Script PM-2013 (mẫu in LNK, cột Ký hiệu lấy mã hàng) | `update-nhap-hang-261211-goods-symbol-code.sql` | 59b16d743fec | như trên | COMMIT, 1 dòng NH_GOODS_SYMBOL_TEXT. In lại LNK 845: Ký hiệu = TESTPROTO-VT-001 (`plans/PM-2013/dev-sau-script/lnk-845-render-dev.pdf`) |
| 8 | ~14:45 | Dọn dữ liệu E2E-261211 nhóm A + B (anh "Ok, chạy đi") | `plans/E2E-261211/don-chung-AB-261211.sql` (ROLLBACK `-ROLLBACK.sql` 103030d16b8e) | 5328bd085e13 | anh xác nhận | COMMIT: QĐ 37732 STATUS=0 (1), NHVK 37741 STATUS=0 (1), DOCUMENT 32789/32798 STATUS=0 (2), xoá DOC_ATTR 851947 (cờ EXEC_STARTED_BRANCHES QĐ 37390) (1). SELECT sau: đúng. Ngoài DB chưa dọn: tiến trình BPM 4188735e-f531-11f1-9c31-0242ac140006, số QLVB giả lập 1277 |
| 9 | ~14:51 | PM-2023 (anh "ok" 14:50): upload mẫu `PNK-261211.docx` → `ims:category/doc-templates/mauin-pnk-261211/pnk-261211.docx`, rồi script đổi TEMPLATE_PATH PNK | upload c0524c13f704 · `update-nhap-hang-261211-pnk-mau-in-tich-luong-kg.sql` (ROLLBACK 62e17d9f210a) | 2b1623a07698 | anh xác nhận | Upload HTTP 200; COMMIT 1 dòng; refresh-cache 200. In lại PNK 37726: "Tích lượng kho sử dụng: 10.000.000 kg." (`plans/PM-2023/dev-sau-script/pnk-37726-render-dev.pdf`). Jira PM-2023 → Resolved |
| 10 | ~15:10 | PM-2024 (anh "ok" 15:08): nhãn Đơn giá LNK/PNK sang dấu chấm (4 ô UNIT_PRICE/TRANSFER_PRICE) | `update-nhap-hang-261211-don-gia-dau-cham.sql` (ROLLBACK 250c0bbb853e) | a2fe95e8e84c | anh xác nhận | COMMIT, 4 ô "đã đổi nhãn"; refresh-cache 200. SELECT sau: 4 ô UPDATED_BY nhap-hang-261211-don-gia-dau-cham, có NLS_NUMERIC_CHARACTERS (UNIT_PRICE 3 chỗ, TRANSFER_PRICE 1). Jira PM-2024 → Resolved |
| 11 | ~15:40 | Dọn dữ liệu E2E-261211 nhóm C (anh "ok làm đi") | `plans/E2E-261211/don-chung-C-261211.sql` (ROLLBACK d8d3101e80d4) | 0c9e98dd5cf4 | anh xác nhận | COMMIT: 6 BBXNKL (37743, 37752, 37757, 37760, 37761, 37762) STATUS=0; 6 DOCUMENT ký ngoài STATUS=0. 37750 đã Xóa trên giao diện. Đợt E2E-261211 đã dọn hết dữ liệu trong DB |
| — | — | Làm mới cache sau mỗi đợt | `PUT /category/api/doc-type/refresh-cache` | — | — | HTTP 200 |

Khôi phục khi cần: `update-nhap-hang-261211-bbxnkl-chuc-vu-ben-a-ROLLBACK.sql` (mã f24759ac2273), chạy xong thì refresh-cache.
