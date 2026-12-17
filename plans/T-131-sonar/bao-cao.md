# T-131 · Sonar local lô BBGN (AC-4) — T-163

Phạm vi: đúng 5 tệp trong `scope.txt` (code/backend, nhánh thuongtd6/feat/update-qlnh, thay đổi chưa commit). Chỉ đọc mã; không sửa tệp Java nào.
Nguồn: rà tĩnh thay thế (scan.js + stmt.js), heuristic — không phải Sonar server.

## 1. Tệp và dòng đổi

| Tệp | Trạng thái | Dòng đổi / tổng |
|---|---|---|
| DocApprovalEngineAdapter.java (main) | sửa | 10 / 633 |
| DocApprovalEngineAdapterSkipNoAccountTest.java | sửa | 23 / 84 |
| ImportTreeVong58Test.java | sửa | 48 / 257 |
| ImportTreeT132BbgnDthauTtiepTest.java | mới (??) | 165 / 166 |
| ImportTreeT134Test.java | mới (??) | 172 / 173 |

## 2. Issue trên dòng mới/sửa — TỔNG: 23 (heuristic), tất cả ở tệp TEST; mã main = 0

| Tệp | Rule | Dòng | Mô tả |
|---|---|---|---|
| SkipNoAccountTest | S1192 | 47 | literal "NHAP_DCGCC" lặp 5 lần |
| Vong58Test | S112 | 145, 166 | test method khai `throws Exception` (2 method T-133) |
| T132Test | S112 | 48, 52, 56, 78, 93, 108, 138 | `throws Exception` (7) |
| T132Test | S1192 | 44, 46, 97 | "grp_KTCL_SAU2" (có sẵn hằng KT3_DO_KIN), "sp_BBKTDK" ×6, "sp_BBGN" ×5 |
| T134Test | S112 | 45, 49, 53, 58, 92, 105, 125, 140 | `throws Exception` (8) |
| T134Test | S1192 | 94, 117 | "sp_BBGN" ×6, "sp_BBKTDK" ×4 |

[Inference] S112/S1192 trong test: chưa kiểm chứng server Sonar có quét/áp rule này cho thư mục test không. Không tự sửa (theo brief) — chờ quyết định.

## 3. Issue có sẵn của người khác (chỉ liệt kê, không sửa)
- DocApprovalEngineAdapter: S3358 ternary lồng ở dòng 164, 168, 198, 210 (dòng không đổi).
- SkipNoAccountTest: S1192 dòng 24, 33, 39, 41.
- Vong58Test: S112 ×11 và S1192 ×13 trên dòng không đổi.

## 4. cc hàm đã chạm (S3776 ≤ 15)
Hàm main chạm: `skipNoAccountSteps` (dòng 339–352) cc = 3 (ước lượng của scan.js) ⇒ đạt. Phần còn lại là hằng số + javadoc. Không có S3776 nào trong 5 tệp.

## 5. Kiểm tay trên dòng sửa
- S112 (throw generic): không có `throw new Exception/RuntimeException` ở dòng sửa; chỉ có khai `throws Exception` ở test (mục 2).
- S8989 (`@Transactional` rollbackFor), S8688 (giờ/ZoneId), S1168 (null cho collection), S2259, `System.out`, SQL-SINK/S2077: dòng sửa của main chỉ thêm hằng, javadoc và điều kiện `METHOD_IMPORT_DCGCC.equals(method)` ⇒ không dính; scan.js không báo SQL-SINK trong 5 tệp.
- Rule cần phân tích kiểu/luồng của Sonar (S2259, S1481, S1854, S1172, S5411, S1612…): CHƯA rà được.

## 6. Lệnh đã chạy
```
$env:NOBLAME='1'
node docs/security/t-103/scan.js code/backend plans/T-131-sonar/scope.txt plans/T-131-sonar/out.json
node docs/security/t-103/stmt.js code/backend plans/T-131-sonar/scope.txt
git -C code/backend diff -U0 HEAD -- <tệp>   (lọc dòng thêm/sửa)
```

Quality Gate: CHƯA KIỂM ĐƯỢC
