# Sonar tĩnh tổng lô 1 (T-289 — làm ở T-330)

**Quality Gate: CHƯA KIỂM ĐƯỢC** (không có kết quả server Sonar). Đây là rà tĩnh heuristic bằng `docs/security/t-103/scan.js` + `stmt.js` + kiểm tay; không thay thế server.

- Nhánh BE `thuongtd6/feat/update-qlnh`, HEAD `6c51d02bb`. Chỉ đọc, không đổi nhánh, không ghi vào repo.
- 23 commit lô 1 (`667032856..HEAD`, lọc theo mã task): d5ff6a008 1e14bb7a6 f149d3681 fbc8a59b7 6d103e866 bdc50ba67 6c98a4bb3 3056cb25d ccdce293f 09335686a 105049236 d4b2ad50e a3e836bb9 c2ca12d35 0ba1a6059 3390d66c1 77dedb325 2668a75d0 d92afa025 d86d440d9 f15c91008 0621ae6b3 ea6cdb5e7. Java đổi: 34 tệp (20 main + 14 test).
- Lọc theo dòng thêm: `git blame HEAD` từng tệp, giữ issue khi dòng thuộc commit lô 1 (tính trên HEAD nên dòng bị commit sau ghi đè tự loại). Tổng dòng Java thêm = 1680, còn ở HEAD = **1650**.
- Mức (severity): S1192 Critical (Code smell), S2077 Major, S6353 Minor — [Inference] scan.js không xuất mức, tôi gán theo `docs/security/t-103/REPORT.md` (S1192 Critical, S2077 Major); mức S6353 là suy đoán.
- Raw: `sonar-raw/` (scan-raw.json, stmt-raw.txt, filtered.json, manual-out.txt, pertask-out.txt, script).

## 1. Tổng theo mã task
"Thô" = finding của scan.js/stmt.js trên dòng thêm. "Sau rà tay" = còn lại sau khi đọc code loại dương tính giả.

| Mã task | Commit Java | Dòng thêm (HEAD) | Thô: Blocker/Critical/Major/Minor | Sau rà tay: Blocker/Critical/Major/Minor | Ghi chú |
|---|---|---|---|---|---|
| V83-R01 | 0621ae6b3 | 201 | 0/6/0/0 | 0/6/0/0 | 6 S1192 trong test |
| V83-R02 | f15c91008, 2668a75d0 | 112 | 0/0/0/0 | 0/0/0/0 | sạch |
| V83-R03a+D22 | ea6cdb5e7, d86d440d9 | 259 | 0/0/6/0 | 0/0/0/0 | 6 SQL-SINK: hằng + bind, không vi phạm |
| V83-R03 | c2ca12d35, 09335686a, 6c98a4bb3 | 494 | 0/6/6/1 | 0/6/0/0 | 6 S1192 test; 6 SQL-SINK an toàn; 1 S6353 dương tính giả (`[0-9]` trong SQL Oracle REGEXP_LIKE) |
| V84-test | — (chỉ script SQL) | 0 | — | — | không có Java |
| D8 | 3056cb25d, bdc50ba67 | 150 | 0/0/0/0 | 0/0/0/0 | sạch; ternary lồng đã gỡ ở bdc50ba67 |
| D1 | 3390d66c1, d4b2ad50e | 284 | 0/1/0/0 | 0/1/0/0 | 1 S1192 test |
| D4 | d5ff6a008, 6d103e866 | 150 | 0/0/0/0 | 0/0/0/0 | sạch |
| **Tổng** | 23 commit | **1650** | **0/13/12/1** (26) | **0/13/0/0** | |

Không có issue Blocker. S3358/S3776/S112/S8989/S8688/S1128/S1168/S1602 = 0 trên dòng thêm.
Kiểm tay: 8 `return null` (kiểu String/DocHeader/Long, không phải collection) không vi phạm S1168; S2259 chỉ grep mẫu `.get()`/`.orElseThrow()` → 0, **chưa đọc tay toàn bộ 1650 dòng** nên không khẳng định hết S2259.

## 2. Theo tệp

| Tệp | main/test | Dòng thêm (còn ở HEAD) | Mã task | Issue trên dòng thêm (rule@dòng, commit, mức) | Kết luận |
|---|---|---|---|---|---|
| DocFormRenderDto.java | main | 5 | D1 | — | Sạch |
| DocHeaderDto.java | main | 6 | D1 | — | Sạch |
| ImportSerialVoucherDto.java | main | 2 | D8 | — | Sạch |
| DocAttrRepository.java | main | 16 | V83-R03a+D22 | — | Sạch |
| DocStocktakeHold.java | main | 8 | V83-R03a+D22 | — | Sạch |
| DocApprovedSignerAdmin.java | main | 12 | D1 | — | Sạch |
| DocSignerAdminService.java | main | 12 | D1 | — | Sạch |
| DocSignerReassignService.java | main | 12 | D1 | — | Sạch |
| DocFormRenderService.java | main | 31 | D1, D4 | — | Sạch |
| DocHeaderGuards.java | main | 16 | V83-R03 | — | Sạch |
| DocHeaderServiceImpl.java | main | 22 | D1, V83-R03 | — | Sạch |
| DocImportQuotaService.java | main | 58 | V83-R01 | — | Sạch |
| DocImportSerialRules.java | main | 2 | D8 | — | Sạch |
| DocImportSerialVoucherService.java | main | 14 | D8 | — | Sạch |
| DocPeriodLockGuard.java | main | 52 | D1 | — | Sạch |
| DocSerialProgress.java | main | 89 | D8 | — | Sạch |
| DocStocktakeRowLotGuard.java | main | 165 | V83-R03 | SQL-SINK@119 (09335686a, Major); SQL-SINK@141 (c2ca12d35, Major); S6353@47 (09335686a, Minor) | Rà tay: SQL hằng + bind, không vi phạm; S6353 dương tính giả |
| DocStocktakeRules.java | main | 11 | V83-R03 | — | Sạch |
| DocStocktakeUniqueGuard.java | main | 69 | V83-R03a+D22 | SQL-SINK@85, @93 (ea6cdb5e7, Major) | Rà tay: hằng + bind, không vi phạm |
| DocBasisQuantityValidator.java | main | 46 | V83-R02 | — | Sạch |
| DocHeaderNumberToTextNoCastIT.java | test | 16 | V83-R03a+D22 | — | Sạch |
| DocSignerAdminServiceTest.java | test | 30 | D1 | — | Sạch |
| DocSignerReassignServiceTest.java | test | 28 | D1 | — | Sạch |
| DocFormRenderServiceSkipSubmitSigningTest.java | test | 97 | D4 | — | Sạch |
| DocHeaderServiceImplPeriodLockTest.java | test | 45 | D1 | — | Sạch |
| DocImportQuotaServiceDcnbTest.java | test | 143 | V83-R01 | S1192@45, @46, @84 (×2), @86, @87 (0621ae6b3, Critical) | S1192 (test) — chờ quyết |
| DocImportSerialRulesTest.java | test | 43 | D8 | — | Sạch |
| DocPeriodLockGuardTest.java | test | 41 | D1 | S1192@130 (3390d66c1, Critical) | S1192 (test) — chờ quyết |
| DocStocktakeRowLotGuardTest.java | test | 165 | V83-R03 | SQL-SINK@41, @87 (c2ca12d35), @113, @148 (09335686a) Major; S1192@43, @58 (c2ca12d35), @123, @126 (09335686a) Critical | SQL: mock hằng, không vi phạm; S1192 (test) — chờ quyết |
| DocStocktakeUniqueGuardTest.java | test | 150 | V83-R03a+D22 | SQL-SINK@52, @54, @93, @118 (ea6cdb5e7, Major) | Rà tay: mock hằng, không vi phạm |
| DocTemplateRenderServiceBbkkRowLotTest.java | test | 134 | V83-R03 | S1192@91, @115 (6c98a4bb3, Critical) | S1192 (test) — chờ quyết |
| DocTypePolicyServiceImplTest.java | test | 20 | D4 | — | Sạch |
| DocBasisQuantityValidatorTest.java | test | 66 | V83-R02 | — | Sạch |
| ApprovalEngineTest.java | test | 24 | D4 | — | Sạch |

## 3. Ghi chú / cần quyết
- 13 S1192 đều ở file test (R01 ×6, R03 ×6, D1 ×1). [Unverified] server có tính S1192 trên test source hay không. Lô 1 từng gom hằng test ở `2668a75d0`, `d86d440d9` — đề xuất gom tương tự cho 3 file này nếu muốn sạch tuyệt đối.
- Toàn phạm vi 34 tệp có 166 finding; 140 nằm trên dòng có từ trước lô 1 → ngoài phạm vi, không tính.
- FE (TypeScript) không có Java; rule FE do biome/Karma của T-285..T-288.
- `code/backend` đang có thay đổi chưa lưu vào lịch sử git ở `inventory-service` (BinCardServiceImpl + 1 test) — không thuộc lô 1, không quét.
