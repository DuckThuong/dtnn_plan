# T-286 — D8 + D47: bằng chứng vòng 2 (15/12/2026)

## Commit (nhánh thuongtd6/feat/update-qlnh, CHƯA push)
| Repo | Hash | Nội dung |
|---|---|---|
| BE | 3056cb25d | `[D8]` chặn Gửi duyệt/Duyệt/Kết thúc theo serial chỉ khi phiếu có mặt hàng cờ MANAGE_SERIAL; trạng thái KhongApDung |
| BE | **bdc50ba67** (mới) | `[D8]` tách `nextProgress` khỏi ternary lồng (Sonar S3358 mới do 3056cb25d) |
| FE | 372f3a93 | `[D8]` mặt hàng không serial hiện "Không áp dụng" (NHVK, danh sách, cây) |
| FE | **f92393fb** (mới) | `[D8]` node Nhập hàng vào kho vẫn in đậm khi mọi NHVK là Không áp dụng (giữ 183d40f5) — E2E phát hiện 372f3a93 đã tắt in đậm ca này |
| FE | db2c5ea9 | `[D47]` bỏ badge gộp node Nhập hàng vào kho, giữ tô đậm + tự mở 1 PNK |

Hai commit sửa thêm không gộp (squash) vào commit gốc vì trên nhánh đã có commit của việc khác nằm sau (BE ccdce293f…6c98a4bb3,
FE bb59c438). Cần gộp trước khi push thì làm lúc rebase.

## AC-3 — test
| Hạng mục | Lệnh | Kết quả |
|---|---|---|
| BE cả module | `gradlew :config-engine-service:test --no-daemon --rerun-tasks` (`be-test.log`, BUILD SUCCESSFUL 11m44s) | XML 11:19:47: **433 suite · 3298 test · 0 failures · 0 errors · 69 skipped**. compileJava của module chạy sau khi đã sửa nguồn (11:13:18), tức gồm cả bdc50ba67. XML cả module sau đó bị lần chạy khác trên máy ghi đè, nên không còn bản sao |
| BE nhóm serial / cây / Kết thúc trên HEAD bdc50ba67 | `--tests '*Serial*' '*ExecutionStatus*' '*DecisionTree*' '*DocHeaderExportStatusHeader*'` (`be-test-serial.log`, XML sao ở `be-xml/`) | **35 suite · 294 test · 0 / 0 / 0** |
| FE tsc | `tsc -p projects/dtnn/tsconfig.app.json --noEmit` + `tsconfig.spec.json` | exit 0 / 0 (chạy lại app sau f92393fb: 0) |
| FE Karma full | `ng test dtnn --watch=false --karma-config=projects/dtnn/karma.ci.conf.js` (`karma-full.log`, HEAD 372f3a93 + bb59c438) | **TOTAL: 3 FAILED, 7135 SUCCESS**. 3 ca lỗi đều nằm ngoài tệp D8/D47: `DynamicParamFieldComponent — dropdown dạng lưới … WH_LEVEL` (lỗi có sẵn, Brain gotcha `dynamic-param-field.component.spec.ts:245`), `ProcessContextFacade — … chú giải hover = DESCRIPTION …`, `ProcessContextFacade — … cặp chưa map quy trình ⇒ cảnh báo tên mục menu` |
| FE Karma sau f92393fb | process-tree/** + PM-2064 workspace (`karma-process-tree.log`) | **TOTAL: 240 SUCCESS** |
| FE Karma regression | xem mục Regression (`karma-regression.log`) | **TOTAL: 556 SUCCESS** |
| biome | `biome lint --diagnostic-level=error` các tệp đổi | 0 lỗi (chi tiết ở `sonar.md`) |
| Sonar tĩnh | `sonar.md` | 1 issue mới (S3358) → đã sửa ở bdc50ba67; quét lại: 0 issue mới |

## AC-1 / AC-2 — E2E local
Môi trường: BE local `config-engine-service` cổng 8114 (bootRun từ HEAD bdc50ba67, `bootrun-8114.log`). FE local `ng serve` cổng
4400 (HEAD f92393fb), proxy `proxy.t286.json`: `/config-engine|import|export/api` đi BE local, phần còn lại đi DEV. DB DEV.
Tài khoản DTNN_ADMIN. Script: `scripts/t286-e2e.js` (đăng nhập form; không ghi token/mật khẩu ra tệp).

### Ca hàng KHÔNG cờ serial — giao diện (chế độ chỉ đọc, `e2e/ui.json`, chặn mọi request ghi: blocked = [])
QĐ 18483 (E2E1114R2-VT-vt-khac2), nhánh DTNN KV I có đúng 1 PNK: 18542 `PNK/1854/2026/CC-HN` (Dự thảo, hàng 26 "Nhà bạt cứu
sinh", MANAGE_SERIAL=0); NHVK 18543 (DOC_ATTR lưu `HoanThanh` từ trước).
| Kiểm | Kết quả | Ảnh |
|---|---|---|
| API cây `GET /business-minutes/18483/decision-tree` | NHVK `voucherNo=PNK/1854/2026/CC-HN`, `progressStatus=KhongApDung` | |
| API `import-serial/vouchers` | `serialApplicable=false` | |
| D47: node "Nhập hàng vào kho" `chi-cuc-1-sp_NHVK` | text chỉ có "8 / Nhập hàng vào kho", **không badge gộp**; item có class `is-doc-filled` (in đậm); vòng tròn `pending` | `e2e/1-cay-node-nhvk.png` |
| Bấm node → tự mở 1 PNK (PM-2064) | URL `create?docCode=NHVK&treeNode=chi-cuc-1-sp_NHVK…&treeRoot=18483`, màn hiện PNK/1854/2026/CC-HN, không có "Chưa chọn phiếu" | `e2e/2-nhvk-tu-mo-1-pnk.png` |
| D8: badge màn NHVK | **"Không áp dụng"** cạnh tiêu đề "Nhập hàng vào kho" | `e2e/2-nhvk-tu-mo-1-pnk.png` |

Lần chạy đầu (trước f92393fb), item này KHÔNG có class `is-doc-filled`: commit 372f3a93 đã tắt in đậm khi mọi NHVK là
KhongApDung. Như vậy trái với AC-2 / 183d40f5, nên tôi sửa ở f92393fb và đổi spec `nhvk-node-dam` thành `filled === true`.

### Ca hàng KHÔNG cờ serial — Gửi duyệt (`e2e/submit-38000.json`)
PNK 38000 `PNK/11347/2026/CC-HN` (Dự thảo, hàng 25 "Phao tròn cứu sinh", MANAGE_SERIAL=0); NHVK 38001 đã nhập 1/2 serial,
DOC_ATTR lưu `DangNhap`. Luật `SUBMIT_BLOCK_SERIAL_INCOMPLETE` = 1 trên DEV.
Gọi cùng một yêu cầu `PUT /business-minutes/38000/submit {"signSubmitMode":"INTERNAL"}`:
| BE | HTTP | Câu trả về |
|---|---|---|
| DEV 10.15.24.72:8001 (code cũ, chưa có D8) | 400 | "Goods receipt PNK/11347/2026/CC-HN cannot be submitted: 1 / 2 serials entered. Enter all serials, then submit again." → **bị chặn serial** |
| Local 8114 (code D8) | 400 | `APPROVAL_METHOD_NOT_ALLOWED` "Signing method is not allowed for this document." → **qua được luật serial** |

Thứ tự trong `DocHeaderServiceImpl.submit`: `validateStoredForSubmit` (dòng 1378, gồm `requireSerialCompleteForSubmit`
ở dòng 1595) chạy TRƯỚC khi chọn hình thức ký (dòng 1443–1453). Nghĩa là local đã qua kiểm serial và chỉ dừng ở bước hình thức ký
(ca này tôi cố ý gửi INTERNAL tối thiểu để không ghi DB). Kiểm DB sau khi gọi: 38000 vẫn `DuThao`, `UPDATED_AT` null → không ghi gì.

### Ca hàng KHÔNG cờ serial — Kết thúc nhập hàng (`e2e/tree-30421.json`)
Luật `FINISH_BLOCK_SERIAL_IN_PROGRESS` (`DocExecutionStatusService.requireNoOpenDocs`) chặn khi `serialProgress.statusOf(NHVK)
== DangNhap`; `statusOf` → `status()` (chính hàm D8 sửa) cũng là giá trị cây trả về. Cây QĐ 30421 (nhánh của PNK 38000):
| NHVK | DEV code cũ | Local code D8 |
|---|---|---|
| 37992 NHVK/0057 (PNK/11345) | DangNhap | **KhongApDung** |
| 37999 NHVK/0058 (PNK/11346) | HuyTheoPhieu | HuyTheoPhieu |
| 38001 NHVK/0059 (PNK/11347) | DangNhap | **KhongApDung** |
⇒ Với code D8, nhánh này không còn NHVK nào ở trạng thái DangNhap nên luật serial của Kết thúc không chặn. Tôi KHÔNG bấm Kết thúc
thật: nhánh còn PNK Dự thảo nên `FINISH_BLOCK_DRAFT` sẽ chặn trước, và nếu qua được thì Kết thúc sẽ ghi DEV. Nhánh serial của
Kết thúc được phủ bằng unit test `DocExecutionStatusFinishRulesTest` (16/0/0) và `DocExecutionStatusServiceFinishTest` (10/0/0).

### Ca hàng CÓ cờ serial — phủ bằng unit
Trên DEV không có PNK nào nằm trong nhánh mà có mặt hàng mang cờ. Câu SELECT đã chạy:
```sql
SELECT COUNT(*) total, SUM(CASE WHEN COALESCE(MANAGE_SERIAL,0)=1 THEN 1 ELSE 0 END) FROM GOODS;   -- 88 / 8
-- 8 mã có cờ: 63, 129, 131, 133, 1167, 40, 1422, 1424
SELECT h.DOC_HEADER_ID, h.DOC_NO, h.DOC_TYPE_CODE, h.APPROVAL_STATUS, h.STATUS, h.BRANCH_KEY
FROM DOC_HEADER h
WHERE h.DOC_HEADER_ID IN (SELECT DISTINCT DOC_HEADER_ID FROM DOC_GRID_ATTR
                          WHERE FIELD_KEY='GOODS_ID' AND VALUE IN ('63','129','131','133','1167','40','1422','1424'))
  AND h.DOC_TYPE_CODE IN ('PNK','NHVK','QDNH','LNK');
-- 2 dòng: 33255 SEED-XHCL26-PNK-VT (PNK, DaDuyet, hàng 1167, BRANCH_KEY = NULL, không có NHVK) và 33254 (QDNH gốc)
```
PNK duy nhất có hàng mang cờ không nằm dưới nhánh nào, không có NHVK, và đã DaDuyet. Không có dữ liệu để chạy Gửi duyệt / Kết thúc.
Unit `DocImportSerialRulesTest.AC1_serialBlocksOnlyReceiptsWithASerialManagedGoodsAndOthersAreNotApplicable` phủ ca này:
phiếu có hàng mang cờ vẫn bị chặn, phiếu không cờ không bị chặn và nhận KhongApDung (18/0/0). Kèm theo đó, đối chiếu DEV (code cũ)
ở trên cho thấy câu chặn serial vẫn còn nguyên khi hàng được coi là áp dụng.

## Regression PM-2065 / 2066 / 2059 / 2039 (+ PM-2064)
Phủ bằng spec/test, không chạy tay UI. Tất cả đều xanh trên HEAD FE f92393fb / BE bdc50ba67.
| Ticket | Luồng | Spec / test | Kết quả |
|---|---|---|---|
| PM-2064 | tự mở 1 PNK, node NHVK | `import-tree.store.peer-roots-nhvk.spec.ts`, `dynamic-document-workspace-single-pnk-auto-open.spec.ts`, `dynamic-document-workspace-tree-root-url.spec.ts`, `import-tree.store.nhvk-node-dam.spec.ts` | xanh (trong 240 SUCCESS và 556 SUCCESS) + E2E ở trên |
| PM-2065 | danh sách Nhập hàng vào kho (cột / xuất) | FE `document-list/**/*.spec.ts`, `serial-progress-badge.util.spec.ts`; BE `DocHeaderExportStatusHeaderTest` (3/0/0), `DocImportSerialControllerTest` (4/0/0) | xanh |
| PM-2066 | NHVK theo PNK Dự thảo, cây | `import-tree.store.*.spec.ts` (process-tree/**), `dynamic-document-workspace-serial-lock.spec.ts`, `-serial-scope.spec.ts`; BE `DocImportSerialRulesTest` (18/0/0), `DocDecisionTreeService*Test` (92/0/0) | xanh |
| PM-2059 | nhập serial từ Excel mẫu | `grid-import-child.util.spec.ts`, `dynamic-document-workspace-serial-inline-error.spec.ts`; BE `DocSerialImportValidatorTest` (7/0/0), `DocGridSerialExportTest` (2/0/0) | xanh |
| PM-2039 | màn NHVK / nhập serial | `serial-entry-total.util.spec.ts`, `serial-gate.util.spec.ts`, `serial-picker*.spec.ts`, `dynamic-document-workspace-lot-serial.spec.ts`; BE `DocGridSerialInStockTest` (7/0/0) | xanh |
Nhóm FE (`karma-regression.log`): process-tree/**, document-dynamic/**/*serial*, single-pnk-auto-open, tree-root-url,
grid-import-child, document-list/**, import-serial/** → **TOTAL: 556 SUCCESS**.
[Inference] Cách ghép ticket với luồng ở bảng trên dựa vào tên tệp bằng chứng trong `plans/verify-261214/PM-*` (tôi không đọc lại
nội dung Jira); spec được chọn theo luồng serial chứ không theo mã ticket. Chỉ PM-2064, PM-2065, PM-2059 có mã ticket ghi ngay trong spec/test.

## Tồn
- Cột serial ở danh sách chờ BA B7: không làm (theo brief).
- Chưa chạy được Sonar server / Quality Gate.
