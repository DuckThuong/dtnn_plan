# Rà v84 phần 2 — nhóm A (13 câu): docs ↔ code FE/BE/DB — T-378 (con của T-375)

Ngày 16/12/2026. Nguồn: `docs/business/docs/nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md` (BA 15/12). Chỉ đọc: không sửa code, docs/business, DB. DB = DEV (`DTNN_BUSINESS`), chỉ SELECT. SIT không kiểm.
Nhãn: **[Đã xác minh]** đã đọc code / truy vấn DB thật · **[Suy luận]** rút từ code, chưa chạy · **[Chưa xác minh]**.
Phạm vi tệp này: 13 câu B1, B4, B5, B7, B8, B9, B10, Q1, Q3, Q4, Q6, Q10, Q11 (13 câu còn lại của T-375 ở tệp nhóm B). Đường dẫn docs rút gọn: `nhk` = `nhap-hang/nhap-hang/quan-ly-nhap-kho/`.

## 1. Bảng tổng hợp (AC-1)

| Câu | Docs (tệp:dòng) | Code / DB (tệp:dòng) | Kết luận | Loại | Task cũ |
|---|---|---|---|---|---|
| B1 | `nhk/nhap-hang-vao-kho.md:96` | FE `dynamic-document-workspace.component.ts:10329-10348`; `grid-import-child.util.ts:52-70`; DB `DOC_TYPE_SECTION` 516 `S04_SERIAL_PART` VISIBLE_WHEN `SERIAL_TYPE='3'` | **Khớp** | Không cần xử lý (đóng Jira PM-2039) | PM-2039 (task-ton-dong:114) |
| B4 | `quyet-dinh/chi-cuc-bb-kk.md:60,:152` | DB luật 14164 (`ACTION_POLICY` minRowsMessages.STOCKTAKE_TEAM) đúng câu nhưng chỉ khi lưới trống; luật 10875–10878 báo câu khác; script `update-nhap-hang-261214-bbkk-to-kiem-ke-thieu-dong.sql:6,37,44` | **Lệch** | Update (DB) hoặc BA-QA Confirmation | — (mới) |
| B5 | `_quy-uoc/quy-uoc-ql-nk.md:151` (BA ghi :120), `0-thiet-ke-tong-quan.md:612` (BA ghi :611) | DB luật 14222 (BBDC) / 14221 (BBGN) `skipSubmitSigning`; `ApprovalEngine.java:148-150,206-208`; test `ApprovalEngineTest.java:78-98` | **Khớp** | Verify E2E (nhỏ) | T-288 (D4) |
| B7 | `nhk/nhap-hang-vao-kho.md:114,:122` | BE `DocSerialProgress.java:56`; FE `document-list.component.ts:203-208,2439-2449`; DB `AP_DOMAIN TYPE='SERIAL_PROGRESS'` chỉ 3 mã (thiếu `KhongApDung`) | **Lệch** (một phần) | Bug (DB seed) | — (mới) |
| B8 | `nhk/nhap-hang-vao-kho.md:97` | FE `dynamic-document-workspace.component.ts:10523-10531`, `grid-import-child.util.ts:160-189`; BE `DocGridImportService` không kiểm | **Khớp ở FE; Cần xác nhận** khoá "trùng" + chặn BE | BA-QA Confirmation + Update (BE, tuỳ chọn) | PM-2059 (chưa có trong task-ton-dong) |
| B9 | `nhk/thong-bao-nhap-hang.md:29-30` | DB DEV `DOC_TYPE_FIELD` doc_type 570: 8 field đầu form, không có field hợp đồng; FE/BE không có code riêng | **Lệch** | New (DB+FE tuỳ chọn) | A70 (task-ton-dong:142) |
| B10 | `luu-kho/the-lo-hang.md:24` | BE `LotCardDto.java:33-34` đã tách; FE `lot-card-list.const.ts:33` 1 cột; `lot-card-list.component.ts:122`; `lot-card.util.ts:4-5`; `vi.json:7271` | **Lệch** (FE) | Update (FE) | A71 (task-ton-dong:143) |
| Q1 | `_quy-uoc/quy-uoc-ql-nk.md:205` | BE `DocHeaderServiceImpl.java:2754-2758` (danh sách chỉ `canChangeSigner`), `:2937` (chi tiết `canChangeCancelUser`); FE `document-list.component.ts:2189`, `document-list-change-signer-action.ts:11`; chi tiết `dynamic-document-workspace.component.ts:2967` + `.html:1811-1822` | **Lệch** (danh sách bản Đã duyệt thiếu ⋮) | Update (BE+FE) | D38 (docs, `quy-uoc:205`); T-308/D2 (ẩn khi Kết thúc) |
| Q3 | `0-thiet-ke-tong-quan.md:139` (vòng 79 R01); BA ghi `:401` — dòng 401 không chứa câu "chỉ áp nhánh mở mới" | BE `DocDecisionTreeService.java:1057-1109,1621-1656`; view `V_NH_LOCATION_SOURCE` (không phân biệt loại QĐ) | **Cần xác nhận** | BA-QA Confirmation + Verify | D9+D48 (task-ton-dong:117), A67-rà (T-307) |
| Q4 | `nhk/lenh-nhap-kho.md:27`, `nhk/phieu-nhap-kho.md:83`, `nhk/bang-ke-phieu-nhap-kho.md:20` | DB `DOC_TYPE_FIELD` PNK 34088 / LNK 32232 / BBĐC 34461 / BKPNK 31575 `SOURCE_REF` không có kind "QĐ điều chuyển giữa các Chi cục" (126 bản Đã duyệt trên DEV); nhánh kiểm kê khớp | **Lệch** (DB) | Update (DB) | D10 (task-ton-dong:120) |
| Q6 | `nhk/phieu-nhap-kho.md:92,:210-214` | DB `DOC_TYPE.TEMPLATE_PATH` PNK = `category/doc-templates/mauin-pnk-261211/pnk-261211.docx`; repo `category-service/.../doc-templates/PNK-261211.docx` còn bố cục cũ | **Lệch** | Update (DB+mẫu in) | D11 (task-ton-dong:121) |
| Q10 | `nhk/bang-ke-can-hang.md:79` | DB `SUPERVISOR_NAME` 32691 (INPUT, không luật); `SUPERVISOR_USER` 32692 REQUIRED chỉ khi `STEP='SUBMIT' AND SIGN_SUBMIT_MODE='INTERNAL'` | **Khớp** (cần 1 ca test) | Verify | D5 (task-ton-dong:116) |
| Q11 | `nhk/bien-ban-doi-chieu.md:155-156` | DB BBĐC `UNIT_PRICE` 34460 (gia quyền chỉ `NHAP_DCNB/DCGCC`, không ROUND), `AMOUNT` 34463 (`TOTAL_QTY×UNIT_PRICE`) | **Lệch** | Update (DB) | D15 (task-ton-dong:124) |

Tổng 13 câu: **Khớp 3** (B1, B5, Q10) · **Lệch 8** (B4, B7, B9, B10, Q1, Q4, Q6, Q11) · **Cần xác nhận 2** (B8, Q3). Có 12 task đề xuất (T-A1…T-A12, mục 3), mỗi task đủ 12 mục.

## 2. Chi tiết từng câu

### B1 (PM-2039) — KHỚP
- Docs `nhap-hang-vao-kho.md:96`: sheet phụ "Bo-phan-theo-loai" chỉ kiểu theo thiết bị + bộ phận (kiểu 3); kiểu 2 chỉ Serial thiết bị · Bảo hành từ/đến.
- Code [Đã xác minh]: `buildGridTemplate` (`…workspace.component.ts:10329-10348`) chỉ thêm sheet khi `importChildOf(g)` ≠ null; `findImportChild` chỉ chọn lưới con đang hiện (`grid-import-child.util.ts:52-70`). DB: `S04_SERIAL_PART` có `VISIBLE_WHEN = SERIAL_TYPE='3'` ⇒ kiểu 2 không có lưới con ⇒ 1 sheet. BE không đòi sheet này.
- **Hệ quả**: không thêm sheet cho kiểu 2 (đề xuất cũ trong task-ton-dong:114 "Có → thêm sheet" không còn). Đóng PM-2039 sau khi tester xác nhận. Rủi ro nhỏ [Suy luận]: comment `:10342` ghi "kiểu 3" nhưng điều kiện là `serialScreenUi()`; đúng nhờ cấu hình khối — đổi `VISIBLE_WHEN` S04 sẽ làm kiểu 2 có sheet.
- Verify: tải mẫu kiểu 2 = 1 sheet; kiểu 3 = 2 sheet; import file kiểu 2 không sheet phụ thành công.

### B4 — LỆCH
- Docs `chi-cuc-bb-kk.md:60` "đúng 1 Tổ trưởng và 1 Thư ký"; `:152` câu báo "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký." khi vi phạm (thiếu/dư/trống).
- Code/DB [Đã xác minh]: câu đúng nguyên văn chỉ ở luật 14164 (`minRowsMessages.STOCKTAKE_TEAM`) ⇒ chỉ hiện khi lưới `STOCKTAKE_TEAM` trống (`GridMinRowsMessages.java`, FE `…workspace.component.ts:16376`). Thiếu/dư vai báo câu khác: luật MIN/MAX 10875–10878 "{0}: phải có đúng 1 Tổ trưởng." / "… 1 Thư ký."; trùng Tổ trưởng báo `teamRoleDuplicate` (`messages_vi.properties:408`, `DocTeamSigners.java:236-284`). Script `…bbkk-to-kiem-ke-thieu-dong.sql:6` ghi rõ giữ các luật cũ.
- Hướng sửa: (a) DB đổi MSG_KEY luật 10875–10878 thành câu chính thức (kiểm `{0}`), hoặc (b) hỏi BA chỉ muốn áp cho ca trống ⇒ sửa `chi-cuc-bb-kk.md:152`.

### B5 — KHỚP
- Docs [Đã xác minh] `quy-uoc-ql-nk.md:151`: "trừ Biên bản đối chiếu / Biên bản giao nhận ở hình thức khác … không tự Đã duyệt dù người lập trùng cấp cuối"; `0-thiet-ke-tong-quan.md:612` tương tự. (BA ghi nhầm `:120` / `:611`.)
- Code/DB: luật 14222 (BBDC) + 14221 (BBGN) `ACTION_POLICY {"skipSubmitSigning":true}`, APPLY_WHEN `DIRECTION='IMPORT' AND METHOD NOT IN ('NHAP_DCNB','NHAP_DCGCC')` (script `update-nhap-hang-261215-bbdc-bbgn-khac-cho-duyet.sql:15-23`, đã chạy DEV); `DocFormRenderService.java:1066` → `DocApprovalEngineAdapter.java:163,196` → `ApprovalEngine.java:148-150` (không tự ký, vào `pending`). Loại khác (BKPNK) đi `signsAtSubmit` (`ApprovalEngine.java:206-208`) ⇒ khớp vế "vẫn đúng cho BKPNK". Test `DocTypePolicyServiceImplTest.java:498-514`, `ApprovalEngineTest.java:78-98`.
- Lưu ý [Suy luận]: "hình thức khác" = mọi METHOD ngoài ĐCNB/ĐCGCC. Chưa chạy thật. Đã có T-288; còn lại chỉ verify E2E.

### B7 — LỆCH (một phần)
- Docs `nhap-hang-vao-kho.md:114`: "Không áp dụng" là trạng thái hợp lệ, hiện ở cả danh sách và file xuất.
- Code [Đã xác minh]: BE `DocSerialProgress.java:56` `NOT_APPLICABLE="KhongApDung"` (gán ở `:264,415,428`), `messages_vi.properties:580`; FE nhãn `document-list.component.ts:203-208`, badge `:2439-2449` (rơi `default`). **DB DEV `AP_DOMAIN TYPE='SERIAL_PROGRESS'` chỉ có DangNhap / HoanThanh / HuyTheoPhieu** (đã SELECT lại) ⇒ bộ lọc "Trạng thái" (`DOC_TYPE_LIST_COL` IN_ADV_FILTER, `DOC_TYPE_FIELD SERIAL_PROGRESS` đọc option từ AP_DOMAIN) thiếu lựa chọn; file xuất (`DocHeaderExportService`/`DocOptionLabelResolver:718-727`) [Suy luận] ra mã thô/rỗng.
- Sửa: script `INSERT AP_DOMAIN ('SERIAL_PROGRESS','KhongApDung','Không áp dụng',1)` + ROLLBACK + refresh-cache; kiểm file xuất thật; nếu vẫn sai thì sửa `DocHeaderExportService`.

### B8 (PM-2059) — KHỚP ở FE; CẦN XÁC NHẬN
- Docs `nhap-hang-vao-kho.md:97`: "Mã bộ phận trùng trong file → báo lỗi, không nhập".
- Code [Đã xác minh]: FE `applyImportedParentChild` (`…workspace.component.ts:10523-10531`) → `findChildDuplicates` (`grid-import-child.util.ts:160-189`), khoá = Serial thiết bị + Mã bộ phận (không phân biệt hoa thường), câu "Tệp có dòng trùng, chưa nhập dữ liệu. Dòng …"; spec `grid-import-child.util.spec.ts:111-133`. BE `DocGridImportService` không kiểm trùng.
- Cần BA: khoá "trùng" là (Serial TB + Mã BP) hay Mã BP toàn file; xin câu báo chuẩn; có cần chặn cứng ở BE (gọi API trực tiếp bỏ qua FE) không.

### B9 — LỆCH
- Docs `thong-bao-nhap-hang.md:29-30`: Số hợp đồng (Chọn/Tra cứu, nguồn = HĐ của nhánh, không bắt buộc) + Ngày ký hợp đồng (tự điền, khóa).
- DB [Đã xác minh] (đã SELECT lại: không có FIELD_KEY chứa `CONTRACT` cho doc_type 570): TBNH chỉ 8 field đầu form (DOC_NO, DECISION_NO, ORG_UNIT_ID, WAREHOUSE_ID, NOTICE_CONTENT, IMPORT_FROM_AT, IMPORT_TO_AT, NOTICE_SENT_AT). FE/BE không có code riêng (form động tự hiện khi DB khai).
- Sửa chủ yếu DB: 2 `DOC_TYPE_FIELD` ở `S01_INFO` (CONTRACT_NO SELECT/SQL, DEPENDS_ON DECISION_NO; CONTRACT_SIGN_DATE DATE, READONLY, tự điền từ lookup). **Chưa biết "hợp đồng của nhánh" lấy từ bảng nào** ⇒ hỏi BA/SA nguồn (gợi ý [Suy luận]: `SYNC_CONTRACT_SITE`, đã dùng ở D14).

### B10 — LỆCH (FE)
- Docs `the-lo-hang.md:24`: cột "Ngăn" + "Lô" tách riêng; nhãn "Số văn bản mở nhánh".
- Code [Đã xác minh]: BE đã có `compartmentName`, `lotName` (`LotCardDto.java:33-34`). FE gộp: `lot-card-list.const.ts:33` 1 cột `location`; `lot-card-list.component.ts:122`, `lot-card.util.ts:4-5` nối `' / '`; `vi.json:7271` "Ngăn/Lô". Nhãn "Số văn bản mở nhánh" `vi.json:7273` đã đúng. Bản in `lot-card-print-dialog.component.html:41` đúng. BE không có export Thẻ lô.
- Sửa FE: tách 2 cột + key i18n `column.compartment`/`column.lot` + `en.json` + spec. Lô trực tiếp dưới Nhà kho ⇒ cột Ngăn trống.

### Q1 — LỆCH
- Docs: `quy-uoc-ql-nk.md:205` chỉ nêu điều kiện (vòng 60 R03), không nói vị trí nút; BA chốt hiện ở cả ⋮ danh sách + chi tiết.
- Code [Đã xác minh]: chi tiết **có** (`canChangeCancelUser` `DocHeaderServiceImpl.java:2937`; FE `…workspace.component.ts:2967`, `.html:1811-1822`). Danh sách **thiếu**: BE `:2754-2757` chỉ set `canChangeSigner` (chỉ dòng Chờ duyệt); FE `document-list.component.ts:2189` + `document-list-change-signer-action.ts:11` chỉ đọc `canChangeSigner`.
- Sửa: BE thêm cờ cho dòng Đã duyệt bằng `approvedSignerAdmin.canChange(entity)` (gom quyền kho 1 lần/trang — có đọc DB); FE thêm ⋮ "Đổi người ký" cho Đã duyệt mở popup `onChangeApprovedSigner` (không dùng popup Chờ duyệt, `document-list-actions.service.ts:77`). Nếu BA đổi ý chọn "chỉ chi tiết" ⇒ sửa lại `quy-uoc:205` (D38).

### Q3 — CẦN XÁC NHẬN
- Docs: nội dung liên quan ở `0-thiet-ke-tong-quan.md:139` (ĐCNB mở nhánh bằng "QĐ giao nhiệm vụ nhập hàng cho các điểm kho", vòng 79 R01). Câu "chỉ áp nhánh mở mới, không migrate nhánh đang chạy" **chưa có ở md**; BA ghi `:401` nhưng dòng đó nói về bấm tên node/Kết thúc.
- Code [Đã xác minh]: `DocDecisionTreeService.java:1621-1633` `branchOf` lấy Chi cục theo lưới → đơn vị ban hành (QĐ tự phát sinh, `:1640-1656`) → tổ tiên điểm kho → `SYNC_DECISION_DETAIL`; `:1057-1109` QĐ giao NV dưới QĐ ĐCNB Chi cục cùng nhánh. View `V_NH_LOCATION_SOURCE` không phân biệt loại QĐ. Không có luật riêng "node Chi cục ĐCNB LT·Muối từ QĐ giao NV", không thấy cờ phân biệt nhánh mới/cũ.
- Hỏi BA: ghi quyết định vào md; nếu code định thêm luật thì cần SA chốt cách phân biệt nhánh mới (vd theo ngày/văn bản mở nhánh). Trùng D9+D48 (chờ BA Q3 — nay đã trả lời) và đầu vào A67-rà (T-307).

### Q4 — LỆCH (DB)
- Docs: `lenh-nhap-kho.md:27` (trong 1 Chi cục: QĐ ĐCNB Chi cục; giữa các Chi cục: QĐ cấp Cục; QĐ giao NV không dùng), `phieu-nhap-kho.md:83`, `bang-ke-phieu-nhap-kho.md:20` (+ kiểm kê = QĐ xử lý chênh lệch).
- DB [Đã xác minh]: `DECISION_NO` PNK 34088 / LNK 32232 / BBĐC 34461 nhãn "Số QĐ giao NV nhập hàng", SQL chỉ lấy QĐ giao NV, QĐ ĐCNB Chi cục, QĐ kiểm kê, CV cấp 4 (+ QĐ xử lý chênh lệch cho `NHAP_CLKK_*` — khớp). Kind "QĐ điều chuyển giữa các Chi cục" (126 bản Đã duyệt) **không có** trong SQL nguồn; BKPNK 31575 cũng thiếu (mới đọc 1800 ký tự đầu, phần UNION ALL chưa đọc hết). FE `document-management-options.util.ts:39` có kind này. Chưa thấy code tự điền theo gốc cây [Suy luận: có thể ở FE/tab Căn cứ].
- Sửa: script DB thêm kind vào SOURCE_REF các ô Số QĐ + Ngày ký, đổi nhãn theo hình thức; trùng D10.

### Q6 — LỆCH
- Docs `phieu-nhap-kho.md:92` bỏ Nợ/Có; `:210-214` bố cục C20a-HD (Mã QHNS, "Bộ phận: Điểm kho…", "Mẫu số C20a-HD", hàng ký hiệu A·B·C·D·1·2·3·4, dòng Cộng "x", câu "04 bản…", 5 ô ký NGƯỜI LẬP · NGƯỜI GIAO HÀNG · THỦ KHO · KẾ TOÁN TRƯỞNG · KT.CHI CỤC TRƯỞNG/PHÓ).
- Code [Đã xác minh file repo; MinIO DEV là Suy luận]: `DOC_TYPE.TEMPLATE_PATH` = `…mauin-pnk-261211/pnk-261211.docx`; `PNK-261211.docx` không có "Mẫu số C20a-HD"/Mã QHNS/hàng ký hiệu/"x"; khối ký thứ tự khác và còn "(Ký, ghi rõ họ tên)"; câu "04 bản" khác. Đạt duy nhất: không in Nợ/Có. `DOC_TEMPLATE_FIELD` còn `${DEBIT_ACCOUNT}`/`${CREDIT_ACCOUNT}` dư.
- BA nói không bắt buộc cần .docx gốc ⇒ dev dựng mẫu mới theo mô tả; script đổi `TEMPLATE_PATH` + ROLLBACK; giữ dòng "Tích lượng kho sử dụng … kg" (test `Pnk261211RenderTest`, `Pnk261211TichLuongKgTest`). Trùng D11.

### Q10 — KHỚP (cần test)
- Docs `bang-ke-can-hang.md:79`. DB [Đã xác minh]: `SUPERVISOR_NAME` 32691 hiện khi `METHOD NOT IN (ĐCNB, ĐCGCC)`, không luật REQUIRED; `SUPERVISOR_USER` 32692 hiện khi ĐCNB/ĐCGCC, REQUIRED chỉ khi `STEP='SUBMIT' AND SIGN_SUBMIT_MODE='INTERNAL'`. Hình thức khác nhập tay ⇒ không bắt buộc.
- Chưa xác minh: BE có bỏ qua luật REQUIRED của ô ẩn không (điểm liên quan `DocHeaderServiceImpl.java:749`, `DocFormRenderService.java:420`, `DocFieldValidationServiceHelpers.java:491`). Verify E2E: BKCH hình thức khác + trình trong hệ thống + để trống Giám sát ⇒ Gửi duyệt được.

### Q11 — LỆCH (DB)
- Docs `bien-ban-doi-chieu.md:155` gia quyền áp mọi hình thức, đơn giá làm tròn nguyên đồng; `:156` Thành tiền = tổng thành tiền các phiếu.
- DB [Đã xác minh]: `UNIT_PRICE` 34460 gia quyền `SUM(Q*P)/NULLIF(SUM(Q),0)` **chỉ** `NHAP_DCNB/NHAP_DCGCC`, hình thức khác `MAX(cg.UNIT_PRICE)` (HĐ), không ROUND; `AMOUNT` 34463 = `ROUND(TOTAL_QTY*UNIT_PRICE,2)` (ĐCNB) / `TOTAL_QTY*UNIT_PRICE` — không phải tổng thành tiền phiếu. FE không tự tính [Suy luận: chưa đọc FE BBĐC]; BE lưu có tính lại không — chưa kiểm.
- Rủi ro: `TOTAL_QTY` lấy từ dòng đối chiếu (34464) có thể lệch tập phiếu; BBĐC đã tạo giữ nguyên.

## 3. Task đề xuất cho mục Lệch / Cần xác nhận (AC-2)

Mỗi task đủ **12 mục**: ① Mã/Tên ② Phân loại ③ Yêu cầu + docs ④ Hiện trạng FE ⑤ Hiện trạng BE ⑥ DB/cấu hình ⑦ Nguyên nhân ⑧ Phạm vi ảnh hưởng / rủi ro ⑨ Kế hoạch FE/BE/DB ⑩ Test case ⑪ Câu hỏi / chờ ⑫ Ưu tiên + task cũ trùng.

### T-A1 — B4: câu báo Tổ kiểm kê khi thiếu/dư vai
① V84-B4 · ② Update (DB) + BA-QA Confirmation · ③ `chi-cuc-bb-kk.md:60,:152` · ④ FE đọc câu từ cấu hình, không i18n riêng (`…workspace.component.ts:16376`) · ⑤ `GridMinRowsMessages`, `DocTeamSigners.java:236-284` · ⑥ Luật 14164 đúng câu (chỉ ca trống); luật 10875–10878 câu khác · ⑦ Câu chính thức mới gắn cho ca lưới trống; ca thiếu/dư vai dùng luật MIN/MAX cũ · ⑧ Mọi BBKK nhánh kiểm kê; BB cũ không ảnh hưởng · ⑨ DB: đổi MSG_KEY 10875–10878 (kiểm `{0}`) + ROLLBACK + refresh-cache; hoặc BA sửa md · ⑩ (a) trống (b) chỉ Tổ trưởng (c) chỉ Thư ký (d) 2 Tổ trưởng (e) 2 Thư ký (f) đủ ⇒ gửi được; 5 ca lỗi cùng câu · ⑪ BA: câu chính thức áp cho cả thiếu/dư hay chỉ ca trống? · ⑫ Thấp; không trùng task cũ.

### T-A2 — B7: seed trạng thái "Không áp dụng"
① V84-B7 · ② Bug (DB) · ③ `nhap-hang-vao-kho.md:114` · ④ Nhãn/badge đã có (`document-list.component.ts:203-208,2439`) · ⑤ `DocSerialProgress.java:56`, `DocHeaderExportService`/`DocOptionLabelResolver:718-727` · ⑥ `AP_DOMAIN SERIAL_PROGRESS` thiếu `KhongApDung` · ⑦ Thiếu dữ liệu danh mục (không có script seed) · ⑧ Bộ lọc danh sách NHVK, cột Trạng thái file xuất; SIT/PROD cần chạy script · ⑨ DB: INSERT + ROLLBACK + refresh-cache; BE: sửa export nếu vẫn ra mã thô · ⑩ Phiếu NHVK mặt hàng không serial ⇒ danh sách "Không áp dụng"; lọc ra kết quả; Excel xuất đúng nhãn · ⑪ Kiểm cột bắt buộc khác của AP_DOMAIN · ⑫ TB; không trùng.

### T-A3 — B8: xác nhận khoá trùng Mã bộ phận + chặn cứng BE
① V84-B8 · ② BA-QA Confirmation (+ Update BE tuỳ BA) · ③ `nhap-hang-vao-kho.md:97` · ④ `findChildDuplicates` đủ, có spec · ⑤ `DocGridImportService` chưa kiểm trùng · ⑥ — · ⑦ Kiểm chỉ ở FE · ⑧ Import API gọi trực tiếp bỏ qua kiểm · ⑨ BE (nếu BA đồng ý): kiểm trùng (Serial TB, Mã BP) khi import, ~1 ngày · ⑩ 2 dòng cùng serial+mã BP ⇒ lỗi, không nhập; 2 thiết bị cùng Mã BP ⇒ nhập; không phân biệt hoa thường · ⑪ BA: khoá trùng? câu báo chuẩn? · ⑫ Thấp; PM-2059 chưa ghi trong task-ton-dong.

### T-A4 — B9: TBNH thêm Số hợp đồng + Ngày ký HĐ
① A70 (cập nhật) · ② New (DB, FE/BE tuỳ chọn) · ③ `thong-bao-nhap-hang.md:29-30` · ④ Form động — tự hiện khi DB khai · ⑤ Có thể không cần sửa; kiểm lookup tự điền · ⑥ Thêm CONTRACT_NO (SELECT/SQL, DEPENDS_ON DECISION_NO) + CONTRACT_SIGN_DATE (DATE, READONLY, lookup) ở `S01_INFO` doc_type 570 · ⑦ Chưa cấu hình field · ⑧ Phân quyền dữ liệu SQL nguồn (§16b), refresh cache, nhân bản TBNH, cột danh sách/bản in nếu BA yêu cầu · ⑨ DB script + ROLLBACK; FE/BE nếu lookup không điền · ⑩ Không chọn HĐ vẫn gửi; chọn ⇒ ngày ký tự điền+khoá; đổi/bỏ HĐ ⇒ đổi/xoá; nhánh không HĐ ⇒ dropdown rỗng; Đã gửi chỉ xem · ⑪ Nguồn "hợp đồng của nhánh" là bảng nào? Có hiện ở danh sách/in? · ⑫ Thấp (task cũ A70).

### T-A5 — B10: Thẻ lô tách cột Ngăn / Lô
① A71 (cập nhật) · ② Update (FE) · ③ `the-lo-hang.md:24` · ④ `lot-card-list.const.ts:33`, `lot-card-list.component.ts:122`, `lot-card.util.ts:4-5`, `vi.json:7271` · ⑤ DTO đã có 2 trường · ⑥ — · ⑦ FE nối chuỗi `location` · ⑧ Màn danh sách Thẻ lô, spec `lot-card-list.const.spec.ts`, `en.json` · ⑨ FE tách cột, thêm key i18n, bỏ map `location`, chỉnh index · ⑩ Thẻ có Ngăn+Lô; chỉ Ngăn; chỉ Lô (Ngăn trống); lọc theo node Ngăn; thứ tự cột · ⑪ — · ⑫ Thấp (task cũ A71).

### T-A6 — Q1: "Đổi người ký" ở ⋮ danh sách bản Đã duyệt
① V84-Q1 · ② Update (BE+FE) · ③ `quy-uoc-ql-nk.md:205` + BA 15/12 · ④ Danh sách chỉ đọc `canChangeSigner` (`document-list.component.ts:2189`, `document-list-change-signer-action.ts:11`) · ⑤ `DocHeaderServiceImpl.java:2754-2758` chỉ Chờ duyệt · ⑥ — · ⑦ Cờ `canChangeCancelUser` chỉ tính ở chi tiết · ⑧ Truy vấn thêm mỗi trang danh sách; lẫn 2 popup; liên quan T-308 (ẩn khi nhánh Kết thúc) · ⑨ BE gắn cờ Đã duyệt bằng `approvedSignerAdmin.canChange` (gom quyền kho 1 lần); FE thêm mục ⋮ mở `onChangeApprovedSigner` · ⑩ QTK + người được Hủy bị khóa ⇒ thấy; còn active ⇒ không; nhánh Kết thúc ⇒ không; chốt tháng ⇒ chặn; không phải QTK ⇒ không · ⑪ — (BA đã chốt) · ⑫ TB; liên quan D38, D2/T-308.

### T-A7 — Q3: node Chi cục ĐCNB LT·Muối theo QĐ giao NV, chỉ nhánh mở mới
① V84-Q3 (gộp D9+D48) · ② BA-QA Confirmation + Verify · ③ `0-thiet-ke-tong-quan.md:139` (BA ghi :401 — cần sửa số dòng/thêm câu "chỉ áp nhánh mở mới") · ④ — · ⑤ `DocDecisionTreeService.java:1057-1109,1621-1656` · ⑥ View `V_NH_LOCATION_SOURCE` không phân biệt loại QĐ · ⑦ Không có luật riêng và không có cờ nhánh mới/cũ · ⑧ Cây nhánh ĐCNB LT·Muối đang chạy (`branchKey` `:1066`) · ⑨ Sau khi SA/BA chốt cách phân biệt nhánh mới: sửa `branchOf`/view cho nhánh mở mới · ⑩ Cây nhánh mới đúng node; nhánh cũ giữ nguyên · ⑪ BA ghi quyết định vào md; SA: tiêu chí "nhánh mở mới" · ⑫ Cao (task cũ D9+D48, A67-rà T-307).

### T-A8 — Q4: Số QĐ/Ngày ký theo QĐ cấp Cục
① V84-Q4 (gộp D10) · ② Update (DB) + Verify · ③ `lenh-nhap-kho.md:27`, `phieu-nhap-kho.md:83`, `bang-ke-phieu-nhap-kho.md:20` · ④ FE option kind có (`document-management-options.util.ts:39`) · ⑤ Chưa thấy code tự điền theo gốc cây · ⑥ `SOURCE_REF` 34088/32232/34461/31575 thiếu kind "QĐ điều chuyển giữa các Chi cục" · ⑦ SQL nguồn chỉ liệt kê 4 kind cũ · ⑧ PNK/LNK/BBĐC/BKPNK nhánh ĐCNB; nhánh kiểm kê không đổi · ⑨ DB script + ROLLBACK + refresh-cache; đổi nhãn theo hình thức; đọc nốt UNION ALL BKPNK · ⑩ ĐCNB giữa Chi cục ⇒ QĐ cấp Cục; trong Chi cục ⇒ QĐ ĐCNB Chi cục; kiểm kê ⇒ QĐ xử lý chênh lệch · ⑪ Có cơ chế tự điền theo gốc cây không (dev xác nhận) · ⑫ TB (task cũ D10).

### T-A9 — Q6: mẫu in PNK theo C20a-HD
① V84-Q6 (gộp D11) · ② Update (DB + mẫu in) · ③ `phieu-nhap-kho.md:92,:210-214` · ④ — · ⑤ Render DOCX theo `TEMPLATE_PATH` · ⑥ `TEMPLATE_PATH` còn `pnk-261211.docx`; `DOC_TEMPLATE_FIELD` thiếu Mã QHNS, Bộ phận, Mẫu số, Địa chỉ người giao, ký hiệu A–D/1–4, "x"; dư `${DEBIT_ACCOUNT}`/`${CREDIT_ACCOUNT}` · ⑦ Chưa dựng mẫu mới · ⑧ In PNK mọi hình thức; dòng "Tích lượng kho sử dụng … kg" phải giữ · ⑨ Dựng docx mới, thêm placeholder, upload MinIO, script đổi `TEMPLATE_PATH` + ROLLBACK (mẫu `update-nhap-hang-261211-pnk-mau-in-tich-luong-kg.sql`) · ⑩ Phiếu lương thực/vật tư; ký ngoài/trong hệ thống; thiếu Ngày ký/Ngày nhập; nhiều dòng; 0 dòng; điểm kho "ĐK21 - KV3" · ⑪ BA: không cần docx gốc (đã chốt) · ⑫ TB (task cũ D11, A30, A69).

### T-A10 — Q11: BBĐC đơn giá gia quyền + Thành tiền
① V84-Q11 (gộp D15) · ② Update (DB) · ③ `bien-ban-doi-chieu.md:155-156` · ④ FE không tự tính [Suy luận] · ⑤ Chưa kiểm BE có tính lại khi lưu · ⑥ `UNIT_PRICE` 34460 gia quyền chỉ ĐCNB/ĐCGCC, không ROUND; `AMOUNT` 34463 `TOTAL_QTY×UNIT_PRICE` · ⑦ Luật vòng 78 R04 chưa mở cho mọi hình thức · ⑧ BBĐC mới; BBĐC cũ giữ; `TOTAL_QTY` (34464) lệch tập phiếu · ⑨ DB: mọi hình thức gia quyền `ROUND(…,0)` (nửa lên); Thành tiền = tổng thành tiền các phiếu (làm tròn từng dòng, `quy-uoc-ql-nk.md:37`) + ROLLBACK · ⑩ ĐCNB 2 phiếu khác giá; hình thức khác 2 phiếu khác giá; 1 phiếu/cùng giá ⇒ SL×đơn giá; làm tròn nửa lên · ⑪ — · ⑫ TB (task cũ D15).

### T-A11 — Verify nhỏ: B5 + Q10 + B1
① V84-verify-A · ② Verify · ③ B5 `quy-uoc-ql-nk.md:151`; Q10 `bang-ke-can-hang.md:79`; B1 `nhap-hang-vao-kho.md:96` · ④ B1: `buildGridTemplate` · ⑤ B5: `ApprovalEngine`; Q10: kiểm BE bỏ REQUIRED của ô ẩn (`DocFieldValidationServiceHelpers.java:491`) · ⑥ Luật 14221/14222; 32691/32692; S04 VISIBLE_WHEN · ⑦ Chỉ cần chứng minh E2E · ⑧ Thấp · ⑨ Không sửa code; nếu Q10 fail ⇒ đổi thành Bug · ⑩ B5: BBĐC/BBGN hình thức khác, người lập trùng cấp cuối ⇒ không tự Đã duyệt; BKPNK ⇒ Đã duyệt. Q10: BKCH hình thức khác + trình trong hệ thống + Giám sát trống ⇒ gửi được. B1: mẫu kiểu 2 = 1 sheet, kiểu 3 = 2 sheet, import kiểu 2 không sheet phụ OK · ⑪ B1: đóng PM-2039 · ⑫ Thấp (task cũ T-288/D4, D5, PM-2039).

### T-A12 — Docs: sửa số dòng tham chiếu BA
① V84-docs-ref · ② BA-QA Confirmation · ③ BA ghi `quy-uoc:120`/`tong-quan:611` (thực tế `:151`/`:612`) và Q3 `tong-quan:401` (nội dung ở `:139`, câu "chỉ áp nhánh mở mới" chưa có) · ④–⑥ — · ⑦ Số dòng lệch sau khi sửa docs · ⑧ Chỉ docs (BA sửa; dev không sửa docs/business) · ⑨ Gửi BA danh sách dòng cần sửa/ghi câu · ⑩ — · ⑪ BA xác nhận · ⑫ Thấp.

## 4. Bảng map task cũ (không tạo lại)
| Câu | Task cũ | Ghi chú |
|---|---|---|
| B1 | PM-2039 (task-ton-dong:114) | Đề xuất cũ "thêm sheet kiểu 2" **bị thay** bởi BA: không cần |
| B5 | T-288 / D4 | Đã làm; chỉ verify |
| B9 | A70 | Chờ BA B9 — nay đã trả lời, còn thiếu nguồn HĐ |
| B10 | A71 | Chờ BA B10 — nay chốt 2 cột |
| Q1 | D38, D2 (T-308) | D38 BA đã chốt "cả hai nơi" ⇒ docs đúng, code thiếu |
| Q3 | D9 + D48, A67-rà (T-307) | |
| Q4 | D10 | |
| Q6 | D11, A30, A69 | |
| Q10 | D5 | |
| Q11 | D15 | |
| B4, B7, B8 | — | Mới (PM-2059 chưa ghi trong task-ton-dong) |

## 5. Giới hạn kiểm chứng
- Không chạy UI/E2E; kết luận về hành vi UI là [Suy luận] từ code. DB DEV chỉ SELECT; SIT không kiểm.
- Chưa xác minh: file mẫu PNK thật trên MinIO DEV; đầu ra file Excel xuất B7; BE bỏ REQUIRED ô ẩn (Q10); FE/BE tính Thành tiền BBĐC khi lưu (Q11); cơ chế tự điền Số QĐ theo gốc cây (Q4); phần UNION ALL SQL BKPNK 31575.
- Số dòng docs đã đọc lại trên bản hiện tại: B5, Q3 lệch so với số BA ghi (xem T-A12).
- Kiểm tra đối chiếu của tôi: lấy lại bằng SELECT `AP_DOMAIN SERIAL_PROGRESS` (B7) và `DOC_TYPE_FIELD` doc_type 570 `FIELD_KEY LIKE '%CONTRACT%'` (B9). Các mục còn lại lấy từ báo cáo của sub-agent, chưa kiểm lại từng dòng.
