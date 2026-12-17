# T-285 (V83-R03) — E2E giao diện Lưu + bản in trên CẤU HÌNH THẬT DEV, 15/12/2026 13:30–13:38

## Môi trường
- DEV: LEAD chạy `data-261215-bbkk-ngan-lo-cha-tuy-chon.sql` mã **4194677eb1c4** lúc 13:23 (CHA_TUY_CHON SO=3 DAT=3), refresh-cache 200.
  SELECT lại 13:3x: 35400 `ROW_LOT_ID` = `WAREHOUSE_ID,STOREHOUSE_ID,COMPARTMENT_ID?,LOT_ID?`; 23797/12483 có `COMPARTMENT_ID?,LOT_ID?,ROW_LOT_ID?`;
  `DOC_TEMPLATE_FIELD` 12496 `${NGAN_LO}` = `STOCKTAKE_RESULT.ROW_LOT_NAME`, TRANSFORM NULL. Script đã commit BE `1e14bb7a6`.
- BE local `config-engine-service` :8114 (`gradlew :config-engine-service:bootRun --args=--server.port=8114`, Started 13:29:23, log `be3.log`),
  nhánh `thuongtd6/feat/update-qlnh` HEAD `1e14bb7a6`. FE local `ng serve dtnn --port 4400 --proxy-config T-285/proxy.t285.json`, HEAD `933b656e`.
- Đăng nhập SSO thật (Keycloak DEV) tài khoản `luong_qlh_cc3` (`scripts/t285-ui-login.js`, storageState ở %TEMP%). KHÔNG vá phản hồi (SIM tắt).
- Kịch bản: `scripts/t285-ui-e2e-luu-in.js` — chặn mọi request ghi trừ đúng 1 `POST /business-minutes/create` ở bước Lưu. Không Gửi duyệt.
- grep `eyJ|password|Bearer ` trong `ui-C-*`, `ui-D-*` = 0.

## Kết quả
| Ca | Bằng chứng | Kết quả |
|---|---|---|
| AC-1 cột Ngăn/Lô dòng nạp (BB cấp Nhà kho 91889) | `ui-C-cau-hinh-that-luu-in/02-luoi-dong-nap-ngan-lo.png`, `log.json` bước `luoi-dong-nap` | Header `STT, Ngăn/Lô, Tên hàng, …`; dòng 1 `Ngăn 01 - VŨ THƯ / VT.N_Lô` (tên, không còn mã thô) — ĐẠT |
| AC-1 Tên hàng dòng thêm chưa chọn lô | `03-ten-hang-chua-chon-lo.png` | 7 mặt hàng Muối theo Danh mục — ĐẠT |
| AC-1 Lưu dòng hàng thừa thiếu Ngăn/Lô | `ui-D-chan-thieu-ngan-lo/04-luu-thieu-ngan-lo-bi-chan.png`, `log.json` | Toast "Dòng kết quả 2 là dòng thêm tay (hàng thừa): vui lòng chọn Ngăn/Lô của dòng."; KHÔNG có request create (blocked = 0), URL vẫn `/create` — ĐẠT |
| AC-1 danh sách Ngăn/Lô trong vị trí đã chọn | `05-danh-sach-ngan-lo.png` | 4 lô `VT.N_Lô`, `Lô 2`, `Lô 3`, `Lô 4` của Nhà kho Vũ Thư — ĐẠT |
| AC-1 lô có hàng (91891) chỉ đúng mặt hàng | `06-ten-hang-lo-co-hang.png`, `log.json` api batch `ROW_LOT_ID=91891` | Danh sách 1 mục `Muoi Iot`; đổi lô ⇒ Tên hàng cũ bị xoá và tự điền `Muoi Iot`, ĐVT Kg — ĐẠT |
| AC-1 lô trống (92274) chọn từ Danh mục | `07-ten-hang-lo-trong.png`, `08-dong-thua-da-chon.png` | 7 mặt hàng; chọn `Muối ăn i-ốt`, SL thực tế 150, chênh lệch 150 — ĐẠT |
| Lưu | `09-sau-luu.png`, `10-luoi-sau-luu.png` | Tạo **38134 BBKK/0007/2026/CC-KV3** (DuThao). DB `DOC_GRID_ATTR`: dòng 1 `ROW_LOT_ID=91891`, `NH_SOURCE_ROW=1`; dòng 2 `ROW_LOT_ID=92274`, `ROW_LOT_NAME=…/VT.N_Lô 4`, `STOCKTAKE_ITEM_KEY=23\|0` — ĐẠT |
| AC-2 bản in | `11-ban-in-xem-van-ban.png`, `ban-in-1.pdf` (GET `/business-minutes/38134/render`) | Bảng `TT \| Ngăn/Lô \| Tên hàng \| …`; dòng 1 `Ngăn 01 - VŨ THƯ / VT.N_Lô`, dòng 2 `Ngăn 01 - VŨ THƯ / VT.N_Lô 4` — ĐẠT |

## Ghi nhận ngoài phạm vi (chưa xác minh nguyên nhân)
- [Inference] Dòng thêm tay chọn lô có hàng nhận khoá `52|0` (đơn giá 0, SL sổ sách 0) trong khi dòng nạp cùng lô là `52|10000` — câu nguồn hàng thêm tay
  ghép đơn giá 0. Không ảnh hưởng AC; cần BA xác nhận đơn giá dòng hàng thừa nếu muốn lấy theo lô.
- 13:30 lần chạy đầu: DEV `category/bpm/read/flow-definition` trả 503 tạm thời (cây quy trình không nạp); chạy lại 200.

## Dữ liệu tạo
- 38134 BBKK/0007/2026/CC-KV3 — đã ghi `plans/verify-261214/tao-moi.tsv`; CHƯA dọn, chờ LEAD.
