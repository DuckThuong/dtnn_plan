# T-288 (D4) — Bằng chứng vòng 2 (15/12/2026, sau khi LEAD trả lại)

Script: `plans/verify-261214/scripts/t288-e2e-dev.js` — gọi web/BE **DEV** (10.15.24.72:8095, gateway `/config-engine/api`).
Token: **đăng nhập SSO thật** qua trang web DEV bằng Chrome headless (cùng cách `tools/dev-sql-runner/dev-login.js`, nhưng nhận tài khoản theo TÊN biến `<PREFIX>_USER/_PASSWORD` trong bi-mat.env). KHÔNG dùng admin-cli. Không in/ghi token, mật khẩu.
Kết quả thô: `plans/verify-261214/T-288/dev/*.json|png`.

Cấu hình DEV đã có (tra Oracle DTNN_BUSINESS):

| Luật | Loại | Ô | SORT | APPLY_WHEN | RULE_PARAM |
|---|---|---|---|---|---|
| 14222 | BBDC | 34456 | 33 | `DIRECTION='IMPORT' AND METHOD NOT IN ('NHAP_DCNB','NHAP_DCGCC')` | `{"skipSubmitSigning":true}` |
| 14221 | BBGN | 27673 | 931 | như trên | `{"skipSubmitSigning":true}` |
| 12488 / 10445 | BBDC / BBGN | | 25 / 96 | `... METHOD IN ('NHAP_DCNB','NHAP_DCGCC')` | `{"submitSignPin":true}` (ĐCNB giữ PIN — không đổi) |

## AC-1 — hình thức khác

### Tạo Dự thảo mới bằng script: KHÔNG tạo được (dữ liệu DEV)
`node t288-e2e-dev.js CREATE` (SSO luong_chicuc3 / thukho_kv3), POST `/business-minutes/create`:

| Ca | Nguồn | HTTP | Lý do |
|---|---|---|---|
| BBDC CLKK_DK | 38030 | 400 | lần 1: "Đã có BBDC/0003/2026/CC-KV3 còn hiệu lực cho bộ này" (UNIQUE_SCOPED CONTRACT_GOODS_ID+RECEIVER_WAREHOUSE_ID); lần 2 (đổi CONTRACT_GOODS_ID): "Decision 398/QĐ-CDTNN has finished execution" |
| BBGN CLKK_DK | 38033 | 400 | "Đã có BBGN/0013/2026/CC-KV3 còn hiệu lực cho bộ này" (UNIQUE_SCOPED WAREHOUSE_ID+CONTRACT_NO) |
| BBDC NHAP_KHAC | 38131 (QĐ 20/QĐ-CC-KV3) | 400 | "Tên hàng … does not match the source data for Số hợp đồng + Tên hàng" — hợp đồng TEST1_391 chỉ có 1 dòng hàng (field-options CONTRACT_GOODS_ID trả đúng 1 giá trị 4510) và dòng đó đã có BBDC 38131 |

⇒ Không ghi dòng nào vào `tao-moi.tsv` (không tạo được bản ghi mới trong vòng này).

### BBĐC hình thức khác — 38131 `BBDC/0004/2026/CC-KV3` (NHAP_KHAC, quy trình NHAP_LTM_KHAC v40)
[Unverified] Ai bấm Gửi duyệt bản này: tôi không xác minh được (DB ghi `UPDATED_BY=thukho_kv3`, tạo 12:10:23, Gửi duyệt 12:11:04, tức SAU khi luật 14222 có hiệu lực lúc 11:56:08). Tôi chỉ ĐỌC lại trạng thái:

| Mục | Giá trị | Nguồn |
|---|---|---|
| Trạng thái trước | Dự thảo (bản tạo 12:10:23) | DOC_HEADER.CREATED_AT |
| Trạng thái sau | **ChoDuyet**, `SIGN_SUBMIT_MODE=INTERNAL` | DOC_HEADER + GET `/business-minutes/38131` (SSO thukho_kv3) |
| DOC_SIGNATURE | **0 dòng** (không có chữ ký người lập) | Oracle |
| Bước đang mở | **1 bước**: `BBDC_k1` "ĐẠI DIỆN BÊN NHẬN", người duyệt **thukho_kv3** (tạo 12:11:03) | DTNN_BUSINESS.ACT_RU_TASK / ACT_HI_TASKINST |
| Khối bên giao | `BBDC_k2` vai DELIVERER — "nobody holds role DELIVERER", `editable=false`, `skipNoAccount=true` ⇒ bỏ qua (#16) | GET `/signer-plan` → `dev/api-ac1-bbdc-khac.json` |

### BBGN hình thức khác — 38133 `BBGN/0014/2026/CC-KV3` (NHAP_KHAC, Dự thảo, ghi chú "T-288 E2E D4"): **CHẶN — Gửi duyệt không đi được**
`node t288-e2e-dev.js UI ac1-bbgn-khac dry` (SSO thukho_kv3, chặn mọi ghi) — ảnh `dev/ui-ac1-bbgn-khac-d-*.png`:
1. Bấm **Gửi duyệt** → popup "Hình thức trình ký" (Trong hệ thống / Bên ngoài) — **không có popup PIN**.
2. Xác nhận → popup **Người ký**: `1 BÊN NHẬN BÀN GIAO — Thủ kho chi cục 3 (chân cố định)` · `2 BÊN BÀN GIAO — Chọn người ký — "Chưa tìm được người ký theo vai — cần chọn"`; bấm Xác nhận ⇒ **"Bước ký 'BÊN BÀN GIAO' chưa có người giữ vai — không gửi duyệt được."**
3. signer-plan: `BBGN_k2` vai **PRESERV_TECH**, `scopeLevel=SITE`, `editable=true`, lỗi "nobody holds role PRESERV_TECH at level SITE for unit 92,273".

Nguyên nhân (đọc BPMN trong repo `category-service/src/main/resources/db/nhap-hang-md-20261021/workflows/`):

| BPMN | BBDC_k2 | BBGN_k2 |
|---|---|---|
| NHAP_LTM_KHAC / CLKK_DK / DTHAU / TTIEP | DELIVERER (SITE) | **PRESERV_TECH (SITE, orgField=DELIVERER_WAREHOUSE_ID)** — giống ĐCNB |
| NHAP_LTM_CLKK_CUC | — | **PRESERV_TECH** |
| NHAP_VT_KHAC / VT_DTHAU | DELIVERER | DELIVERER |
| NHAP_LTM_DCNB | | PRESERV_TECH (đúng — bên giao là điểm kho đi) |

Docs `bien-ban-giao-nhan.md:5,140,183`: hình thức khác bên bàn giao là **nhà cung cấp** (không có tài khoản) ⇒ bỏ qua, bên nhận là cấp Chờ duyệt duy nhất. Với BPMN LTM hiện tại:
- điểm kho KHÔNG có người vai PRESERV_TECH ⇒ FE chặn Gửi duyệt (như trên);
- [Inference] điểm kho CÓ người vai PRESERV_TECH ⇒ chuỗi có 2 cấp Chờ duyệt (bên nhận + "bên giao" nội bộ) ⇒ trái AC-1.
⇒ Cần sửa BPMN (BBGN_k2 → DELIVERER, bỏ orgField) cho 5 quy trình LTM hình thức khác, deploy thủ công — **đang hỏi LEAD**.

### Sửa BPMN theo LEAD chọn (1) — commit `f149d3681` (chưa deploy, chờ LEAD)
`BBGN_k2` "BÊN BÀN GIAO": `signRole PRESERV_TECH → DELIVERER`, bỏ `orgField DELIVERER_WAREHOUSE_ID`, giữ `scopeLevel SITE` (giống BBDC_k2 cùng tệp và NHAP_VT_KHAC). KHÔNG đụng NHAP_LTM_DCNB / NHAP_LTM_DCGCC / NHAP_VT_DCNB.

| processKey (= originalKey, sửa quy trình có sẵn) | Tệp | Bản đang chạy DEV trước deploy |
|---|---|---|
| NHAP_LTM_KHAC | workflows/NHAP_LTM_KHAC.bpmn | v40 |
| NHAP_LTM_CLKK_DK | workflows/NHAP_LTM_CLKK_DK.bpmn | v49 |
| NHAP_LTM_DTHAU | workflows/NHAP_LTM_DTHAU.bpmn | v56 |
| NHAP_LTM_TTIEP | workflows/NHAP_LTM_TTIEP.bpmn | v41 |
| NHAP_LTM_CLKK_CUC | workflows/NHAP_LTM_CLKK_CUC.bpmn | v29 |

Thư mục: `category-service/src/main/resources/db/nhap-hang-md-20261021/workflows/`. ROLLBACK: deploy lại tệp ở commit cha `fbc8a59b7` (hoặc `git revert f149d3681` rồi deploy). Sau deploy: E2E BBGN 38133 + regression ĐCNB trên QĐ 15/QĐ-CC-KV3 (37675), dấu E2E-261215.

## AC-2 — ĐCNB (regression PM-1990/1947/1988)
- Luật 14221/14222 có APPLY_WHEN loại trừ `NHAP_DCNB`,`NHAP_DCGCC`; luật `submitSignPin` 12488/10445 chỉ áp ĐCNB/ĐCGCC — không đổi.
- Lịch sử DEV (trước D4): 37512 BBGN ĐCNB — `BBGN_k1 thukho_kv3 SIGNED 12-10 09:54` (ký lúc Gửi duyệt) → `BBGN_k2 luong_thuky 09:55`; 37537 BBDC ĐCNB — `BBDC_k1 thukho_kv3 SIGNED 12-10 11:03` → `BBDC_k2 luong_thuky 11:04`.
- Unit: `DocTypePolicyServiceImplTest#ac1SkipSubmitSigningOnlyForOtherImportMethodsAndAc2DcnbDcgccUnchanged` (ĐCNB/ĐCGCC ⇒ skipSubmitSigning=false), `ApprovalEngineTest#signCreatorBlockOnlyKhoiCuaNguoiLapVanKyLucGuiDuyet` (không bật cờ ⇒ người lập ký như cũ).
- **E2E Gửi duyệt ĐCNB trên DEV: CHƯA CHẠY ĐƯỢC.** Mọi Dự thảo ĐCNB KV3 (37493, 37457, 37417, 37396) đều `STATUS=0` (đã xoá) ⇒ `submit-channel` 400 "Document not found", nút Gửi duyệt không mở popup. Bộ QĐ 03 (37537/37512) đã có BBĐC/BBGN Đã duyệt (luật duy nhất theo bộ). Bộ QĐ 15/QĐ-CC-KV3 (37675, có PNK Đã duyệt) chưa có BBGN/BBĐC — lập được nhưng cần dựng đủ dữ liệu ĐCNB (hợp đồng/điểm kho đi/hàng) — hỏi LEAD.

## Sau khi deploy BPMN (LEAD deploy 13:30: NHAP_LTM_KHAC v41, CLKK_DK v50, DTHAU v57, TTIEP v42, CLKK_CUC v30) — 15/12 14:05–14:30

### AC-1 BBGN 38133 — lần 1 qua web DEV (FE bản cũ): VẪN HỎI PIN ⇒ tìm ra lỗi, đã sửa
`node t288-e2e-dev.js UI ac1-bbgn-khac write` (SSO thukho_kv3) — ảnh `dev/ui-ac1-bbgn-khac-w-*.png`, log `dev/ui-ac1-bbgn-khac-write.json`:
1. Hình thức trình ký → Trong hệ thống → cảnh báo "Vai trò ký Bên bàn giao không có tài khoản ký số… bỏ qua chân Bên bàn giao" (BPMN v41 đã nhận DELIVERER).
2. Popup Người ký: `1 BÊN NHẬN BÀN GIAO — Thủ kho chi cục 3` · `2 BÊN BÀN GIAO (không có tài khoản ký số)`.
3. **Popup "Gửi duyệt — Ký số" hỏi PIN** (`pinAsked=true`) ⇒ trái AC-1. Script không nhập PIN nên chưa gửi (chỉ ghi `PUT /38133/signers`). DB lúc đó: `DuThao`, DOC_SIGNATURE 0 dòng.

Nguyên nhân (đã kiểm):
| Kiểm | Kết quả | Nguồn |
|---|---|---|
| `GET /business-minutes/render?code=BBGN&id=38133` | `skipSubmitSigning:false`, vì `DocFormRenderService.skipSubmitSigning` gọi `signerRules(code, Map.of())`: ngữ cảnh rỗng nên APPLY_WHEN `DIRECTION='IMPORT' AND METHOD NOT IN (…)` không khớp | `dev/render-38133-truoc-sua.json` |
| FE có đọc `skipSubmitSigning` không | **Không** (grep fe-angular: 0 chỗ dùng) | |
| Vì sao vẫn hỏi PIN | render trả về luật `{"submitSignPin":true}` sort 96, APPLY_WHEN `… METHOD IN ('NHAP_DCNB','NHAP_DCGCC')`. FE `qualitySubmitSignPinApplies` **không xét APPLY_WHEN**, nên luật dành cho ĐCNB vẫn bật PIN cho NHAP_KHAC | `quality-vt-policy.util.ts:33` (trước sửa) |

Sửa (commit [D4], chưa push):
- BE `d5ff6a008`: render dùng `signerRules(docHeader)`, tức ngữ cảnh thật của chứng từ (giống engine lúc Gửi duyệt); bản chưa lưu giữ ngữ cảnh rỗng. Thêm test `DocFormRenderServiceSkipSubmitSigningTest` (NHAP_KHAC ⇒ true, NHAP_DCNB ⇒ false).
- FE `ecaf4615`: `qualitySubmitSignPinApplies(doc, fallbackCtx?)` xét APPLY_WHEN theo `direction`/`method` của bản ghi render; bản chưa lưu thì dùng ngữ cảnh luồng (`policyContextValues()`); không có ngữ cảnh thì giữ cách cũ. 11 luật `submitSignPin` đang bật trên DEV chỉ dùng `DIRECTION`/`METHOD` (hoặc rỗng) trong APPLY_WHEN (tra DOC_FIELD_RULE), nên các chứng từ khác không đổi.

### AC-1 BBGN 38133 — Gửi duyệt thật qua API BE DEV (không PIN): ĐẠT
Web DEV đang chạy FE bản cũ (chưa build `ecaf4615`) nên em Gửi duyệt bằng `node t288-e2e-dev.js SUBMIT ac1-bbgn-khac` (SSO thukho_kv3, `PUT /business-minutes/38133/submit {signSubmitMode:INTERNAL}`, **không gửi PIN**), tức đúng request mà FE đã sửa sẽ gửi. Kết quả ở `dev/submit-ac1-bbgn-khac.json` và `dev/api-ac1-bbgn-khac.json`.

| Mục | Giá trị | Nguồn |
|---|---|---|
| HTTP | 200, `ChoDuyet` | submit-ac1-bbgn-khac.json |
| DOC_HEADER | `ChoDuyet`, `SIGN_SUBMIT_MODE=INTERNAL`, `UPDATED_BY=thukho_kv3` 14:21:20 | Oracle |
| DOC_SIGNATURE | **0 dòng**: người lập không ký | Oracle |
| Instance | **mới** `1fcdfe2a…` trên **NHAP_LTM_KHAC:41** (bản đã deploy) | ACT_HI_PROCINST |
| Instance cũ | `0d3b6800…` khởi tạo 12/12 12:22:40 trên **NHAP_LTM_KHAC:40** (bản trước deploy) và kết thúc ngay (START=END); không dùng lại | ACT_HI_PROCINST |
| Bước Chờ duyệt | **1 bước duy nhất** `BBGN_k1` "BÊN NHẬN BÀN GIAO", người duyệt thukho_kv3 (mở 14:21:19) | ACT_RU_TASK / ACT_HI_TASKINST |
| Khối bên giao | `BBGN_k2` vai **DELIVERER** SITE: "nobody holds role DELIVERER", không có task, được bỏ qua | signer-plan |

### AC-2 regression ĐCNB — dựng mới trên QĐ 15/QĐ-CC-KV3 (37675, hàng VT): ĐẠT
Tạo bằng `node t288-e2e-dev.js CREATE ac2-bbgn-dcnb15|ac2-bbdc-dcnb15` (SSO thukho_kv3). Dòng lưới lấy từ nguồn của lưới (`POST /grid-rows`, BE không nhận dòng gõ tay); liên kết QĐ 37675; ghi chú `E2E-261215 T-288 (nguồn …)`. Đã ghi **2 dòng vào `tao-moi.tsv`**.
Gửi duyệt qua web DEV: `UI <ca> write`, PIN thử của DEV nhập qua biến môi trường, không ghi vào tệp. Ảnh `dev/ui-ac2-*-dcnb15-w-*.png`.

| Bản | Quy trình | Popup | DOC_SIGNATURE sau Gửi duyệt | Bước |
|---|---|---|---|---|
| 38145 `BBGN/0015/2026/CC-KV3` | NHAP_VT_DCNB:29 | Hình thức → Người ký (1 Bên nhận thukho_kv3, 2 Bên giao Luong thư ký) → **"Gửi duyệt — Ký số" hỏi PIN** → "Gửi duyệt thành công." | `BBGN_k1 SIGNED thukho_kv3 14:25:47` | k1 xong 14:25:47 → **`BBGN_k2` luong_thuky Chờ duyệt** |
| 38146 `BBDC/0005/2026/CC-KV3` | NHAP_VT_DCNB:29 | Hình thức → Chọn người ký → **"Gửi duyệt — Ký số khối Đại diện bên nhận" hỏi PIN** → "Gửi duyệt thành công." | `BBDC_k1 SIGNED thukho_kv3 14:28:00` | k1 xong 14:28:00 → **`BBDC_k2` luong_thuky Chờ duyệt** |

⇒ ĐCNB không đổi: vẫn hỏi PIN, người lập ký khối của mình, sau đó lên cấp kế tiếp (PM-1990/1947/1988).

### Test sau sửa
- BE `gradlew :config-engine-service:test --tests "*DocFormRenderService*" --tests "*DocTypePolicyServiceImplTest" --tests "*DocApprovalEngineAdapter*"`: xml **15 lớp, 126 test, 0 failure, 0 error** (gồm `DocFormRenderServiceSkipSubmitSigningTest` 2/0, `DocTypePolicyServiceImplTest` 59/0). Log `T-288/gradle-render-skip.log`.
- FE `ng test dtnn --include quality-document-policy.util.spec.ts`: **106/106 SUCCESS** (gồm 3 ca D4 mới). Log `T-288/fe-test-pin.log`. Lint (husky pre-commit) chỉ có cảnh báo, không có lỗi.
- [Unverified] E2E giao diện với FE `ecaf4615` (không hỏi PIN cho 38133): chưa chạy được vì web DEV chưa build bản FE mới; phần này hiện chỉ được phủ bằng unit test FE và lần Gửi duyệt qua API ở trên.

## (Cũ) Còn chặn (15/12 12:42, tra ACT_RE_PROCDEF DEV) — đã giải quyết ở mục trên
- 5 quy trình LTM vẫn ở bản cũ (KHAC v40, CLKK_DK v49, DTHAU v56, TTIEP v41, CLKK_CUC v29) ⇒ BPMN `f149d3681` **chưa deploy** ⇒ AC-1 BBGN (38133) chưa Gửi duyệt được.
- AC-2 E2E ĐCNB: không còn Dự thảo ĐCNB sống trên DEV; 37537/37512 đã Đã duyệt (không Gửi duyệt lại được) ⇒ cần LEAD chỉ bộ dữ liệu ĐCNB mới.
- Sau khi LEAD deploy: chạy `node t288-e2e-dev.js UI ac1-bbgn-khac` (bỏ `dry`) và ghi dòng E2E-261215 vào `tao-moi.tsv`.

## AC-3
- Test full (đọc xml `build/test-results/test`, HEAD `fbc8a59b7`):
  - `config-engine-service`: **433 lớp, 3299 test, 0 failure, 0 error, 69 skipped** (xml 12:30:19; lần chạy `gradlew :config-engine-service:test :library:lib-approval:test` của tôi báo task config-engine up-to-date ⇒ cùng đầu vào).
  - `library:lib-approval`: **30 lớp, 408 test, 0 failure, 0 error, 0 skipped** (chạy 12:31:10).
  - 2 ca D4: `DocTypePolicyServiceImplTest` 59/0 (ac1… 0.021s), `ApprovalEngineTest` 40/0 (ac1… 0.001s).
  - Log: `T-288/gradle-test-full.log`.
- Sonar tĩnh (`docs/security/t-103/scan.js` + `stmt.js`, phạm vi `T-288/sonar-scope.txt` = 2 tệp test đã sửa): scan 38 phát hiện, toàn bộ `java:S1192` (chuỗi lặp) có dòng gốc ở commit cũ (5da0ac65, ea7a89b1, 3a49c3d1, 4c6623e6, fddbf885); **0 phát hiện trên dòng thêm của 6d103e86**; dòng thêm góp thêm lượt lặp cho literal sẵn có ("CUSTOM", "IMPORT", "thukho.nhakhoa2"…). stmt.js (S3358/S1602): 0. Rà tay dòng thêm: S112 (không ném Exception chung) 0 · S1168 (không trả null mảng/collection) 0 · S2259 (không deref null) 0 · S3776 (độ phức tạp nhận thức: 1 vòng for) đạt.
  - **Quality Gate: CHƯA KIỂM ĐƯỢC** (không có SonarQube server).
- BPMN `f149d3681`: `bpm-service` `PktclDelivererStepTest` (test duy nhất đọc 5 tệp BPMN này) 2/0 lỗi (xml 15/12 12:41) — log `T-288/gradle-bpm-pktcl.log`.
- Commit vòng 2: BE `d5ff6a008` (render skipSubmitSigning), FE `ecaf4615` (submitSignPin xét APPLY_WHEN). Chưa push.
- Commit: `f149d3681` (BPMN, [D4], LEAD đã vá tương đương trên bản DEV), `6d103e866` (test + script, [D4]), `fbc8a59b7` (LEAD sửa SORT_ORDER script, đã chạy DEV). Chưa push.
