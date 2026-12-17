# T-281 (V83-R01) — Sonar tĩnh trên dòng sửa — 15/12/2026

- HEAD backend: `77dedb325` (cây làm việc sạch). Commit sửa: `0621ae6b3`; `DocImportQuotaService.java` không đổi sau commit này
  (`git log 0621ae6b3..HEAD -- <tệp>` rỗng).
- Phạm vi: `scope.txt` = `config-engine-service/.../service/impl/DocImportQuotaService.java`.
- Lệnh (chạy tại `C:\Users\thuongtd6\Desktop\FPT\DTNN`):
  - `node docs/security/t-103/scan.js code/backend plans/verify-261214/T-281/scope.txt plans/verify-261214/T-281/scan-raw.json`
    → `files 1 findings 0` (`scan-stdout.txt`, `scan-raw.json`).
  - `node docs/security/t-103/stmt.js code/backend plans/verify-261214/T-281/scope.txt` → không in gì (0 ternary lồng S3358,
    0 lambda 1-return S1602) (`stmt-stdout.txt`).

## Dòng thêm (git blame `0621ae6b3`)
`import Comparator` · hằng `ASSIGN_GRID`, `ASSIGN_KINDS_KEY`, `TRANSFER_METHODS` (dòng 55–60) · `shortfalls` 172–175 ·
`branchShortfalls` 196–199 · `assignQuota` 206–241 · `ofBranch` 243–247.

## Kiểm tay 4 rule

| Rule | Kết quả | Căn cứ trên dòng thêm |
|---|---|---|
| S112 (ném Exception chung) | Không có | Dòng thêm không có `throw` nào. |
| S1168 (trả null thay collection rỗng) | Không có | `assignQuota` mọi nhánh trả `quota` (`new LinkedHashMap<>()`), không `return null`. `ofBranch` trả boolean. |
| S2259 (null dereference) | Không có | `head.getMethod()` kiểm `== null` trước `.trim()` (213). `branchId.equals(...)` (235): cả 2 nơi gọi đã chặn `branchId == null` trước (164–166, 186). `rows == null` thay bằng `List.of()` (233). `goodsId != null` kiểm trước khi dùng; `toDecimal(null)` trả `BigDecimal.ZERO` (420–423). `replacement.effective(h)` trả `h` hoặc bản thay thế, không null (`DocReplacementResolver:238`). `getDocHeaderId()` của chứng từ đã lưu không null. |
| S3776 (Cognitive Complexity > 15) | Không có | Đếm tay `assignQuota`: if+`\|\|` 2, if 1, `\|\|` trong lambda 1, if 1, for 1, ternary trong for 1, if lồng 2, `&&` 1 ⇒ **10**. `shortfalls` ≈ 7, `branchShortfalls` ≈ 6 (mỗi hàm thêm 1 if so với trước). Số "cc" của scan.js: 10 / 7 / 6 / `ofBranch` 1 — đều < 15. |

Kết luận: **0 issue mới** của 4 rule trên dòng sửa; scan.js + stmt.js 0 phát hiện trên cả tệp.
