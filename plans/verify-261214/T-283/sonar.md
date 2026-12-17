# T-283 (V83-R03a) — Sonar tĩnh + test module, 14/12/2026

## Phạm vi
`scope.txt` = 5 tệp Java của commit ea6cdb5e7 (DocAttrRepository, DocStocktakeHold, DocStocktakeUniqueGuard,
DocHeaderNumberToTextNoCastIT, DocStocktakeUniqueGuardTest). Công cụ: `docs/security/t-103/scan.js` (NOBLAME=1) + `stmt.js`.

## Kết quả
| Phát hiện | Tệp:dòng | Kết luận |
|---|---|---|
| java:S1192 "IMPORT" ×12, "Nhà kho 1" ×4 | DocStocktakeUniqueGuardTest | MỚI → đã sửa (hằng IMPORT, WH_NAME), commit d86d440d9; quét lại hết |
| SQL-SINK (S2077) | DocStocktakeUniqueGuard:85, :93 | Không phải issue: `OVERLAP_SQL` / `NAME_SQL` là hằng `static final`, giá trị qua tham số bind `:wh` / `:id` |
| SQL-SINK | DocStocktakeUniqueGuardTest:52,54,93,118 | Mock `jdbc.queryForList(...)` trong test, không thực thi SQL |
| java:S1192 ×10, SQL-SINK ×4 | DocHeaderNumberToTextNoCastIT | Có sẵn trước commit: đếm literal trước/sau commit bằng nhau (WAREHOUSE_ID 7=7, BKPN-1 6=6, IMPORT 6=6, …); SQL-SINK ở helper dòng 216–233 không đổi |
| S3776 | — | Không hàm nào cc > 10 |
| S3358 / S1602 (stmt.js) | — | 0 |

Kiểm tay: S112 (không ném RuntimeException chung — dùng `ValidationException`), S1168 (trả `List.of()`/`Set` rỗng, không null),
không `System.out`, không `@Transactional` mới (S8989), không dùng giờ (S8688).
Quality Gate: CHƯA KIỂM ĐƯỢC (không có quyền server Sonar).

## Test module `:config-engine-service:test` (số từ XML build/test-results/test, 17:35 14/12)
430 tệp · 3264 test · 0 failures · 0 errors · 69 skipped.
DocStocktakeUniqueGuardTest 6/6 đạt; DocHeaderNumberToTextNoCastIT 5/5 đạt.
Lưu ý: cây làm việc lúc chạy có thay đổi chưa commit của T-293 (DocImportQuotaService, DocBasisQuantityValidator).

## Test module chạy lại 15/12/2026 09:31–09:36 (HEAD 3390d66c1, sau merge main + D1)
`gradlew :config-engine-service:test --continue` (log `test-module-r2.log`), số từ XML `build/test-results/test` (ghi 09:36:29–30):
431 tệp · 3288 test · 0 failures · 0 errors · 69 skipped. DocStocktakeUniqueGuardTest 6/6, DocHeaderNumberToTextNoCastIT 5/5.
Cây làm việc lúc chạy có thay đổi chưa commit của việc khác (serial PNK) — không thuộc T-283.
Commit thêm `0ba1a6059` chỉ 4 tệp SQL (không Java) ⇒ không thêm phạm vi Sonar.