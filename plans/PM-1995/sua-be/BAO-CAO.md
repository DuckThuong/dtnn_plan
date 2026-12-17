# T-231 — PM-1995 BE: ô SOURCE_VALUE() đang khoá, khai trong `sourceRefreshOnParentChange`, tính lại từ nguồn khi SỬA

Ngày 11/12/2026. **Chưa commit, chưa ghi DEV.** Nền: bản sửa T-235 (`BAO-CAO-T-235.md`) + phần bổ sung LEAD giao từ rà T-232
(`ra-soat-pham-vi.md`).

## Thay đổi lượt này
`config-engine-service/src/main/java/vn/gov/gdsr/speccore/configengine/service/validation/DocFieldPolicyService.java`
- `refreshesFromSource(field, refreshOnEdit, ctx)`: trước chỉ nhận `isAlways(READONLY_WHEN)` ⇒ DSDTQG `GOODS_ID` (35003) và
  `RESERVE_SERIAL_MANAGED` (35084) — `READONLY_WHEN = TRUE` — không được tính lại. Nay điều kiện là: ô khai trong
  `sourceRefreshOnParentChange` + `DEFAULT_EXPR = SOURCE_VALUE()` + **đang khoá** = `DocFieldExpressionEvaluator.isReadonly(expr, ctx)`
  (hàm này đã trả `true` cho `ALWAYS`, và đánh giá biểu thức theo ngữ cảnh đã gộp đã lưu + client gửi).
- Ô khai policy nhưng đang MỞ (`FALSE` / điều kiện sai) ⇒ không tính lại, đi nhánh cũ `dropIfReadonly` (giữ giá trị client như trước).
- Nguồn trống / nhiều dòng (`sourceDefault` rỗng, vd `GOODS_ID`) / lỗi ⇒ `refreshFromSource` bỏ key ⇒ `upsertAttrs` giữ giá trị đã lưu,
  không ném lỗi — giống hành vi cũ của ô khoá khi sửa.
- Javadoc lớp + hàm cập nhật theo điều kiện mới.

Giá trị thật trên DEV (tra `DOC_TYPE_FIELD`): 35003 / 35084 có `READONLY_WHEN = TRUE` (không nháy); 5489 BBXNKL
`PARTY_A_REP_POSITION` = `ALWAYS`.

## Test — `DocSourceRefreshOnEditPolicyTest` (9 test)
| AC | Test |
|---|---|
| AC-1 | `ac1_editRecomputesDeclaredAlwaysSourceFieldFromParent` — Chi cục trưởng → Phó → ngược lại |
| AC-2 | `ac2_undeclaredFieldKeepsStoredAndClientValueIsNotSaved`, `ac2_declaredFieldNeverSavesArbitraryClientValue`, `ac2_createStillComputesFromSourceAndIgnoresClientValue` |
| AC-3 | `ac3_blankOrAmbiguousSourceKeepsStoredValue`, `ac3_sourceErrorKeepsStoredValueAndDoesNotThrow` |
| Bổ sung (LEAD) | `readonlyTrueExpressionIsRefreshedFromSourceOnEdit` (`TRUE`, `true`); `readonlyTrueWithMultiRowSourceKeepsStoredValue` (nguồn 2 dòng ⇒ giữ đã lưu); `declaredFieldNotLockedKeepsClientValue` (`FALSE`, điều kiện sai ⇒ giữ giá trị client, không gọi nguồn) |

## Đường gọi
`DocFieldPolicyService.apply` chỉ được gọi từ `DocHeaderServiceImpl#validateDynamicFields` (`:2374`), mà hàm này chỉ chạy ở
tạo mới (`:823`, `existing = null` ⇒ `edit = false`, không đụng nhánh tính lại) và cập nhật (`:1013`). Cập nhật đã chặn trạng thái
trước đó: `requireApprovalStatusForChange(existing, DRAFT, REJECTED)` (`:969`) + `requireEditableIfRejected` (`:970`). Gửi duyệt /
duyệt không đi qua `validateDynamicFields` ⇒ chứng từ đã trình / đã duyệt không bị tính lại.

## AC-4 — kết quả chạy
- `./gradlew :config-engine-service:test` (11/12 ~16:05, XML `config-engine-service/build/test-results/test` đều sinh trong lần chạy này):
  **3206 test, 0 failure, 0 error, 68 skipped**.
- Quét tĩnh `docs/security/t-103/scan.js` trên `DocFieldPolicyService.java`: 1 phát hiện `java:S3776` ở `applyDefaults` (dòng 312,
  commit e59832b0 có sẵn, không đổi trong việc này). Không có phát hiện mới. Tệp test không quét được bằng công cụ này (dựa git blame,
  tệp chưa có trong HEAD).

## Lưu ý
- Lượt chạy test đầu bị lỗi biên dịch giả do một build Gradle khác chạy song song trên cùng thư mục `build/` (`compileTestJava`);
  một lượt nữa bị dừng daemon giữa chừng. Kết quả trên là lượt chạy trọn vẹn sau đó.
- Luật ACTION_POLICY BBXNKL: script `update-nhap-hang-261211-bbxnkl-chuc-vu-ben-a.sql` (+ ROLLBACK) — chưa chạy DEV. Luật cho DSDTQG
  (khai `GOODS_ID` / `RESERVE_SERIAL_MANAGED`) thuộc phạm vi rà T-232, việc này không thêm script.
- Tính lại mỗi lần sửa (không so ô cha cũ/mới) — như T-235.
