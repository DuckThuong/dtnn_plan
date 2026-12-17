# Sonar tĩnh tổng lô 1 — T-330 (phần Sonar của T-289)

Ngày chạy: 15/12/2026 · Nhánh BE `thuongtd6/feat/update-qlnh` HEAD `6c51d02bb` · Quality Gate server: **CHƯA KIỂM ĐƯỢC** (không có quyền server Sonar; chỉ rà tĩnh bằng bộ rule local).

## 1. Cách chạy
- Công cụ: `docs/security/t-103/scan.js` (bao gồm S8989, S8688, S1192, S3776, S6353, S1128, S1168, SQL-SINK…) + `stmt.js` (S3358 ternary lồng, S1602) — chạy nguyên bản, không sửa.
- Phạm vi: **34 file Java** do 23 commit BE của lô 1 chạm tới (chọn theo mã task trong subject: V83-R01, V83-R02, V83-R03, V83-R03a+D22, V84-test, D1, D4, D8; các commit D2/D14/D35/D36/D39/D45/V85 thuộc lô 2 → loại). Danh sách: `sonar-lo1/java-files-lo1.txt`, SHA: `sonar-lo1/sha-lo1.txt`.
- Lọc theo **dòng thêm**: `git blame HEAD` từng file, giữ finding chỉ khi dòng đó thuộc commit lô 1 (`sonar-lo1/filter.js`). Tổng dòng Java thêm của lô 1 = 1680, còn sống ở HEAD = **1650** (30 dòng đã bị lô 2 / sửa tiếp ghi đè).
- Kiểm tay thêm trên đúng 1650 dòng đó (`sonar-lo1/manual.js`): S112, S1168, S2077/SQL, S2259 (mẫu `.get()`/`orElseThrow()`), S8989, S8688, `System.out`/`printStackTrace`.
- Không chạy được/không thuộc phạm vi: FE (TypeScript) không có Java — rule Sonar FE do biome/Karma của T-285/T-286/T-287/T-288 phụ trách, không gộp ở đây. Việc A67-rà, D47, V84-test không có dòng Java thêm.

## 2. Kết quả toàn phạm vi vs dòng thêm lô 1
| | Toàn bộ 34 file | Trên dòng thêm lô 1 |
|---|---|---|
| Tổng finding | 166 | **26** |
| java:S1192 | 114 | 13 (đều trong file test) |
| SQL-SINK (rà tay S2077) | 33 | 12 |
| java:S3358 (stmt.js) | 12 | **0** |
| java:S3776 | 3 | **0** |
| java:S6353 | 2 | 1 |
| java:S1128, S1168 (scan.js) | 1, 1 | **0**, **0** |
| S8989, S8688, S112, S1602 | 0 | **0** |

140 finding còn lại nằm trên dòng có sẵn từ trước lô 1 → ngoài phạm vi, không sửa.

## 3. Sonar tĩnh theo việc (Bảng 2 — cột Sonar)
| Việc | Commit Java (dòng thêm / còn ở HEAD) | Finding trên dòng thêm | Kết luận |
|---|---|---|---|
| V83-R01 | `0621ae6b3` (201/201) | 6 × S1192 trong `DocImportQuotaServiceDcnbTest` (dòng 45, 46, 84×2, 86, 87) | Code chính sạch. S1192 chỉ ở test — xem mục 4 |
| V83-R02 | `f15c91008` (95/87), `2668a75d0` (25/25) | 0 | Sạch (2668a75d0 đã gom S107/S1192 từ trước) |
| V83-R03a + D22 | `ea6cdb5e7` (257/241), `d86d440d9` (18/18) | 6 × SQL-SINK (2 chính: `DocStocktakeUniqueGuard` 85, 93; 4 test) | Đã rà tay: SQL là hằng `static final` + tham số bind `:wh/:id`, không nối chuỗi → không vi phạm S2077 |
| V83-R03 | `c2ca12d35` (253/252), `09335686a` (108/108), `6c98a4bb3` (134/134) | 13: 6 × SQL-SINK (chính: `DocStocktakeRowLotGuard` 119, 141), 6 × S1192 (test: `DocStocktakeRowLotGuardTest` 43, 58, 123, 126; `DocTemplateRenderServiceBbkkRowLotTest` 91, 115), 1 × S6353 (`DocStocktakeRowLotGuard`:47) | SQL-SINK: hằng + bind → không vi phạm. S6353: [Inference] dương tính giả — `[0-9]` nằm trong chuỗi SQL Oracle `REGEXP_LIKE`, không phải regex API Java. S1192 ở test — mục 4 |
| D1 | `3390d66c1` (284/280), `d4b2ad50e` (4/4) | 1 × S1192 (`DocPeriodLockGuardTest`:130) | Code chính sạch; S1192 test — mục 4 |
| D8 | `3056cb25d` (138/137), `bdc50ba67` (13/13) | 0 | Sạch. `bdc50ba67` đã gỡ ternary lồng; 3 điểm S3358 còn lại ở `DocImportSerialVoucherService` (212–225) và 422–432 là dòng cũ, không thuộc lô |
| D4 | `d5ff6a008` (106/106), `6d103e866` (44/44) | 0 | Sạch |
| V84-test, D47, A67-rà | — (không có dòng Java thêm) | — | Không áp dụng |
Chi tiết theo commit: `sonar-lo1/theo-commit.txt`; từng finding: `sonar-lo1/findings-dong-them-lo1.tsv`.

## 4. Kiểm tay (dòng thêm lô 1)
| Rule | Kết quả |
|---|---|
| S112 (ném exception chung) | 0 chỗ |
| S8989 (`@Transactional` thiếu `rollbackFor`) | 0 — lô 1 không thêm `@Transactional` |
| S8688 (`.now()` không ZoneId/Clock) | 0 |
| `System.out`/`printStackTrace` | 0 |
| S1168 (`return null` cho collection) | 8 `return null` (DocPeriodLockGuard 168/173/181, DocSerialProgress 519, DocStocktakeRowLotGuard 146/154/162, DocStocktakeUniqueGuard 103) — kiểu trả về đều là `String`/`DocHeader`/`Long`, không phải collection/mảng → không vi phạm |
| S2077 (SQL) | 12 điểm thực thi, đều dùng hằng `static final` + bind param (đọc lại 4 điểm chính tại `DocStocktakeRowLotGuard` 112–142, `DocStocktakeUniqueGuard` 44–96); không nối chuỗi |
| S2259 (null deref) | Chỉ grep mẫu `.get().`/`.orElseThrow()` → 0 kết quả. **Chưa đọc tay toàn bộ 1650 dòng** nên không khẳng định hết S2259 |

## 5. Điểm cần anh/LEAD quyết (không tự sửa — ngoài phạm vi việc này)
- **13 finding S1192 đều ở file test** (R01 ×6, R03 ×6, D1 ×1). [Unverified] SonarJava có tính S1192 trên test source ở server DTNN hay không — tôi không kiểm được. Lô 1 đã có tiền lệ gom hằng ở test (`2668a75d0`, `d86d440d9`) nên đề xuất gom hằng cho 3 file này nếu anh muốn sạch tuyệt đối; nếu server không quét test thì bỏ qua.
- S6353 ở `DocStocktakeRowLotGuard`:47: đề xuất ghi dương tính giả, không sửa.

## 6. Giới hạn
- Bộ rà là heuristic (đọc văn bản, không biên dịch) — không thay thế Sonar server; Quality Gate: **CHƯA KIỂM ĐƯỢC**.
- Thư mục `code/backend` đang có thay đổi chưa commit ở `inventory-service` (BinCardServiceImpl + 1 test) — không thuộc lô 1, không nằm trong phạm vi quét.
- Kết quả gắn với HEAD `6c51d02bb`; nếu lô 2 sửa tiếp các file này, cần chạy lại.
