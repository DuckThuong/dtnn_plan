# T-286 (D8) — Sonar tĩnh, 15/12/2026

## Phạm vi
`scope.txt` = 5 tệp Java của commit D8 BE 3056cb25d: `ImportSerialVoucherDto`, `DocImportSerialRules`,
`DocImportSerialVoucherService`, `DocSerialProgress`, `DocImportSerialRulesTest`.
Công cụ: `docs/security/t-103/scan.js` (NOBLAME=1) + `stmt.js`. Đường chuẩn: quét bản `3056cb25d~1` của chính 5 tệp
(xuất ra thư mục tạm) → `sonar-out-truoc.json`; bản HEAD `bdc50ba67` → `sonar-out.json`.

## Kết quả
| Phát hiện | Tệp:dòng | Kết luận |
|---|---|---|
| java:S3358 ternary lồng `released ? … : !applicable ? … : progressOf(…)` | DocSerialProgress:400 (3056cb25d) | MỚI do D8 → đã sửa ở **bdc50ba67**: tách `nextProgress(...)` (if/return). Quét lại: hết |
| java:S3358 ×4 | DocImportSerialVoucherService:217/220/225/432 | Có sẵn trước D8 (bản `~1` cũng báo 217/220/225/428; 428→432 chỉ do dòng dịch xuống) |
| java:S1168 `serialDocs` trả null | DocImportSerialVoucherService | Có sẵn trước D8 (bản `~1` cũng báo); D8 không sửa hàm này |
| java:S1192 `"ACTUAL_QTY"`, `"SERIAL"`, `"SERIAL_NO"`, `"SERIAL_TYPE"`, `"PNK-1"`, `"IMPORT"`, `"branchKinds"`, `"workflow"` | DocImportSerialRulesTest | Có sẵn trước D8 (bản `~1` đã báo cùng literal); test mới chỉ tăng số lần lặp. `"GOODS"`, `"NHVK-7"` (3 lần) không đổi |
| SQL-SINK (16) | — | Như bản `~1`; D8 không thêm điểm thực thi SQL nào (đọc cờ dùng `StockPostingRepository.serialManagedGoods` có sẵn, tham số bind `:ids`) |

Sau sửa (`sonar-out.json`): 40 phát hiện (16 SQL-SINK, 1 S1168, 23 S1192) + 4 S3358 từ stmt.js — tất cả có ở bản `3056cb25d~1`
→ **0 issue mới**.

## Kiểm tay
- **S3776 (Cognitive Complexity, ngưỡng 15)** — tính tay theo quy tắc Sonar (+1 mỗi if/for/ternary/chuỗi toán tử logic,
  cộng thêm mức lồng):
  | Hàm | Điểm | Ghi chú |
  |---|---|---|
  | `DocSerialProgress.goodsIdsOf` (mới) | 14 | if 1 · for 1 · for lồng 2 · ternary `rows == null` (lồng 2) 3 · ternary `row == null` 3 · if lồng 3 + `&&` 1 — dưới ngưỡng, sát nhất trong commit |
  | `onVoucherStatusChanged` (sửa) | 7 | sau bdc50ba67 (trước tách là 9 do ternary lồng) |
  | `nextProgress` (mới) | 2 | |
  | `status` (sửa) | 4 | |
  | `serialApplicable(DocHeader)`, `serialApplicableGoods`, `serialManagedAmong` | 2 mỗi hàm | |
  | `DocImportSerialVoucherService.serialApplicable` (mới) | 1 | một chuỗi `\|\|` |
  | `lookups` (sửa) | thêm 1 lambda `forEach`, không thêm nhánh | |
  | `requireSerialCompleteForSubmit` / `ForApproval` | +1 mỗi hàm (thêm một vế `\|\|` vào chuỗi sẵn có) | |
  DocSerialProgress tăng +87 dòng chủ yếu là 6 hàm nhỏ mới (Javadoc + guard), không hàm nào vượt ngưỡng.
- **S1168**: hàm mới trả collection đều trả rỗng chứ không null — `serialManagedAmong` → `Set.of()`, `goodsIdsOf` → `LinkedHashSet`
  rỗng; `StockPostingRepository.serialManagedGoods` luôn trả `HashSet` (có thể rỗng).
- **S2259 (null deref)**: `serialApplicable` kiểm `stockRepository`, `voucher`, `voucher.getDocHeaderId()` trước khi đọc lưới;
  `goodsIdsOf` chịu `grids`/`rows`/`row` null; `activeVoucher` trả null và cả 2 chỗ dùng ở `status()` đều kiểm `voucher != null`;
  `Lookups.serialManaged` không bao giờ null (Set.of() hoặc kết quả repository).
- **Setter `@Autowired(required = false) void setStockRepository(...)`**: setter injection (không phải field) ⇒ không thuộc S6813;
  cùng kiểu `setDocAttrService` đã có sẵn trong lớp. [Unverified] chưa chạy Sonar server thật để xác nhận.
- Không `System.out`, không `@Transactional` mới, không giờ hệ thống, message key mới có ở cả `messages.properties` + `messages_vi.properties`.

Quality Gate: CHƯA KIỂM ĐƯỢC (không có quyền server Sonar).

## FE (biome)
`npx biome lint --diagnostic-level=error` trên 11 tệp .ts đổi của 372f3a93 + db2c5ea9 (+ 2 tệp của f92393fb): **0 lỗi**.
Cảnh báo còn lại (`useSimplifiedLogicExpression`, `noNonNullAssertion`, `useConsistentArrayType`) nằm ở dòng có sẵn — vd
`import-tree-doc-nodes.ts:342` blame 959e5347 (24/11), `document-list.component.ts`, `dynamic-document-workspace.component.ts`
không thuộc dòng D8/D47 sửa.
