# PM-1995 — Rà phạm vi lỗi «Sửa không lưu giá trị tính lại» (T-232)

Chỉ đọc DEV (Oracle `dtnn_business`), không ghi DB, không sửa mã. Ngày 11/12/2026.
Gộp kết quả T-233 (DSDTQG, LINHDT102) + T-234 (BBXNKL/PHH/BBKTSL, THUONGTD7: `ra-soat-pham-vi-bbktsl-phh.md`) và phần tự kiểm lại của SL-DEV-GROUP-2.

## 1. Danh sách luật (SELECT nguồn)

```sql
SELECT r.DOC_FIELD_RULE_ID, r.STATUS, r.DOC_TYPE_FIELD_ID, f.DOC_TYPE_ID, f.FIELD_KEY, r.RULE_PARAM
FROM DOC_FIELD_RULE r JOIN DOC_TYPE_FIELD f ON f.DOC_TYPE_FIELD_ID = r.DOC_TYPE_FIELD_ID
WHERE r.RULE_KIND = 'ACTION_POLICY' AND r.RULE_PARAM LIKE '%sourceRefreshOnParentChange%';
```
Kết quả: 4 luật, cả 4 `STATUS=1`, neo ở ô `DOC_NO`:

| Rule | DOC_TYPE_ID | Ô trong `sourceRefreshOnParentChange` |
|---|---|---|
| 14110 | 306 BBXNKL | PARTY_A_REP_POSITION |
| 13348 | 314 DSDTQG | GOODS_ID, GOODS_NAME, UOM, RESERVE_SERIAL_MANAGED, SERIAL_TYPE, LOCATION_PATH |
| 12990 | 555 PHH | BRANCH_UNIT_ID |
| 13256 | 567 BBKTSL | LEGAL_BASIS_PRINT |

## 2. AC-1 — Bảng 9 ô

| DOC_TYPE | FIELD_KEY (DOC_TYPE_FIELD_ID) | READONLY_WHEN | DEFAULT_EXPR | DEPENDS_ON | Dính lỗi lưu? | Bản sửa hiện tại (`refreshesFromSource`) phủ? |
|---|---|---|---|---|---|---|
| BBXNKL | PARTY_A_REP_POSITION (5489) | ALWAYS | SOURCE_VALUE() | PARTY_A_REP_NAME,WAREHOUSE_ID | **CÓ** (đối chứng) | Có |
| PHH | BRANCH_UNIT_ID (29716) | ALWAYS | SOURCE_VALUE() | DECISION_NO | **CÓ** (theo mã) | Có |
| DSDTQG | GOODS_NAME (35127) | ALWAYS | SOURCE_VALUE() | GOODS_ID | **CÓ** (theo mã) | Có |
| DSDTQG | UOM (35005) | ALWAYS | SOURCE_VALUE() | GOODS_ID | **CÓ** (theo mã) | Có |
| DSDTQG | SERIAL_TYPE (35006) | ALWAYS | SOURCE_VALUE() | LOT_ID,GOODS_ID | **CÓ** (theo mã) | Có |
| DSDTQG | GOODS_ID (35003) | TRUE | SOURCE_VALUE() | LOT_ID,GOODS_CATEGORY_CODE | **CÓ** (theo mã) | **KHÔNG** — `isAlways("TRUE")` = false |
| DSDTQG | RESERVE_SERIAL_MANAGED (35084) | TRUE | SOURCE_VALUE() | LOT_ID,GOODS_ID | **CÓ** (theo mã) | **KHÔNG** — như trên |
| DSDTQG | LOCATION_PATH (35007) | null | SOURCE_VALUE() | LOT_ID | KHÔNG | — |
| BBKTSL | LEGAL_BASIS_PRINT (34195) | null | SOURCE_VALUE() | `LEGAL_BASIS?` | KHÔNG | — |

Cơ sở mã (working tree nhánh `thuongtd6/feat/update-qlnh`, `config-engine-service/.../validation/`):
- `DocFieldPolicyService.java:259-279` `dropIfReadonly`:
  - READONLY_WHEN rỗng ⇒ return sớm (:262), giá trị client được lưu ⇒ LOCATION_PATH, LEGAL_BASIS_PRINT không dính.
  - `ALWAYS` + `SOURCE_VALUE()` ⇒ `attrs.remove` (:265-270) ⇒ khi sửa giữ giá trị đã lưu (dòng :217-221 trong bản gốc nêu ở brief).
  - Biểu thức khác ALWAYS mà `isReadonly` = true (`TRUE`) ⇒ khi `edit=true` bỏ giá trị client (:272-278; `keepsSourceValue` chỉ áp khi tạo mới).
- `DocFieldPolicyService.java:166-171` `refreshesFromSource` đòi `isAlways(READONLY_WHEN)` ⇒ GOODS_ID, RESERVE_SERIAL_MANAGED (`TRUE`) **không** được tính lại.
- `DocFieldExpressionEvaluator.java:203-205` `isAlways` chỉ so chuỗi `ALWAYS`.
- [Theo T-233, chưa tự kiểm] Nguồn GOODS_ID trả nhiều dòng nên `sourceDefault` rỗng ⇒ dù nới điều kiện sang `TRUE` cũng không tính lại được GOODS_ID.

## 3. AC-2 — SELECT bằng chứng theo loại dính

### 3.1 BBXNKL PARTY_A_REP_POSITION — CÓ bản ghi lệch
```sql
SELECT h.DOC_HEADER_ID, h.STATUS, h.APPROVAL_STATUS, n.VALUE REP_NAME, p.VALUE POS, pp.SIGN_ROLE
FROM DOC_HEADER h
LEFT JOIN DOC_ATTR n ON n.DOC_HEADER_ID=h.DOC_HEADER_ID AND n.FIELD_KEY='PARTY_A_REP_NAME'
LEFT JOIN DOC_ATTR p ON p.DOC_HEADER_ID=h.DOC_HEADER_ID AND p.FIELD_KEY='PARTY_A_REP_POSITION'
LEFT JOIN SYNC_USER u ON u.STATUS=1 AND NVL(u.FULL_NAME,u.USERNAME)=n.VALUE
LEFT JOIN SYNC_POSITION pp ON pp.POSITION_ID=u.POSITION_ID
WHERE h.DOC_HEADER_ID IN (37750,37760,37538);
```
**37750, 37760** (STATUS 0) và **37538** (STATUS 1, DaHuy): REP_NAME 'T123 Duyệt' (DEPUTY_BRANCH_LEADER) nhưng POSITION 'Chi cục trưởng'. (Nguồn: T-234.)

### 3.2 PHH BRANCH_UNIT_ID — không tìm thấy bản ghi lệch giá trị
Đối chiếu 366 phiếu PHH STATUS=1 với SOURCE_REF ô 29716 theo DECISION_NO (SQL đầy đủ: `ra-soat-pham-vi-bbktsl-phh.md` §2.2): **0 phiếu có giá trị khác nguồn**. Có 18 phiếu BRANCH_UNIT_ID trống dù nguồn có giá trị (31994, 31944, 31776, 31775, 31770, 31742, 31725, 31721, 31587, 31515, 31490, 31482, 31477, 31464, 29798, 29784, 29631, 26212) — [Inference] chưa xác định do lỗi này hay do phiếu tạo trước khi ô có nguồn; cần E2E sửa Số QĐ trên bản nháp.

### 3.3 DSDTQG GOODS_NAME / UOM / SERIAL_TYPE — không tìm thấy bản ghi lệch
```sql
SELECT h.DOC_HEADER_ID, h.APPROVAL_STATUS, h.UPDATED_AT, gid.VALUE GOODS_ID, gn.VALUE GOODS_NAME, g.GOODS_NAME SRC, u.VALUE UOM, g.UOM SRC_UOM
FROM DOC_HEADER h
JOIN DOC_ATTR gid ON gid.DOC_HEADER_ID=h.DOC_HEADER_ID AND gid.FIELD_KEY='GOODS_ID'
LEFT JOIN DOC_ATTR gn ON gn.DOC_HEADER_ID=h.DOC_HEADER_ID AND gn.FIELD_KEY='GOODS_NAME'
LEFT JOIN DOC_ATTR u  ON u.DOC_HEADER_ID=h.DOC_HEADER_ID AND u.FIELD_KEY='UOM'
LEFT JOIN GOODS g ON TO_CHAR(g.GOODS_ID)=gid.VALUE
WHERE h.DOC_TYPE_CODE='DSDTQG' AND (gn.VALUE IS NULL OR gn.VALUE<>g.GOODS_NAME OR u.VALUE IS NULL OR u.VALUE<>g.UOM);
```
UOM khớp nguồn. GOODS_NAME trống ở 29267, 24744, 29000, 29270 (STATUS 0, DuThao) — nhưng UPDATED_AT cuối của cả 4 (21–25/11, muộn nhất 25/11 10:03) **trước** khi ô 35127 được tạo (`DOC_TYPE_FIELD.CREATED_AT` 25/11 20:56) ⇒ không do lỗi này. SERIAL_TYPE: nguồn có DEFAULT_CHOICE, không đối chiếu được ⇒ không tìm thấy bản ghi lệch.

### 3.4 DSDTQG GOODS_ID / RESERVE_SERIAL_MANAGED — không tìm thấy bản ghi lệch
Chưa đối chiếu được giá trị (GOODS_ID là ô cha, nguồn nhiều dòng; RSM nguồn theo LOT_ID+GOODS_ID). Kết luận dính chỉ dựa trên mã (§2).

### 3.5 LOCATION_PATH, LEGAL_BASIS_PRINT — không dính, không cần bằng chứng lệch
Rủi ro khác (không thuộc lỗi này): BE không tự tính lại; client không gửi lại sau khi đổi ô cha thì giữ giá trị cũ.

## 4. Kết luận / việc tiếp theo đề xuất
1. Bản sửa hiện tại (`refreshesFromSource`) phủ 5/7 ô dính: PARTY_A_REP_POSITION, BRANCH_UNIT_ID, GOODS_NAME, UOM, SERIAL_TYPE.
2. Chưa phủ: DSDTQG GOODS_ID, RESERVE_SERIAL_MANAGED (READONLY_WHEN=`TRUE`). Cần chốt: đổi cấu hình sang `ALWAYS` hay nới `refreshesFromSource` nhận biểu thức `isReadonly` = true; riêng GOODS_ID nguồn nhiều dòng nên tính lại từ nguồn không khả thi — cần thiết kế quyết định (GOODS_ID là cha nhưng bị khoá cả khi sửa).
3. PHH: 18 phiếu trống BRANCH_UNIT_ID cần E2E để xác định nguyên nhân.
