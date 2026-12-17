# T-284 (V83-R03) — Kịch bản E2E local, chạy NGAY sau khi LEAD áp script + refresh-cache

Script: `data-261215-bbkk-ngan-lo-theo-dong.sql` (a3e836bb9) + bước 6 (ccdce293f). ROLLBACK: `...-ROLLBACK.sql`.
Lưu ý: script chạy TẠM trên DEV → gom đủ AC-1/2/3 trong 1 lượt, xong báo LEAD rollback.

## 0. Tiền kiểm (ngay sau khi LEAD báo đã chạy)
- SELECT cuối của script: CAU_NGUON_MOI 1/1 · COT_ROW_LOT 2/2 · BOOK_QTY_MOI 1/1 · BCKK_MOI 2/2 · ITEM_KEY_MOI 1/1.
- BE local chạy nhánh `thuongtd6/feat/update-qlnh` (có 09335686a — DocStocktakeRowLotGuard). PUT `/category/api/doc-type/refresh-cache` → F5.

## Dữ liệu mẫu (DEV, tra 15/12)
Nhà kho **998 "Nhà kho test Kho Phúc Lý"** (BUILDING):
| Nút | Cấp | Tồn (GOODS_ID:SL) |
|---|---|---|
| 1000 Lô test Kho Phúc Lý | LOT | 26:5 |
| 2426 Lôi 02 phúc lý | LOT | 8:1400 |
| 2875 Lô 03 phúc lý | LOT | 1:468 |
| 91854…91858 Lô test Gạo/Thóc/Muối/Phao/Xuồng | LOT | 16:10000 · 9:10000 · 10:10000 · 25:100 · 1167:20 |
| 90033/90035/90037/90039 QA9-QLVAX Lô 01..04 | LOT | **trống** |
Phụ: Ngăn **9119000002** "Ngăn QL1119-LTB N1" — 7 lô cùng mặt hàng 8 (5000/lô), lô L7 có 2 hàng (8:3000, 16:2000) → kiểm "cùng hàng × đơn giá, khác lô ⇒ khác dòng".
Nút ngoài cây (ca chặn): **9119000011** (Lô QL1119-LTB L1, thuộc nhà kho khác 998).

## AC-1 — Nạp lưới theo hàng × đơn giá × ngăn/lô
1. Tạo BBKK, chọn Nhà kho 998, Ngày kiểm kê = hôm nay → nạp lưới.
   - Kỳ vọng: ≥ 8 dòng nạp (1000, 2426, 2875, 91854..91858), mỗi dòng có Ngăn/Lô đúng lô, chỉ đọc; SL sổ sách = tồn của đúng lô.
2. Tạo BBKK cấp Ngăn 9119000002 → 8 dòng (L1..L6 mặt hàng 8; L7 hai dòng hàng 8 và 16), không gộp 7×5000 thành 1 dòng.
3. Lưu cả hai BB, SELECT bằng chứng:
```sql
SELECT d.DOC_NO, r.ROW_NO,
       MAX(CASE WHEN a.FIELD_KEY='STOCKTAKE_ITEM_KEY' THEN a.VALUE END) ITEM_KEY,
       MAX(CASE WHEN a.FIELD_KEY='ROW_LOT_ID'   THEN a.VALUE END) ROW_LOT_ID,
       MAX(CASE WHEN a.FIELD_KEY='ROW_LOT_NAME' THEN a.VALUE END) ROW_LOT_NAME,
       MAX(CASE WHEN a.FIELD_KEY='BOOK_QTY'     THEN a.VALUE END) BOOK_QTY
  FROM DOC d JOIN DOC_GRID_ATTR a ON a.DOC_ID = d.DOC_ID AND a.GRID_KEY='STOCKTAKE_RESULT'
 WHERE d.DOC_NO IN (:so_bb_1, :so_bb_2)
 GROUP BY d.DOC_NO, a.ROW_NO ORDER BY 1, 2;
```
(Tên bảng/cột lưu lưới kiểm lại theo hợp đồng Brain `ma-nguon/hop-dong/t-284-bbkk-ngan-lo-theo-dong.md` trước khi chạy.)

## AC-2 — Chặn khi Lưu (E2E; unit đã có ở DocStocktakeRowLotGuardTest)
Trên BB nhà kho 998, thêm dòng hàng thừa:
| Ca | Thao tác | Kỳ vọng |
|---|---|---|
| 2a | Hàng thừa, KHÔNG chọn Ngăn/Lô | Lưu bị chặn, thông báo bắt buộc Ngăn/Lô |
| 2b | Gọi API lưu với ROW_LOT_ID=9119000011 (ngoài cây 998; FE không cho chọn nên dùng request sửa tay) | BE chặn: ngăn/lô ngoài vị trí đã chọn |
| 2c | Ngăn/Lô = 2426 (có hàng 8), Tên hàng ≠ 8 | Chặn theo luật lô có hàng |
| 2d | Ngăn/Lô = 90033 (trống), Tên hàng bất kỳ trong Danh mục | Lưu được |
| 2e | Ngăn/Lô = 2426, Tên hàng = 8 | Lưu được |
Ghi: mã lỗi/thông báo + ảnh + request/response (che token).

## AC-3 — BC KK lấy Ngăn/Lô theo dòng BB
1. Từ BB ở AC-1 (có chênh lệch: sửa SL thực tế 2 dòng khác lô, vd 2426 và 91854) → hoàn tất BB theo luồng.
2. Tạo BC KK đề xuất xử lý (BCKK_DXXL, grid 1200) và BC KK không chênh lệch (BCKK_KCL, grid 1198) từ BB đó.
   - Kỳ vọng: cột Ngăn/Lô mỗi dòng = ROW_LOT_NAME của dòng BB nguồn (không còn là tên vị trí đầu form).
3. Hồi quy: BC KK từ một BB CŨ (trước script, không có ROW_LOT_NAME) → vẫn ra LOT_NAME vị trí đầu form.

## AC-4 — đã kiểm trước (15/12 ~10:30, không cần DB)
- `gradlew :config-engine-service:test --no-daemon`: BUILD SUCCESSFUL; tổng hợp XML: tests=3295 failures=0 errors=0 skipped=69.
  DocStocktakeRowLotGuardTest 7/7 đạt. (Lần chạy có daemon bị chết giữa chừng — chạy lại `--no-daemon` thì xanh.)
  Lưu ý: working tree lúc chạy có thay đổi chưa commit ở ImportSerial*/messages* (không thuộc T-284).
- Guard nối ở `DocHeaderGuards.java:356`; 3 message key có ở cả `messages.properties` và `messages_vi.properties`.
- Sonar tĩnh `DocStocktakeRowLotGuard`: hằng `static final`, không có import thừa, không nuốt exception (NumberFormatException → null có chủ đích), truy vấn kiểm toàn vẹn bọc `runUnscoped` (§16b).
- Commit: a3e836bb9, 09335686a, ccdce293f (chưa push).

## Chạy khô script trên DEV (15/12, chỉ đọc, chưa ghi gì)
- Tình trạng DEV: CHƯA áp (1196 không có ROW_LOT_ID; 0 cột ROW_LOT_ID/ROW_LOT_NAME; 1198/1200 chưa có ROW_LOT_NAME).
- Mọi mẫu cũ mà script tìm đều có trên DEV (INSTR > 0): lưới 1196 đủ 7 mẫu (vị trí 644/710/762/1212/1649/1723/1875);
  lưới 1198 và 1200 đủ 2 mẫu (130/1316); BOOK_QTY 12483 có mẫu cây vị trí (368); STOCKTAKE_ITEM_KEY 23797 đủ 2 mẫu (466/1962)
  ⇒ script sẽ không dừng vì ORA-20001 "Không thấy mẫu cũ".
- Chạy lại unit: DocStocktakeRowLotGuardTest 7/7, DocStocktakeRulesConfigTest 6/6 đạt.

## Sau E2E
- Báo LEAD ROLLBACK + refresh-cache; ghi vào task-ton-dong mục (E) chạy lại sau deploy.
- Bằng chứng (ảnh, SELECT) lưu cạnh tệp này, không chứa mật khẩu/token.
