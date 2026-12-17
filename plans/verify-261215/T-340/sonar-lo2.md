# Sonar tĩnh trước lô 2 (T-340, phục vụ T-315)

**Quality Gate: CHƯA KIỂM ĐƯỢC** (không có kết quả server Sonar). Đây là rà tĩnh heuristic bằng `docs/security/t-103/scan.js` + `stmt.js` + kiểm tay; không thay thế server.

- Nhánh BE `thuongtd6/feat/update-qlnh`, HEAD `b297930d7` (ngày 15/12/2026). Chỉ đọc: không đổi nhánh, không ghi vào repo, không push/merge. `git status -uno` sạch ⇒ tệp trên đĩa = HEAD.
- Phạm vi: commit Java của các việc lô 2 **đã duyệt** (T-307, T-308, T-309, T-310, T-312, T-313 trạng thái done). Commit D37 (T-314, đang in_progress, chưa duyệt) quét riêng ở mục 4, **không tính vào tổng**. T-311 (D41/D42/D44) chưa commit (tệp untracked) ⇒ không quét.
- Lọc theo dòng thêm: `git blame --line-porcelain HEAD` từng tệp, giữ finding khi dòng thuộc commit lô 2 (script `filter.js`). Mọi dòng Java thêm của 4 commit duyệt còn nguyên ở HEAD (numstat khớp blame: 414 / 53 / 136 / 137).
- Mức (severity): [Inference] scan.js/stmt.js không xuất mức; tôi gán theo quy ước lô 1 (`plans/verify-261214/T-289/sonar-tong-lo1.md`): S1192 Critical (Code smell). Đây là suy đoán, không phải kết quả server.
- Log thô (đường dẫn tính từ `DTNN/`): **`plans/verify-261215/T-315-sonar-truoc/logs/<hash9>/`** theo từng commit (`scope.txt`, `diff-U0.txt`, `scan-raw.json`, `scan.log`, `stmt.log`, `filtered.json`, `filtered.log`) + `logs/khong-co-java.txt` + `logs/filter.js`; bản quét gộp 15 tệp ở `plans/verify-261215/T-340/`:
  - `scope.txt` (15 tệp Java quét), `scan-raw.json` (scan.js, 46 finding), `scan.log`, `stmt.log` (stmt.js, 2 dòng), `filtered.json` + `filter.log` (sau lọc dòng thêm), `filter.js` (script lọc).
  - Lệnh: `NOBLAME=1 node docs/security/t-103/scan.js code/backend scope.txt scan-raw.json`; `node docs/security/t-103/stmt.js code/backend scope.txt`; `node filter.js code/backend scan-raw.json stmt.log .`

## 0. Hash đầy đủ\n- T-307 D14: `603a31902f4ef50c418833d0a0418222372f8eeb` (SQL)\n- T-308 D2: `cd800c83f9ba1a373ba978c67638a014fadd36d3`\n- T-309 D26: `9da8c717f51ba30d0cc4e62910f9d3063b0dd871`\n- T-310 V85: `aeb3e3e94c8c68030a6e251cc747b2286ee62bbf`, `047c57924c19ff97ae8055613bb95680df86cabe`; D45: `6c51d02bbcc86f4c2bb7e18af2c7ef0b0fb39ff8` (đều SQL, 0 tệp .java ⇒ N/A)\n- T-312 D35: `3c39dd429eec0b788b3d481d467040a06ede6eb7` (SQL, N/A); D36: `43c4f86826e5280280cdd2c8e916a91678532e5a`; D24: không có commit (`git log --grep "[D24]"` rỗng)\n- T-313 D39: `2cc81307c8028a7d8a48411468e914de9da52298`\n- Tham khảo, chưa duyệt: T-314 D37 `b297930d75089e960c4d64fe2a072cc34915bfbb`\n- `git log --grep` cho `[D17]`, `[A67]`: rỗng.\n\n## 1. Theo mã task (AC-1)
"Thô" = finding scan.js + stmt.js trên **dòng thêm** của commit. "Sau rà tay" = còn lại sau khi đọc code loại dương tính giả. Cột 0/C/M/m = Blocker/Critical/Major/Minor.

| Mã task | Việc | Commit | Java thêm (main/test) | Thô (B/C/M/m) | Sau rà tay (B/C/M/m) | Ghi chú |
|---|---|---|---|---|---|---|
| T-307 | A67-rà, D14 | 603a31902 | 0 — chỉ script SQL | — | — | không có Java |
| T-308 | D2 | cd800c83f | 414 (181/233) | 0/2/0/0 | 0/2/0/0 | 2 S1192 trong test `DocApprovedSignerAdminEndBranchTest` |
| T-309 | D26 | 9da8c717f | 53 (1/52) | 0/0/0/0 | 0/0/0/0 | sạch |
| T-310 | V85, D17, D45 | aeb3e3e94, 047c57924, 6c51d02bb | 0 — chỉ script SQL | — | — | không có Java. D17: không tìm thấy commit mang mã `D17` trong lịch sử từ 15/12 [cần LEAD xác nhận D17 nằm commit nào/không đổi code] |
| T-312 | D24, D35, D36 | 3c39dd429 (SQL), 43c4f8682 | 136 (0/136) | 0/0/0/0 | 0/0/0/0 | D35 chỉ sửa SQL; D36 chỉ test, sạch. D24: không tìm thấy commit mang mã `D24` |
| T-313 | D39, D40 | 2cc81307c (BE); D40 là FE | 137 (63/74) | 0/1/0/0 | 0/1/0/0 | 1 S1192 trong test `DocumentManagementSpecificationIT`; D40 chỉ FE, không thuộc quét Java |
| **Tổng lô 2 đã duyệt** | | 4 commit Java | **740** | **0/3/0/0 (3)** | **0/3/0/0 (3)** | cả 3 là S1192 ở tệp test |

Không có Blocker/Major. S3358, S3776, S112, S1168, S1602, SQL-SINK(S2077) = 0 trên dòng thêm lô 2 đã duyệt.

## 2. Chi tiết hit trên dòng thêm (đã duyệt)

| Tệp | Rule@dòng | Commit/Task | Mức | Rà tay |
|---|---|---|---|---|
| `DocApprovedSignerAdminEndBranchTest.java` | S1192@96: `"tp.moi"` lặp 7 lần (dòng 96, 135, 168, 174, 186, 188, 198) | cd800c83f / D2 | Critical | Dương tính thật (đã đếm tay 7 lần) — test, chờ quyết |
| `DocApprovedSignerAdminEndBranchTest.java` | S1192@168: `"Người cũ nghỉ việc"` lặp 3 lần (168, 177, 186) | cd800c83f / D2 | Critical | Dương tính thật (đã đếm tay 3 lần) — test, chờ quyết |
| `DocumentManagementSpecificationIT.java` | S1192@164: `"DECISION_KIND"` lặp 5 lần (164, 165, 166, 168, 170) | 2cc81307c / D39 | Critical | Dương tính thật (đã đếm tay 5 lần) — test, chờ quyết |

## 3. Kiểm tay thêm (S112, S1168, S2259, S3776) trên dòng thêm đã duyệt
- Grep dòng thêm của 4 commit Java: `return null`, `new RuntimeException/Exception/Error(`, `.get()` / `.orElseThrow()` rỗng, `catch (Exception|Throwable)`, `printStackTrace`, `System.out/err`, `TODO/FIXME`, `Thread.sleep`, `@Disabled/@Ignore` ⇒ **0 dòng khớp**.
- S112: không có `throw` exception chung. S1168: không có `return null` kiểu collection. S2259: grep mẫu `.get()`/`.orElseThrow()` = 0; đã **đọc tay toàn bộ `CancelDelegatedNotifier.java` (153 dòng, mới) và phần main của D39/D2/D26**: các chỗ có thể null (`notifier`, `doc`, `signerDirectory.getIfAvailable()`, `computed.get(id)` → hàm xử lý null) đều có kiểm null. **Chưa đọc tay 495 dòng test thêm** (D2 233, D26 52, D36 136, D39 74; main thêm = 245) nên không khẳng định hết S2259 cho tệp test.
- S3776: cc lớn nhất của method mới (scan.js): `doSearchAll` 7, `notifyDelegated` 5, `send` 5, `withExecutionStatus` 4 — đều dưới ngưỡng 15. Method cũ `BinCardServiceImpl.submitBinCard` (D26 chỉ sửa 1 dòng bên trong) cc=12 < 15.

## 4. Ngoài tổng: D37 (T-314, chưa duyệt) — b297930d7
350 dòng Java thêm (test: `StocktakeSurplusNoIncreaseTest` 143, `StocktakeDocsRegressionTest` 207). Thô 0/6/0/0: 6 S1192 (`"12000"` ×2 tệp, `"Chi cục Hà Nam Ninh"`, `"Điểm kho Nam Định"`, `"${DON_VI}"`, `"${DIEM_KHO}"`), đều trong test. Grep thêm thấy 1 dòng `.findFirst().orElseThrow()` trong test; [Unverified] chưa đọc ngữ cảnh nên chưa kết luận S2259. Số này chỉ để T-315 tham khảo sau khi T-314 được duyệt; **chưa rà tay**.

## 5. Finding nằm ngoài dòng thêm (loại, không tính)
- Tổng 48 finding thô trên 15 tệp (46 scan.js + 2 stmt.js; stmt.js trùng 1 hit S3358 với scan.js ở `DocApprovedSignerAdmin.java:223`); 9 trên dòng thêm (3 đã duyệt + 6 D37), **39 trên dòng có từ trước lô 2** ⇒ ngoài phạm vi. (Bản lọc đầu bỏ sót dòng đầu `stmt.log` vì BOM; đã sửa `filter.js` và chạy lại, kết quả trên dòng thêm không đổi.)
- Trong đó 2 hit S3358 (ternary lồng) ở tệp có dòng lô 2 nhưng nằm trên dòng cũ: `DocApprovedSignerAdmin.java:223` (commit `3e1383a70`, 10/12) và `BinCardServiceImpl.java:347` (commit `04ea80af8`, 07/11). Cả hai do scan.js/stmt.js phát hiện, **không thuộc lô 2**; ghi để LEAD biết, không sửa (ngoài phạm vi).

## 6. Ghi chú / cần quyết
- 3 S1192 (+6 của D37) đều ở tệp test. [Unverified] server có tính S1192 trên test source hay không; lô 1 từng gom hằng test ở `2668a75d0`, `d86d440d9`. Đề xuất: nếu muốn sạch tuyệt đối thì gom hằng ở 2 tệp D2/D39 (và D37 khi duyệt) — việc này sửa code nên **không làm trong T-340**, chờ LEAD.
- Không có commit mang mã `D17`, `D24` trong lịch sử BE từ 15/12 (grep thông điệp commit). Nếu hai việc này có đổi Java chưa commit thì chưa được quét.
- T-315 chỉ cần gom bảng mục 1; chạy lại quét nếu có commit Java mới sau `b297930d7` (lưu ý T-311 đang có tệp mới `QdxhChiCucParentDecisionRequiredTest.java` chưa commit).

