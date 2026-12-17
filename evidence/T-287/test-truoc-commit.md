# T-287 (D1) — Số test theo quy tắc trước commit — 15/12/2026

## BE — `:config-engine-service:test` full
- HEAD `bdc50ba67c3ca5f0f6b2454c7af6749e282cafea` (chứa `3390d66c1` + `d4b2ad50e`: `git merge-base --is-ancestor` = 0 cả hai), cây sạch.
- Lệnh (tại `code/backend`): `.\gradlew.bat :config-engine-service:test --rerun --continue` → `BUILD SUCCESSFUL in 3m 14s`
  (lần đầu không `--rerun` bị UP-TO-DATE nên chạy lại bắt buộc). Log: `be-test-full.log`.
- Tổng XML `config-engine-service/build/test-results/test/*.xml` (433 tệp, ghi lúc 11:26 15/12):
  **tests=3298 · failures=0 · errors=0 · skipped=69** (`be-test-tong.txt`).
- 4 lớp test do `3390d66c1` sửa đều nằm trong tổng: `DocPeriodLockGuardTest`, `DocHeaderServiceImplPeriodLockTest`,
  `DocSignerAdminServiceTest`, `DocSignerReassignServiceTest`.

## FE — commit `699b93c7` (HEAD `bb59c438`, chứa 699b93c7)
| Kiểm | Lệnh | Kết quả | Log |
|---|---|---|---|
| tsc app | `node_modules\.bin\tsc -p tsconfig.app.json --noEmit` | exit 0, 0 lỗi | `fe-tsc-app.log` |
| Karma full | `npx ng test dtnn --watch=false --browsers=ChromeHeadless --progress=false` | **TOTAL: 3 FAILED, 7135 SUCCESS** (7138 test) | `fe-karma-full.log` |
| biome file đổi | `biome lint --log-level=error <4 tệp của 699b93c7>` | exit 0, 0 error; 0 warning trên dòng D1 | `fe-biome-lint.log`, `fe-biome-lint-github.log` |

3 FAILED của Karma (không thuộc tệp nào `699b93c7` sửa — commit chỉ đổi 4 tệp trong `features/document-dynamic`):
1. `ProcessContextFacade — ngữ cảnh theo mã menu (AP_DOMAIN) chú giải hover = DESCRIPTION của chính hình thức; hình thức không có thì không có`
2. `ProcessContextFacade — ngữ cảnh theo mã menu (AP_DOMAIN) cặp chưa map quy trình ⇒ cảnh báo tên mục menu`
3. `DynamicParamFieldComponent — dropdown dạng lưới tự hiển thị cây kho có icon và thụt đủ cấp tới Lô từ dữ liệu WH_LEVEL`

[Unverified] Tôi không chạy lại Karma trên main trong lượt này để so tên; khớp số lượng "3 lỗi có sẵn trên main" LEAD nêu.

## Sonar
`evidence/T-287/sonar.md`
