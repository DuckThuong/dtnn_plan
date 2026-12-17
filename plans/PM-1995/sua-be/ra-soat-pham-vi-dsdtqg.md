# PM-1995 — Rà phạm vi DSDTQG: ô `sourceRefreshOnParentChange` có dính lỗi "Sửa không lưu giá trị tính lại" không

Chỉ đọc: không ghi DEV, không sửa mã. Nguồn: DEV, `DOC_FIELD_RULE_ID=13348` (ACTION_POLICY, `DOC_TYPE_FIELD_ID=5719` DOC_NO, DSDTQG `DOC_TYPE_ID=314`, `APPLY_WHEN DIRECTION='EXPORT'`).

Luật khai `sourceRefreshOnParentChange=[GOODS_ID, GOODS_NAME, UOM, RESERVE_SERIAL_MANAGED, SERIAL_TYPE, LOCATION_PATH]`.

## Cơ sở code (`DocFieldPolicyService`, working tree)
- `dropIfReadonly`: `READONLY_WHEN` rỗng → thoát sớm, giữ giá trị client. `ALWAYS` + `SOURCE_VALUE()` → bỏ giá trị client. Điều kiện khác (vd `TRUE`) đang khoá → khi sửa bỏ giá trị client (không tính lại).
- `refreshesFromSource` (bản sửa): chỉ áp khi key nằm trong danh sách, `READONLY_WHEN` là `ALWAYS` (`isAlways`) và `DEFAULT_EXPR` là `SOURCE_VALUE()`.
- `sourceDefault`: chỉ nhận khi nguồn trả đúng 1 dòng.

## Bảng kết luận

| DOC_TYPE | FIELD_KEY | READONLY_WHEN | DEFAULT_EXPR | DEPENDS_ON | Kết luận |
|---|---|---|---|---|---|
| DSDTQG | GOODS_ID | TRUE | SOURCE_VALUE() | LOT_ID,GOODS_CATEGORY_CODE | CÓ dính; bản sửa KHÔNG phủ (`TRUE` ≠ `ALWAYS`). Nguồn nhiều dòng nên `sourceDefault` luôn rỗng. Ô bị khoá khi sửa. |
| DSDTQG | GOODS_NAME | ALWAYS | SOURCE_VALUE() | GOODS_ID | CÓ dính (code); bản sửa phủ |
| DSDTQG | UOM | ALWAYS | SOURCE_VALUE() | GOODS_ID | CÓ dính (code); bản sửa phủ |
| DSDTQG | RESERVE_SERIAL_MANAGED | TRUE | SOURCE_VALUE() | LOT_ID,GOODS_ID | CÓ dính; bản sửa KHÔNG phủ |
| DSDTQG | SERIAL_TYPE | ALWAYS | SOURCE_VALUE() | LOT_ID,GOODS_ID | CÓ dính (code); bản sửa phủ |
| DSDTQG | LOCATION_PATH | (rỗng) | SOURCE_VALUE() | LOT_ID | KHÔNG dính: giá trị client được lưu. Không tính lại phía BE nếu client không gửi. |

Ghi chú: `LOT_ID` (ô cha, TREESELECT) có `READONLY_WHEN` rỗng nên sửa được.

## Bằng chứng (SELECT chỉ đọc)

### 1. GOODS_NAME, UOM lệch danh mục hàng theo GOODS_ID đã lưu — KHÔNG tìm thấy bản ghi lệch
```sql
WITH d AS (SELECT h.DOC_HEADER_ID, h.DOC_NO, h.STATUS,
  MAX(CASE WHEN a.FIELD_KEY='GOODS_ID' THEN a.VALUE END) GID,
  MAX(CASE WHEN a.FIELD_KEY='GOODS_NAME' THEN a.VALUE END) GN,
  MAX(CASE WHEN a.FIELD_KEY='UOM' THEN a.VALUE END) UOM
  FROM DOC_HEADER h JOIN DOC_ATTR a ON a.DOC_HEADER_ID=h.DOC_HEADER_ID
  WHERE h.DOC_TYPE_CODE='DSDTQG' GROUP BY h.DOC_HEADER_ID,h.DOC_NO,h.STATUS)
SELECT d.* FROM d LEFT JOIN GOODS g ON g.GOODS_ID=TO_NUMBER(d.GID DEFAULT NULL ON CONVERSION ERROR)
WHERE (d.STATUS=1 AND (d.GN IS NULL OR d.GN<>g.GOODS_NAME)) OR TO_CHAR(g.UOM)<>d.UOM OR d.UOM IS NULL;
```
Kết quả: 0 dòng (36 chứng từ DSDTQG). Các bản `STATUS=0` bỏ khỏi so sánh GOODS_NAME.

### 2. RESERVE_SERIAL_MANAGED, LOCATION_PATH lệch nguồn tính lại theo LOT_ID/GOODS_ID đã lưu — CÓ lệch, nhưng KHÔNG do lỗi lưu khi sửa
Chạy lại nguồn của ô (LOCATION_PATH: LISTAGG cây WAREHOUSE cấp SITE..LOT từ LOT_ID; RSM: `GOODS.MANAGE_SERIAL=1` hoặc tồn kho có SERIAL_NO) rồi so với DOC_ATTR, `STATUS=1`.
- RSM lệch (null, nguồn '1'): DOC_HEADER_ID 24742, 24743, 24746.
- LOCATION_PATH lệch (thiếu cấp "Kho Phúc Lý"): 29266, 29269, 29271, 29272, 29274, 29275, 29277, 29278, 29280, 29282, 29283, 29284.
- Cả 15 chứng từ đều `UPDATED_AT IS NULL` (chưa từng sửa) ⇒ là dữ liệu seed cũ / cây kho đổi sau, không phải lỗi lưu.
- Ba chứng từ đã sửa còn hiệu lực (28218, 28219, 28969): không lệch.

### 3. GOODS_ID, SERIAL_TYPE — không tìm thấy bản ghi lệch xác định được
Nguồn GOODS_ID trả nhiều dòng, SERIAL_TYPE phụ thuộc tồn kho nên không có phép so khớp 1-1 đáng tin. Không chứng từ DSDTQG nào đã sửa mà đổi `LOT_ID`, nên dữ liệu hiện có chưa kiểm chứng được lỗi. [Inference] lỗi chỉ lộ khi sửa `LOT_ID` rồi lưu.

## Đề xuất (không tự làm)
- `GOODS_ID`, `RESERVE_SERIAL_MANAGED` (`TRUE`) không được bản sửa phủ. BA/SA cần chốt: cho đổi `LOT_ID` khi sửa không? Nếu có, đổi `READONLY_WHEN` thành `ALWAYS` hoặc mở rộng `refreshesFromSource`; riêng GOODS_ID nguồn nhiều dòng nên không tự tính lại được.
- Chưa kiểm bản sửa đã deploy lên DEV chưa.
