# T-284 (V83-R03) — E2E local qua API, 15/12/2026 10:37–10:42

- DEV: LEAD áp `data-261215-bbkk-ngan-lo-theo-dong.sql` mã **18c9b34c9267** lúc 10:35 + refresh-cache 200 (SELECT kiểm 5/5).
- BE local `config-engine-service` :8114 (`gradlew :config-engine-service:bootRun --args=--server.port=8114`, log `bootrun-8114.log`,
  Started 10:37:18), nhánh `thuongtd6/feat/update-qlnh` HEAD `ccdce293f` (có `c2ca12d35`, `09335686a`). Cây làm việc có thay đổi
  CHƯA commit của việc khác (ImportSerial*, messages*) — không đụng BBKK.
- Script: `plans/verify-261214/scripts/t284-e2e.js` (LOAD / LOAD2 / OPTS / RUN / RUN2 / AC3 / CLEAN). Token đăng nhập DEV (DTNN_ADMIN)
  không ghi ra tệp: grep `eyJ…` trong `T-284/*.json`, `*.log` = 0.
- DEV **chưa áp D22** (12475 `UPDATED_BY=qlnh-nguon-chon-cham-261208`) ⇒ BB chỉ LƯU được ở cấp Lô; nạp lưới cấp Nhà kho/Ngăn kiểm
  qua `POST /business-minutes/grid-rows` (đúng API FE gọi khi nạp lưới).

## AC-1 — Nạp lưới theo hàng × đơn giá × ngăn/lô

| Ca | Tham số | Kết quả | Tệp |
|---|---|---|---|
| Nhà kho 998 | STOREHOUSE_ID=998, DOC_DATE 2026-12-15T09:00 | **ĐẠT** 9 dòng, mỗi dòng có ROW_LOT_ID/ROW_LOT_NAME đúng lô: 2875 (1\|25000 sổ 468), 91854 (16\|9800 sổ 10000), 2426 ×2 (8\|10000 sổ 900; 8\|12000 sổ 500), 91856, 1000 (26 sổ 5), 91857, 91855, 91858 | `e2e-ac1-nap-nha-kho-998.json` |
| Ngăn 89 (cùng hàng × đơn giá, khác lô) | COMPARTMENT_ID=89 | **ĐẠT** 3 dòng: 8\|10000 ở Lô 259 (sổ 50) và Lô 169 (sổ 100) là **2 dòng riêng**, + 8\|12200 Lô 259 | `e2e-ac1-nap-ngan-89.json` |
| Ngăn 9119000002 (theo kịch bản) | COMPARTMENT_ID=9119000002 | 0 dòng — do DỮ LIỆU: 8 dòng STOCK_INVENTORY dưới ngăn này không có STOCK_INVENTORY_DETAIL/biến động (SELECT 10:4x) ⇒ thay bằng Ngăn 89 | `e2e-ac1-nap-ngan-9119000002.json` |
| Danh sách Ngăn/Lô dòng thêm | ROW_LOT_ID, STOREHOUSE_ID=998 | 12 nút trong cây 998; Lô 2426 → 1 nút | `e2e-opt-rowlot-*.json` |

SELECT DB sau khi lưu (38120, 38121):

| DOC_NO | ROW_NO | NH_SOURCE_ROW | ITEM_KEY | ROW_LOT_ID | ROW_LOT_NAME | BOOK | ACTUAL | DIFF |
|---|---|---|---|---|---|---|---|---|
| BBKK/0618/2026/CC-HN | 1 | 1 | 1\|25000 | 2875 | Ngăn test Kho Phúc Lý / Lô 03 phúc lý | 468 | 468 | 0 |
| BBKK/0618/2026/CC-HN | 2 | 0 | 1\|0 | 2875 | Ngăn test Kho Phúc Lý / Lô 03 phúc lý | 0 | 10 | 10 |
| BBKK/0619/2026/CC-HN | 1 | 0 | 16\|0 | 90033 | QA9-QLVAX Ngăn 01 / QA9-QLVAX Lô 01 | 0 | 10 | 10 |

Chưa E2E được: LƯU BB cấp Nhà kho/Ngăn (nhiều lô trong một BB) — cần D22 (`0ba1a6059`) trên DEV.

## AC-2 — Chặn khi Lưu (POST /business-minutes/create, QĐ 722/QĐ-CC-HN)

| Ca | Thao tác | Kỳ vọng | Thực tế | traceId |
|---|---|---|---|---|
| 2a | Lô 2426, dòng hàng thừa KHÔNG ROW_LOT_ID | rowLotRequired | **ĐẠT** 400 «Result row 3 was added manually (surplus goods): select its Compartment / Lot.» | 6f3fb5ce-9822-489b-8b48-c8e69467bfd0 |
| 2b | Lô 2426, ROW_LOT_ID=9119000011 (nhà kho khác, request sửa tay) | rowLotOutOfTree | **ĐẠT** 400 «Result row 3: the Compartment / Lot is outside the location selected on the form…» | 03b9823d-dc97-4344-8bfa-bdbcee1199be |
| 2c | Lô 2426 (có hàng 8), dòng thêm hàng 16 | rowGoodsNotInLot | **ĐẠT** 400 «Result row 3: the selected Compartment / Lot currently holds other goods…» | 4725c39c-e3a8-42c8-8b1f-e6aab642add1 |
| 2c2 | Lô 2875 (có hàng 1), dòng thêm hàng 16 | rowGoodsNotInLot | **ĐẠT** 400 cùng câu 2c (dòng 2) | 37460585-3f33-495b-abd6-7b3ca5e05c89 |
| 2e | Lô 2875, dòng thêm hàng 1, ROW_LOT_ID=2875, khoá 1\|0 | Lưu được | **ĐẠT** 200 — 38120 BBKK/0618/2026/CC-HN Dự thảo | — |
| 2d | Lô 90033 (trống), dòng thêm hàng 16 (Danh mục), ROW_LOT_ID=90033 | Lưu được | **ĐẠT** 200 — 38121 BBKK/0619/2026/CC-HN Dự thảo | — |

Ghi chú: lần chạy đầu 2e (Lô 2426, hàng 8) / 2d dùng đơn giá ≠ 0 ⇒ 400 «Đơn giá … does not match the source data» — guard Ngăn/Lô đã
cho qua, chặn ở kiểm nguồn vì payload sai (dòng thêm phải là khoá `G|0`, đơn giá 0). Hàng 8 "Gạo tẻ" là hàng CHA (4 con) nên danh
sách Tên hàng của Lô 2426 rỗng theo luật "chỉ hàng lá" của 23797 (`e2e-opt-item-lo-2426.json`) — dữ liệu mẫu DEV, chạy lại trên Lô
2875 (hàng 1 là hàng lá). Lô trống 90033 → 73 mặt hàng Danh mục (`e2e-opt-item-lo-90033.json`).

## AC-3 — BC KK lấy Ngăn/Lô theo dòng BB

| Ca | Cách kiểm | Kết quả |
|---|---|---|
| Hồi quy BB CŨ (không ROW_LOT_NAME) | grid-rows BCKK_KCL + BCKK_DXXL, DECISION_NO 18/QĐ-CC-HN, WAREHOUSE_ID 223 (BB 36756 Đã duyệt) | **ĐẠT** 200, 1 dòng mỗi loại: LOT_NAME «E2E Ngăn 03 / E2E Lô 03» = vị trí đầu form (`e2e-ac3-hoi-quy-*.json`) |
| Nhánh mới (có ROW_LOT_NAME) | Chạy câu nguồn 1198 trên DEV (MCP, chỉ đọc) cho 38120/38121, **nới** `APPROVAL_STATUS IN ('DaDuyet','DuThao')` vì BB chưa duyệt | 3 dòng, LOT_NAME = ROW_LOT_NAME từng dòng; DXXL (1200) cùng khung + lọc DIFF≠0 |

[Chưa chứng minh] Nhánh mới CHƯA phân biệt được với giá trị đầu form: 2 BB ở cấp Lô nên ROW_LOT_NAME = tên vị trí đầu form. Muốn
E2E đúng nghĩa cần BB cấp Nhà kho/Ngăn (D22) đi hết luồng tới Đã duyệt rồi lập BC KK ⇒ đưa vào task-ton-dong mục (E) chạy lại sau deploy.

## Dọn

`CLEAN` 10:42: DELETE 38120, 38121 HTTP 200; DB STATUS=0 (`e2e-dondep.json`). Đã ghi `tao-moi.tsv`. Không đụng BB của người khác.
Báo LEAD ROLLBACK `caea116b8c87` + refresh-cache lúc 10:42.
