# PM-1995 — Rà soát phạm vi lỗi «Sửa không lưu giá trị tính lại» (T-234)

Chỉ đọc DEV (Oracle `dtnn_business`), không ghi DB, không sửa mã. Ngày 11/12/2026.

## 1. Bảng ô khai `sourceRefreshOnParentChange` (DEV)

| DOC_TYPE | FIELD_KEY | READONLY_WHEN | DEFAULT_EXPR | DEPENDS_ON | Kết luận |
|---|---|---|---|---|---|
| BBXNKL (306; rule 14110, field 5489) | PARTY_A_REP_POSITION | ALWAYS | SOURCE_VALUE() | PARTY_A_REP_NAME,WAREHOUSE_ID | **DÍNH** (đối chứng, lệch đã xác nhận) |
| PHH (555; rule 12990, field 29716) | BRANCH_UNIT_ID | ALWAYS | SOURCE_VALUE() | DECISION_NO | **DÍNH** (theo mã) |
| BBKTSL (567; rule 13256, field 34195) | LEGAL_BASIS_PRINT | null | SOURCE_VALUE() | `LEGAL_BASIS?` | **KHÔNG** (không khoá ⇒ giá trị client được lưu) |
| DSDTQG (314; rule 13348) | GOODS_NAME (35127) | ALWAYS | SOURCE_VALUE() | GOODS_ID | **DÍNH** |
| DSDTQG | UOM (35005) | ALWAYS | SOURCE_VALUE() | GOODS_ID | **DÍNH** |
| DSDTQG | SERIAL_TYPE (35006) | ALWAYS | SOURCE_VALUE() | LOT_ID,GOODS_ID | **DÍNH** |
| DSDTQG | GOODS_ID (35003) | TRUE | SOURCE_VALUE() | LOT_ID,GOODS_CATEGORY_CODE | **DÍNH** [Inference: giả định `isReadonly("TRUE")` = true, chưa đọc hàm] |
| DSDTQG | RESERVE_SERIAL_MANAGED (35084) | TRUE | SOURCE_VALUE() | LOT_ID,GOODS_ID | **DÍNH** [Inference, như trên] |
| DSDTQG | LOCATION_PATH (35007) | null | SOURCE_VALUE() | LOT_ID | **KHÔNG** |

Cơ sở: `DocFieldPolicyService.dropIfReadonly` (`config-engine-service/.../service/validation/DocFieldPolicyService.java:211-231`):
- READONLY_WHEN = ALWAYS + SOURCE_VALUE(): `attrs.remove` (:217-221) — bỏ giá trị client gửi; khi sửa giữ giá trị đã lưu, không tính lại từ nguồn.
- READONLY_WHEN khác ALWAYS và `isReadonly` true: khi sửa (`edit=true`) cũng bỏ giá trị client (:224-229; `keepsSourceValue` chỉ áp khi tạo mới).
- READONLY_WHEN null/rỗng: return sớm (:214), giá trị client được lưu.

Luật FE `sourceRefreshOnParentChange` chỉ làm FE tính lại khi ô cha đổi; BE vẫn bỏ giá trị gửi lên ⇒ giá trị tính lại không được lưu với các ô DÍNH.

## 2. SELECT bằng chứng

### 2.1 BBXNKL — xác nhận 37750 / 37760
```sql
SELECT h.DOC_HEADER_ID, h.DOC_TYPE_CODE, h.STATUS, h.APPROVAL_STATUS, h.UPDATED_AT,
       n.VALUE REP_NAME, p.VALUE POS, pp.SIGN_ROLE
FROM DOC_HEADER h
LEFT JOIN DOC_ATTR n ON n.DOC_HEADER_ID=h.DOC_HEADER_ID AND n.FIELD_KEY='PARTY_A_REP_NAME'
LEFT JOIN DOC_ATTR p ON p.DOC_HEADER_ID=h.DOC_HEADER_ID AND p.FIELD_KEY='PARTY_A_REP_POSITION'
LEFT JOIN SYNC_USER u ON u.STATUS=1 AND NVL(u.FULL_NAME,u.USERNAME)=n.VALUE
LEFT JOIN SYNC_POSITION pp ON pp.POSITION_ID=u.POSITION_ID
WHERE h.DOC_HEADER_ID IN (37750,37760);
```
Kết quả: **37750** (STATUS 0, DuThao, UPDATED_AT 11/12 15:13) và **37760** (STATUS 0, DaHuy, 11/12 15:26): REP_NAME 'T123 Duyệt', SIGN_ROLE = DEPUTY_BRANCH_LEADER nhưng PARTY_A_REP_POSITION = 'Chi cục trưởng' ⇒ **lệch xác nhận**. Ghi chú: STATUS=0 nên truy vấn lọc `STATUS=1` không thấy hai bản này.
Ngoài ra: **37538** (BBXNKL/0789/2026/CC-HN, DaHuy, STATUS 1) lệch tương tự. Trong 40 phiếu STATUS=1 mới nhất của BBXNKL, các phiếu còn lại khớp hoặc không có SYNC_USER để đối chiếu.

### 2.2 PHH — BRANCH_UNIT_ID
Đối chiếu từng phiếu PHH (STATUS=1) với nguồn SOURCE_REF 29716 theo DECISION_NO (cùng CTE `branches/decisions/refs/units` như SOURCE_REF; `NOT EXISTS (units WHERE DECISION_NO = p.DECISION_NO AND BRANCH_ID = p.BRANCH)`).
- 366 phiếu có ô BRANCH_UNIT_ID; **0 phiếu có giá trị KHÁC nguồn**.
- **18 phiếu BRANCH_UNIT_ID trống** dù nguồn trả giá trị cho DECISION_NO tương ứng: 31994, 31944, 31776, 31775, 31770, 31742, 31725, 31721, 31587, 31515, 31490, 31482, 31477, 31464, 29798, 29784, 29631, 26212.
- [Inference] Chưa phân biệt được lệch do lỗi này hay phiếu tạo trước khi ô có nguồn/DEPENDS_ON. Cần E2E sửa Số QĐ trên bản nháp để xác nhận.

### 2.3 DSDTQG
```sql
SELECT h.DOC_HEADER_ID, h.DOC_NO, h.APPROVAL_STATUS, gid.VALUE GOODS_ID, gn.VALUE GOODS_NAME,
       g.GOODS_NAME SRC_NAME, u.VALUE UOM, g.UOM SRC_UOM
FROM DOC_HEADER h
JOIN DOC_ATTR gid ON gid.DOC_HEADER_ID=h.DOC_HEADER_ID AND gid.FIELD_KEY='GOODS_ID'
LEFT JOIN DOC_ATTR gn ON gn.DOC_HEADER_ID=h.DOC_HEADER_ID AND gn.FIELD_KEY='GOODS_NAME'
LEFT JOIN DOC_ATTR u ON u.DOC_HEADER_ID=h.DOC_HEADER_ID AND u.FIELD_KEY='UOM'
LEFT JOIN GOODS g ON TO_CHAR(g.GOODS_ID)=gid.VALUE
WHERE h.DOC_TYPE_CODE='DSDTQG' AND (gn.VALUE IS NULL OR gn.VALUE<>g.GOODS_NAME OR u.VALUE IS NULL OR u.VALUE<>g.UOM);
```
GOODS_NAME (header) trống ở 4 phiếu DuThao: 29267, 24744, 29000, 29270. UOM khớp nguồn. SERIAL_TYPE, GOODS_ID, RESERVE_SERIAL_MANAGED **chưa đối chiếu** (nguồn phức tạp).

### 2.4 BBKTSL — LEGAL_BASIS_PRINT
Không tìm thấy bản ghi lệch **do cơ chế này**: ô không khoá nên không bị `dropIfReadonly` bỏ. Chưa chạy SELECT đối chiếu giá trị (kết luận từ mã).

## 3. Lưu ý
- Luật BBXNKL (rule 14110, neo ô DOC_NO 5482) đã có trên DEV; lỗi lưu còn lại nằm ở BE (`DocFieldPolicyService`), không ở khai báo FE.
- Chưa chạy E2E; kết luận PHH/DSDTQG dựa trên đọc mã + dữ liệu.
