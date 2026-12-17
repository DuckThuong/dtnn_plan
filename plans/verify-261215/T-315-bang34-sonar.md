# T-315b — Bảng 3 + Bảng 4 + Sonar tĩnh tổng lô 2 (15/12/2026)

> Lập bởi T-345. Bảng 1 + Bảng 2 ở `plans/verify-261215/T-315-bang12.md` (T-344). Nhánh BE/FE `thuongtd6/feat/update-qlnh`; HEAD BE lúc lập `a65e4bcc2`, HEAD FE `f6fd2a34`; `git status -uno` BE sạch.
> **E2E trong lô 2 là E2E LOCAL** (FE :4400 / BE local nối DB DEV) trừ ca ghi "DEV/API". **Quality Gate Sonar: CHƯA KIỂM ĐƯỢC** (không có kết quả server).
> Cập nhật so với `T-315-bang12.md`: (1) D37 (T-314) đã được duyệt ⇒ quét/rà tay xong và tính vào tổng; (2) quét thêm test D42 của `a65e4bcc2` (T-311 đang `changes_requested` ⇒ tách riêng, không gộp vào tổng đã duyệt).

## Bảng 3 — Còn tồn

| Mã | Nội dung | Nguyên nhân | Việc cần làm |
|---|---|---|---|
| T-308 (D2) | Chưa E2E ca BCKQ ở nhánh Kết thúc **đổi thật** và **không sinh chuông**; 32/32 BCKQ nhánh Kết thúc trên DEV có người được Hủy còn hoạt động (`stillActive`). Dữ liệu E2E chưa hoàn nguyên: DOC_SIGNATURE 26519/26520 + 2 send log `DOC_CANCEL_DELEGATED`. Lỗi `stillActive` trả client "Dữ liệu không hợp lệ." (ghi nhận phụ, ngoài D2). Chưa có số passed/failed riêng của `DocApprovedSignerAdminEndBranchTest` (XML bị ghi đè) | Thiếu dữ liệu DEV: cần khoá/cho nghỉ 1 tài khoản người được Hủy — không tự làm | Có tài khoản khoá thì chạy ca BCKQ nhánh Kết thúc; chạy lại test riêng lấy số; dọn 26519/26520 theo `tao-moi.tsv` |
| T-308 (D2) · script NTF | Script `data-261215-ntf-doc-cancel-delegated(.sql / -ROLLBACK.sql)` (commit `cd800c83f`) — E2E thấy mẫu `templateId=88` (mã tệp `5a6c95fc31c3` theo `T-308/e2e/r3/ket-qua.md`) đang có trên DEV | Chạy cùng đợt E2E | [Unverified] chưa thấy ghi LEAD đã chạy chính thức hay chạy tạm; xác nhận với LEAD |
| T-309 (D26) | E2E upload đi BE DEV (BE local không sinh DOCUMENT_FILE) ⇒ phần Số văn bản = số thẻ trong file đính kèm chỉ chứng minh qua `extApprovalNo` + DB | Môi trường local | Verify trên DEV khi DEV cài BE `9da8c717f` + FE `d42340df` |
| T-310 (V85, D45) | Chưa chụp giao diện / bản in (route `/document-dynamic/menu/NHAP_HANG_QT/37878` 404 trên :4400); chưa tách được năm gốc cây với năm hiện tại (mọi cặp gốc/con DEV đều 2026) | Mới kiểm ở mức cấu hình DB DEV + docx | Chụp form BBXNKL/BBĐC/BBGN/LNK + bản in khi có route/dữ liệu |
| T-307 (D14) → D48 | ĐCNB: Điểm kho vẫn theo view `V_NH_LOCATION_SOURCE`, lệch luật QĐ giao NV | Chờ BA Q3 | Làm chung D9 + D48 khi BA trả lời |
| T-311 (D41) | Script `data-261215-qdxh-don-vi-tiep-nhan-khac` (`0135042ce`) — [Unverified] chưa thấy ghi đã chạy DEV (T-334: chưa chạy; DEV hiện 0 dòng lệch, 165 'Khác'); phần in `DATE_VI → dd/MM/yyyy` (DOC_TEMPLATE_FIELD 11697) | Chờ LEAD chạy; script gộp dữ liệu + cấu hình in | LEAD chạy theo mã tệp; verify bản in sau chạy |
| T-311 (D42) | Script `data-261215-qdxh-chi-cuc-bat-buoc-can-cu` (`a65e4bcc2`) **chưa chạy DEV** nên chưa E2E; `T-311/d42-e2e-result.json` các ca a/b/c đều `pass:false` do 400 "read-only here" (màn khác chặn), chưa chạm luật D42 | Chờ LEAD chạy + dữ liệu QĐ xuất Chi cục Dự thảo | Chạy script rồi lập QĐ xuất Chi cục Dự thảo, bỏ Số QĐ, Lưu ⇒ câu D42. T-311 đang `changes_requested` |
| T-311 (D44) | **LỆCH**: popup xem văn bản QĐ/CV xuất Dự thảo chỉ có Tải file Word / Tải lên / Tải file / In / Đóng / Đính kèm — không có Sửa/Xong; doc 339 không có ô RICHTEXT. Không có commit `[D44]` | Cần quyết định thiết kế | Chờ SA/BA kết luận có thêm Sửa/Xong hay không |
| T-312 (D24, D36) | D24 không có commit (luật đã có DEV, E2E API 400 "Chưa có hàng để kiểm kê"); D36 ca "Chưa thực hiện" DEV không có dữ liệu ⇒ chỉ unit | Không có dữ liệu | E2E D36 khi có CLKK nhánh chưa thực hiện |
| T-313 (D39, D40) | **Chưa có tệp bằng chứng** E2E/Karma trong `plans/`; XML `DocumentManagementSpecificationIT` còn là bản 10/12 (trước `2cc81307c`) | Bằng chứng nằm ở bài nộp, không lưu vào `plans/` | Lấy số từ bài nộp T-313 hoặc chạy lại test + Karma `document-management` |
| T-314 (D37) | (d) Thẻ kho ≥2 đơn giá không tái hiện được; (e) BBGN gốc CV Cục cột "Thời hạn NH": `DEADLINE_DATE` NULL 232/232, không có loại CV cấp Cục ⇒ Lệch/không tái hiện; (a) chỉ khớp gián tiếp (13/13 STOCK_MOVEMENT STOCKTAKE đều âm, chưa có ca thừa thật); ca thiếu Chi cục ở bản in là giả lập; FE `f6fd2a34` chưa có số Karma từ nguồn | DEV không có dữ liệu | Có dữ liệu thì E2E (a), (d), (e); chạy Karma `bin-card-print-dialog` lấy số |
| Số test cả module | Chưa có lần chạy full `:config-engine-service:test` sau `a65e4bcc2`; số 3245/0/69 (14:43) đã gồm thay đổi D2 chưa commit lúc đó; inventory 1514/0/0 là số T-309 (trước D37) | XML `build/test-results` bị ghi đè | Chạy full config-engine + inventory trên HEAD cuối rồi ghi số |
| Dữ liệu E2E DEV lô 2 | 38131/38133 (xoá mềm), STOCK_CARD 2921 (đã về DuThao), DOC_SIGNATURE 26533, DOCUMENT_LINK 32680/32681, DOCUMENT_FILE 33591/33592, DOCUMENT 33570/33571/33574/33575 (12 dòng, `plans/E2E-261215/don-lo2/`) + 26519/26520 (T-308) | Chờ anh OK | Dọn bằng script gộp lô 1+2: `plans/verify-261214/sql/data-261215-don-e2e-lo1-lo2.sql` — mã `c841d0e9cb26`, ROLLBACK `9be78675c116` (T-336, chưa `--execute`) |
| Sonar | 9 S1192 trong test (lô 2 đã duyệt); +3 S1192 của D42 (chưa duyệt); Quality Gate server chưa kiểm; S2259 chưa đọc tay ~495 dòng test D2/D26/D36/D39 (D37, D42 đã đọc tay: sạch) | Không có server SonarQube; [Unverified] server có tính S1192 trên test hay không | Quyết có gom hằng ở 4 tệp test (D2, D39, D37 ×2, D42) không; chạy Sonar server khi có |
| Sonar · dòng cũ | 2 S3358 ngoài lô: `DocApprovedSignerAdmin.java:223` (`3e1383a70`, 10/12), `BinCardServiceImpl.java:347` (`04ea80af8`, 07/11) | Có sẵn trước lô 2 | Báo LEAD, không sửa (ngoài phạm vi) |
| D17 / D24 / D44 | Không có commit mang mã (D17 Khớp từ 14/12; D24 luật có sẵn DEV; D44 Lệch) | Không đổi code | Ghi nhận; D44 chờ quyết |

## Bảng 4 — Thay đổi tài liệu

`docs/business`: **không sửa** (`git status` sạch, nhánh `main`). Tệp script / test / tài liệu lô 2 thêm hoặc sửa (đường dẫn BE `code/backend/config-engine-service/src/main/resources/db/` viết tắt `CE/db/`):

| Tệp | Loại | Việc | Ghi chú |
|---|---|---|---|
| `CE/db/data-261215-bkch-diem-kho-theo-hop-dong(.sql / -ROLLBACK.sql)` | Script DB | T-307 D14 | commit `603a31902`; LEAD đã chạy DEV 15/12 13:43 |
| `CE/db/data-261215-ntf-doc-cancel-delegated(.sql / -ROLLBACK.sql)` | Script DB (mẫu thông báo) | T-308 D2 | commit `cd800c83f`; đã có mẫu trên DEV (templateId 88); trạng thái chạy chính thức [Unverified] |
| `CE/db/update-nhap-hang-261210-clkk-qd-xu-ly.sql` | Script DB (sửa) | T-312 D35 | commit `3c39dd429` (chỉ bỏ comment "chờ BA C1") |
| `CE/db/update-nhap-hang-261215-v85-ma-qhns-an-o(.sql / -ROLLBACK.sql)` | Script DB | T-310 V85 | commit `aeb3e3e94`; đã chạy DEV (kiểm DB `VISIBLE_WHEN=FALSE`) |
| `CE/db/update-nhap-hang-261215-v85-bbdc-nam-kh-goc-cay-khoa(.sql / -ROLLBACK.sql)` | Script DB | T-310 V85 | commit `047c57924`; đã chạy DEV (PLAN_YEAR 34455 READONLY) |
| `CE/db/update-nhap-hang-261215-d45-lnk-them-plan-year(.sql / -ROLLBACK.sql)` | Script DB | T-310 D45 | commit `6c51d02bb`; đã chạy DEV (LNK PLAN_YEAR 35402) |
| `CE/db/data-261215-qdxh-don-vi-tiep-nhan-khac(.sql / -ROLLBACK.sql)`; bản sao **chưa commit** ở `docs/database/` | Script DB | T-311 D41 | commit `0135042ce`; chưa thấy ghi đã chạy DEV |
| `CE/db/data-261215-qdxh-chi-cuc-bat-buoc-can-cu(.sql / -ROLLBACK.sql)` | Script DB | T-311 D42 | commit `a65e4bcc2`; chưa chạy DEV |
| `…/messages/*.properties` | Câu báo BE | — | Lô 2 không có commit sửa tệp messages |
| `code/fe-angular/projects/dtnn/public/translate/vi.json`, `en.json` | Câu báo FE | T-313 D39, D40 | trong `3a40ade5`, `792d652e` |
| Test BE: `DocApprovedSignerAdminEndBranchTest`, `DocBranchCancelLockTest` (D2); `BinCardExternalDocNoTest` (D26); `DocExecutionStatusResolutionBadgeTest` (D36); `DocumentManagementServiceImplTest`, `DocumentManagementSpecificationIT` (D39); `StocktakeSurplusNoIncreaseTest`, `StocktakeDocsRegressionTest` (D37); `QdxhChiCucParentDecisionRequiredTest` (D42) | Test | T-308/309/312/313/314/311 | commit `cd800c83f`, `9da8c717f`, `43c4f8682`, `2cc81307c`, `b297930d7`, `a65e4bcc2` |
| Spec FE: `dynamic-document-workspace.component.spec.ts` (D2 `6ce28268`), `bin-card.facade.spec.ts` + `bin-card-detail.component.spec.ts` (D26 `d42340df`), `import-tree.store.bckq-hang-thua-d35.spec.ts` (D35 `1c6bc7d1`), `import-tree.store.qd-xl-badge-d36.spec.ts` (D36 `fdf9a871`), `document-management-list.component.spec.ts` (D39/D40), `bin-card-print-dialog.component.spec.ts` (D37 `f6fd2a34`) | Test | — | Tách commit riêng, không lẫn tài liệu |
| `plan and other/qlnh-14-12-2026/task-ton-dong-261214.md` | Kế hoạch nội bộ | T-345 | Dòng lô 2 ghi DONE + mục "Đã chuyển ra" lô 2 + mục (E) script chờ chạy; không đưa vào repo code |
| `plans/verify-261215/T-315-bang12.md`, `T-315-bang34-sonar.md` (tệp này) | Báo cáo | T-344, T-345 | Ngoài repo code |
| `plans/verify-261215/T-345/` (`scope.txt`, `scan-raw.json`, `scan.log`, `stmt.log`), `T-315-sonar-truoc/`, `T-340/` | Bằng chứng Sonar | T-340, T-345 | Ngoài repo code |
| `plans/verify-261215/T-3xx/`, `plans/verify-261214/T-311/`, `plans/E2E-261215/`, `plans/T-334/` | Bằng chứng E2E | T-307…T-314 | Ngoài repo code |

## Sonar tĩnh tổng lô 2

**Quality Gate: CHƯA KIỂM ĐƯỢC.** Rà tĩnh heuristic bằng `docs/security/t-103/scan.js` + `stmt.js` + kiểm tay, lọc theo dòng thêm (`git blame --line-porcelain HEAD`, `T-315-sonar-truoc/logs/filter.js`). Mức Critical của S1192 là [Inference] theo quy ước lô 1 (scan.js không xuất mức).

| Mã task | Việc | Commit | Java thêm (main/test) | Thô (B/C/M/m) | Sau rà tay (B/C/M/m) | Ghi chú |
|---|---|---|---|---|---|---|
| T-307 | A67-rà, D14 | 603a31902 | 0 (SQL) | — | — | không có Java |
| T-308 | D2 | cd800c83f | 414 (181/233) | 0/2/0/0 | 0/2/0/0 | S1192 `"tp.moi"` ×7, `"Người cũ nghỉ việc"` ×3 trong `DocApprovedSignerAdminEndBranchTest` |
| T-309 | D26 | 9da8c717f | 53 (1/52) | 0/0/0/0 | 0/0/0/0 | sạch |
| T-310 | V85, D17, D45 | aeb3e3e94, 047c57924, 6c51d02bb | 0 (SQL) | — | — | không có Java; D17 không có commit |
| T-312 | D24, D35, D36 | 3c39dd429 (SQL), 43c4f8682 | 136 (0/136) | 0/0/0/0 | 0/0/0/0 | D24 không có commit |
| T-313 | D39, D40 | 2cc81307c | 137 (63/74) | 0/1/0/0 | 0/1/0/0 | S1192 `"DECISION_KIND"` ×5 trong `DocumentManagementSpecificationIT`; D40 chỉ FE |
| T-314 | D37 | b297930d7 | 350 (0/350) | 0/6/0/0 | 0/6/0/0 | Rà tay: đếm lại đủ 6 S1192 — `"12000"` ×5 (`StocktakeSurplusNoIncreaseTest`), `"Chi cục Hà Nam Ninh"` ×5, `"Điểm kho Nam Định"` ×5, `"${DON_VI}"` ×4, `"${DIEM_KHO}"` ×3, `"12000"` ×4 (`StocktakeDocsRegressionTest`). 1 `.findFirst().orElseThrow()` (dòng 204) nằm trong hàm tra `@Query` bằng reflection, `orElseThrow` tự ném lỗi ⇒ không phải S2259 |
| **Tổng lô 2 đã duyệt** | | 5 commit Java | **1090** (245 main / 845 test) | **0/9/0/0 (9)** | **0/9/0/0 (9)** | cả 9 là S1192 ở tệp test |
| T-311 (chưa duyệt, `changes_requested`) | D41, D42 | 0135042ce (SQL), a65e4bcc2 | 115 (0/115) | 0/3/0/0 | 0/3/0/0 | S1192 `"PARENT_DECISION_NO"` ×4, `"ISSUER_LEVEL"` ×6, `"EXPORT_DIRECTIVE"` ×3 trong `QdxhChiCucParentDecisionRequiredTest` (đếm tay khớp); grep `return null`/`catch`/`.get()`/`orElseThrow`/`System.out`/`Thread.sleep`/`@Disabled` = 0 |
| **Tổng nếu gộp T-311** | | 6 commit Java | **1205** | **0/12/0/0** | **0/12/0/0** | |

- Không có Blocker/Major. S3358, S3776, S112, S1168, S1602, SQL-SINK (S2077) = 0 trên dòng thêm lô 2. S3776 cc lớn nhất method mới: `doSearchAll` 7 (< 15).
- Kiểm tay (grep dòng thêm): `return null`, `new RuntimeException/Exception/Error(`, `.get()` rỗng, `catch (Exception|Throwable)`, `printStackTrace`, `System.out/err`, `TODO/FIXME`, `Thread.sleep`, `@Disabled/@Ignore` = 0 ở các commit đã duyệt cũ; D37 chỉ 1 `orElseThrow` như trên.
- S2259: đã đọc tay `CancelDelegatedNotifier.java` (153 dòng) và main D39/D2/D26 + toàn bộ test D37 + D42; **chưa đọc tay ~495 dòng test của D2/D26/D36/D39** nên không khẳng định hết S2259 ở các tệp đó.
- 39 finding thô nằm ngoài dòng thêm (T-340) bị loại; trong đó 2 S3358 cũ ghi ở Bảng 3.
- Log: `plans/verify-261215/T-315-sonar-truoc/logs/<hash9>/`, `plans/verify-261215/T-340/`, quét D42 ở `plans/verify-261215/T-345/` (lệnh: `NOBLAME=1 node docs/security/t-103/scan.js code/backend T-345/scope.txt T-345/scan-raw.json`; `node docs/security/t-103/stmt.js code/backend T-345/scope.txt` — `stmt.log` rỗng, `scan.log` "files 1 findings 3").
- Giới hạn: FE chỉ có biome/tsc (không thuộc scan.js); lô 2 chưa có số biome FE riêng trong bằng chứng đã đọc.
- Đề xuất (không làm trong T-345, sửa code ngoài phạm vi): gom hằng ở 5 tệp test để sạch tuyệt đối nếu server tính S1192 trên test.
