# T-282 (V83-R02) — Sonar tĩnh, 14/12/2026

## Phạm vi
`scope.txt` = 2 tệp của commit f15c91008 (DocBasisQuantityValidator, DocBasisQuantityValidatorTest).
Công cụ: `docs/security/t-103/scan.js` (NOBLAME=1) + `stmt.js`. Đường chuẩn để so: quét bản `f15c91008~1` của chính 2 tệp
(xuất ra thư mục tạm), kết quả `sonar-out-truoc.json`; bản sau sửa: `sonar-out.json`.

## Kết quả
| Phát hiện | Tệp:dòng | Kết luận |
|---|---|---|
| java:S107 `check` 8 tham số > 7 | DocBasisQuantityValidator:121 (f15c91008) | MỚI do f15c91008 thêm `totalOnly` → đã sửa ở 2668a75d0: gom `number`/`messageKey`/`totalOnly` vào record `Ceiling`; `check` còn 6, `checkGroup` còn 5 tham số. Quét lại: hết |
| java:S1192 `"1.000"` ×4 | DocBasisQuantityValidatorTest | MỚI (trước 2 lần, sau 4) → đã sửa: hằng `LIMIT`; gom luôn `"1.001"` (có sẵn từ trước, 5 → 7) thành `OVER_LIMIT`. Quét lại: hết |
| java:S1192 `"QD-BASE"`, `"DECISION_NO"`, `"TRANSFER_DIRECTION"`, `"vượt số lượng 0"` | DocBasisQuantityValidatorTest | Có sẵn trước commit (đã bị bắt ở bản `~1`: 10/3/10/3 lần) — commit chỉ tăng số lần lặp, không sinh issue mới |
| java:S1192 `"GOODS_ID"`, `"WAREHOUSE_ID"`, `"EXPORT"`, `"MOCK-242/QĐ-CCHN"`, `"PARENT_DECISION_NO"`, `"GOODS"` | DocBasisQuantityValidatorTest | Có sẵn, số lần không đổi |
| S3776 | — | Không hàm nào vượt ngưỡng: `validate` 12 (=trước), `lines` 11 (=), `checkGroup` 7 → 8, `check` 9 (=); hàm mới `assignsWithinBranchTransfer` 2, `setExec` 0 |
| S3358 / S1602 (stmt.js) | — | 0 |

Sau sửa (`sonar-out.json`): 10 phát hiện, tất cả S1192 trong tệp test, đều có ở bản `f15c91008~1` → **0 issue mới**.

## Kiểm tay
- **S112**: không ném `RuntimeException` chung — chặn vượt vẫn ném `jakarta.validation.ValidationException` + message key.
- **S1168**: không có hàm mới trả collection; `assignsWithinBranchTransfer` trả `boolean`.
- **S2259** (null deref): `exec` có thể null (setter `required=false`) — đã kiểm `exec == null` trước khi gọi `exec.list(...)`;
  `dto.getMethod()` kiểm null trước `trim()`; `attrs` đã quy về `Map.of()` khi null ở `validate`.
- **Setter `@Autowired(required = false) void setExec(...)`**: không thuộc S6813 (rule chỉ bắt `@Autowired` trên FIELD; setter
  injection là cách rule đề xuất), không dính S3306. Setter package-private — S1144 không áp vì Spring gọi qua phản chiếu và
  annotation `@Autowired` được Sonar coi là điểm vào. [Unverified] Sonar server thật chưa chạy để xác nhận.
- Không `System.out`, không `@Transactional` mới, không dùng giờ hệ thống.

Quality Gate: CHƯA KIỂM ĐƯỢC (không có quyền server Sonar).

## Test sau sửa (2668a75d0, `--no-daemon`, XML 17:56 14/12)
DocBasisQuantityValidatorTest 29 test · 0 failure · 0 error; DocImportQuotaServiceDcnbTest 5/0/0.
Test cả module (3264/0/0) là số LEAD đọc lúc 17:35 trên f15c91008 — chưa chạy lại cả module sau 2668a75d0
(máy dùng chung, nhiều lần chạy của ghế khác khoá `build/test-results`).
