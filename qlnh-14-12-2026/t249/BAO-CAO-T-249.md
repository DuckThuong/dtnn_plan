# T-249 (phần 3a của T-240) — Rà docs kiểm kê + Thẻ lô hàng, đối chiếu FE/BE/DB

Ngày: 14/12/2026. Chỉ đọc: không sửa code, không sửa docs, không ghi DB (AC-4).

## 0. Phạm vi, mốc, nhãn

| Mục | Giá trị |
|---|---|
| Docs | `docs/business` `origin/main` `cc8d6320a`. Baseline `cc9594f99` → `cc8d6320a`. Cây làm việc docs sạch |
| Tệp được rà (3) | `docs/nhap-hang/nhap-hang/quyet-dinh/chi-cuc-bb-kk.md` (6 hunk), `.../chi-cuc-bc-kk-de-xuat.md` (1 hunk), `docs/nhap-hang/luu-kho/the-lo-hang.md` (4 hunk). Tổng 11 hunk |
| BE | `code/backend` nhánh `thuongtd6/feat/update-qlnh`, **HEAD `a5bf3bc38`**. `git status` sạch, mọi dòng BE dẫn dưới đây ở HEAD |
| FE | `code/fe-angular` cùng nhánh. **HEAD**, ngoại trừ `dynamic-document-workspace.component.ts` đang có sửa chưa commit (+34/−2). Các dòng FE dẫn từ tệp này (`:11019`, `:12409-12411`, `:16127-16129`) là **cây làm việc** |
| DB | DEV `DTNN_BUSINESS`, chỉ SELECT. SIT chưa kiểm |
| Nguồn lô này | Q&A vòng 76–80 trong `docs/nhap-hang/Q&A/` |

Nhãn: **[Đã xác minh]** đã đọc mã hoặc chạy SELECT. **[Suy luận]** rút từ mã, chưa chạy.

**5 phân loại dùng ở đây** (do tôi chọn, vì tên 5 loại không có trong việc giao [Inference]. Nếu bạn dùng bộ khác, đổi nhãn theo bảng quy đổi ở cuối mục 2):
1. **Đã khớp**: mã/DB đã làm đúng, hoặc docs chỉ đổi chữ, không đổi hành vi.
2. **Sửa FE**
3. **Sửa BE**
4. **Sửa DB** (script cấu hình `update-*.sql` kèm ROLLBACK)
5. **Cần BA chốt**: docs chưa đủ để code.

Một hunk có thể mang nhiều nhãn.

---

## 1. Hunk thay đổi (AC-1)

### 1.1 `chi-cuc-bb-kk.md` (Biên bản kiểm kê, BBKK)

**H1: dòng 58, ô "Đơn vị/vị trí lưu kho"**
- Cũ: "…chọn đến cấp **lô**. Ô vị trí chỉ liệt kê điểm kho có trong bảng của QĐ kiểm kê mở nhánh **và** thuộc phân quyền kho… (BA chốt vòng 15)."
- Mới: "**không bắt buộc chọn đến cấp cuối — cho chọn từ cấp Nhà kho trở xuống** (Nhà kho · Ngăn · Lô; vòng 76 R06 — ngoại lệ riêng của BBKK, xem Quy ước)… Bộ lọc *Tên hàng* của QĐ áp theo **cặp (điểm kho × tên hàng)** của từng dòng QĐ (vòng 79 R02)."

**H2: dòng 69, ô "Tên hàng" (lưới)**
- Cũ: tự nạp hàng đang tồn tại tại thời điểm kiểm kê ở ngăn/lô đã chọn. Hàng thừa là dòng thêm; "Tên hàng chọn từ **Danh mục hàng DTQG**".
- Mới thêm 4 ý:
  1. **Chỉ nạp hàng có Tên hàng trong bảng QĐ kiểm kê mở nhánh** (vòng 76 R07).
  2. Lọc theo **cặp (điểm kho × tên hàng)**: chỉ nạp hàng có tên trên dòng QĐ **cùng điểm kho** với vị trí đã chọn (vòng 79 R02).
  3. QĐ không liệt kê hàng nào ở lô thì bảng rỗng, báo *"Chưa có hàng để kiểm kê"*.
  4. Dòng thêm: Tên hàng chọn từ **Danh mục chi tiết hàng** (đổi tên từ "Danh mục hàng DTQG"). **Lô đang có hàng thì chỉ cho thêm đúng mặt hàng đó; lô trống thì chọn từ Danh mục** (vòng 76 R08). Lô có hàng nhưng mặt hàng **ngoài bảng Tên hàng QĐ**: không nạp, **vẫn cho thêm dòng hàng thừa** đúng mặt hàng của lô (vòng 79 R03).

**H3: dòng 71, ô "Đơn giá"**
- Cũ: dòng hàng thừa Đơn giá = 0, chỉ để hiển thị/in; không sinh Phiếu nhập kho (vòng 46).
- Mới thêm: "**không ghi tăng tồn**, nghiệp vụ xử lý hàng thừa ngoài phạm vi phiên bản này (vòng 78 R15)".

**H4: dòng 78, ghi chú dưới bảng**
- Cũ: bảng rỗng không cho Lưu, báo *"Chưa có hàng để kiểm kê"* (vòng 47).
- Mới thêm: ca QĐ không liệt kê hàng nào có tồn ở vị trí (theo cặp điểm kho × tên hàng) cũng rơi vào bảng rỗng; **giữ nguyên câu báo, không có thông báo riêng** (vòng 79 R02; vòng 76 R07).

**H5: dòng 86 → 86–87, mục Chặn Hủy**
- Cũ: đoạn "Chặn Hủy biên bản…" và dòng "Tính theo **nhà kho**…" dính chung một dòng (`…chứng từ dẫn xuất của Biên bản kiểm kê.- Tính theo…`).
- Mới: tách thành 2 dòng. Nội dung giữ nguyên. Chỉ sửa định dạng.

**H6: dòng 150 → 151, mục Bắt buộc**
- Cũ: "Đơn vị/vị trí lưu kho (chọn đến lô)".
- Mới: "(chọn từ cấp Nhà kho trở xuống, không bắt buộc đến lô — vòng 76 R06)". Thêm câu về dòng hàng thừa: lô có hàng chỉ thêm đúng mặt hàng đó (R08), kể cả khi ngoài bảng Tên hàng QĐ (vòng 79 R03).

### 1.2 `chi-cuc-bc-kk-de-xuat.md` (BC KK đề xuất xử lý)

**H7: dòng 13**
- Cũ: "…chưa có quyết định thì nhánh dừng sau báo cáo (trừ ca chỉ hàng thừa — vòng 42 Q6)."
- Mới thêm: "**Ca chỉ hàng thừa** (không có QĐ xử lý): sau báo cáo *Đã duyệt* đi thẳng *Kết thúc* và **vẫn có *Báo cáo kết quả*** (*Số QĐ cấp thực hiện*, *Năm kế hoạch* theo QĐ kiểm kê — vòng 76 R01)."

### 1.3 `the-lo-hang.md` (Thẻ lô hàng)

**H8: dòng 32, "Phạm vi"**
- Mới thêm: "**Nhánh *Nhập chênh lệch kiểm kê*:** *Số văn bản mở nhánh* của thẻ = **số Quyết định xử lý chênh lệch kiểm kê** (không phải QĐ kiểm kê của Chi cục; khớp văn bản mở phần nhập hàng của nhánh — vòng 71) (vòng 78 R12)."

**H9: dòng 33, Điều chuyển nội bộ Lương thực · Muối**
- Cũ: nhánh không có BB nghiệm thu bảo quản (KT1) nên *Thủ kho* theo quy tắc "lô chưa có biên bản đó thì để trống, ghi tay khi in".
- Mới: *Thủ kho* **lấy theo Phân quyền kho** (như nhánh kiểm kê; vòng 78 R12; thay cho "ghi tay khi in"). Kho **nhiều Thủ kho thì liệt kê tất cả, cách nhau dấu phẩy** (vòng 79 R11).

**H10: dòng 38, dòng "Thủ kho"**
- Quy tắc chung giữ nguyên (vai ký `Thủ kho` của điểm kho `sync_position`; nhiều người thì lấy người ghi trên biên bản; không có thì để trống).
- Mới thêm: **nhánh Điều chuyển nội bộ (LT·Muối) và nhánh Nhập chênh lệch kiểm kê**: *Thủ kho* = **user có chức vụ *Thủ kho* được gán vào kho tương ứng trên màn *Phân quyền kho*** (cờ *Xem* = phạm vi xem; như vòng 77 R08). **Không có ai thì để trống.** **Nhiều user thì liệt kê tất cả, cách nhau dấu phẩy** (vòng 79 R11).

**H11: dòng 48, mẫu in "Loại {mặt hàng}: {mô tả quy cách}"**
- Mới thêm chú thích:
  - Đây là mô tả mặt hàng của thẻ lô, **không phải** trường *Quy cách, phẩm chất* của Thẻ kho (câu "Đúng quy định tại HĐ số…" chỉ của Thẻ kho; vòng 78 R10).
  - Làm theo prototype, **không thêm trường nhập** (vòng 79 R09).
  - Prototype: `the-lo-hang-common.js:92`, `the-lo-hang-source.js:13–19,120`.
  - **Nguồn thật (vòng 80, 14/12):** `{mô tả quy cách}` lấy từ trường *Mô tả chi tiết* của mặt hàng trong Danh mục hàng DTQG; **trống thì bản in chỉ ghi "Loại {mặt hàng}"**.

---

## 2. Đối chiếu FE/BE/DB và phân loại (AC-2)

| Hunk | Docs yêu cầu | Hiện trạng (bằng chứng) | Phân loại |
|---|---|---|---|
| **H1** vị trí từ Nhà kho | Cho chọn Nhà kho · Ngăn · Lô | **Lệch.** DB `DOC_TYPE_FIELD` id 12475 (BBKK, `WAREHOUSE_ID`): nguồn có `CASE WHEN w.WH_LEVEL='LOT' THEN 1 ELSE 0 END SELECTABLE` ⇒ chỉ Lô chọn được. Nguồn đã giới hạn theo `V_NH_LOCATION_SOURCE … DOC_NO=:DECISION_NO` (đúng vế "điểm kho trong QĐ"). FE `dynamic-document-workspace.component.ts:11019` chỉ khóa node `selectable===false`, không ép cấp. BE `DocFieldOptionService.java:292-297` và `DocFieldOptionServiceHelpers.java:180` chỉ nhận node `SELECTABLE<>0`. Lưới `DOC_TYPE_GRID` 1196 lấy kho theo `COALESCE(:LOT_ID,:COMPARTMENT_ID,:STOREHOUSE_ID,:WAREHOUSE_ID)` + `CONNECT BY PRIOR` ⇒ chọn Nhà kho thì nạp tồn mọi ngăn/lô con (đủ cho docs). Việc cần: `SELECTABLE=1` cho `WH_LEVEL IN ('BUILDING','COMPARTMENT','LOT')` (không cần sửa FE/BE) | **Sửa DB** + **Cần BA chốt** (câu B1) |
| **H2a** chỉ nạp hàng thuộc QĐ, lọc theo cặp (điểm kho × tên hàng) | Lọc theo dòng QĐ cùng điểm kho | **Lệch.** `DOC_TYPE_GRID` 1196 `SOURCE_REF` không chứa `PERIODIC_STOCKTAKE` (SELECT `DBMS_LOB.INSTR(...)=0`); tồn tính theo `STOCK_MOVEMENT` đến `DOC_DATE` rồi lọc `CATEGORY_CODES`, không nối bảng Tên hàng của QĐ. Cặp dữ liệu đã có sẵn ở lưới `PERIODIC_STOCKTAKE` của QDNH (cột `WAREHOUSE_ID`, `GOODS_ID`). FE `grid-row-source.util.ts:66,289` chỉ chạy SQL nguồn theo `:DOC_DATE`. BE `DocStocktakeRules.java:178-195` chỉ phân biệt dòng nạp (`NH_SOURCE_ROW='1'`) và dòng thêm tay. Hiện hàng ngoài QĐ vẫn được nạp | **Sửa DB** (thêm điều kiện cặp vào `SOURCE_REF` của lưới) |
| **H2b** dòng thêm: lô có hàng chỉ thêm đúng mặt hàng đó; lô trống chọn Danh mục; hàng ngoài QĐ vẫn thêm được | Như cột bên | **Lệch.** Ô `STOCKTAKE_ITEM_KEY` (id 23797): nhánh dòng thêm (`NH_SOURCE_ROW<>'1'`) trả mọi `GOODS` `STATUS=1` lá, lọc `CATEGORY_CODES`, đơn giá 0. Luật của ô chỉ có `REQUIRED` (5294), không có `SOURCE_MEMBER`. BE không có chỗ nào kiểm "đúng mặt hàng của lô" (`DocFieldValidationService`, `DocHeaderGuards.java:337` chỉ kiểm 1 BB/lô trong 1 QĐ) | **Sửa DB** (nguồn ô lọc theo hàng đang có ở lô) **+ Sửa BE** nếu muốn chặn cứng ở lưu ([Inference]: chỉ lọc nguồn thì gọi API trực tiếp vẫn bypass) + **Cần BA chốt** (B2) |
| **H3** hàng thừa Đơn giá 0, không ghi tăng tồn | Như cột bên | **Đạt.** DB `UNIT_PRICE` (id 23656) lấy phần sau `|` của `STOCKTAKE_ITEM_KEY`; nhánh dòng thêm trả `GOODS_ID||'|0'`. BE `StockStocktakeAdjustment.java:79-87` chỉ xử lý dòng thiếu (`shortageOf != null`); `DocStocktakeRules.java:146-151` trả null cho dòng thừa; chỉ có `decrease()` (`:139-169`) ghi `insertMovement` số âm, không có đường ghi tăng. `StockPostingServiceImpl.java:95-97` chỉ gọi `stocktakeAdjustment.sync` | **Đã khớp** |
| **H4** bảng rỗng không cho Lưu, đúng câu "Chưa có hàng để kiểm kê" | Như cột bên | **Chặn Lưu có (`MIN_ROWS=1` lưới 1196, BE `DocFieldValidationService.java:263-275`), câu báo chưa đúng trên DEV.** Câu chỉ nằm trong script `update-nhap-hang-261126b-bbkk-cau-bao-bang-rong.sql:22` (thêm `ACTION_POLICY.minRowsMessages`). SELECT trên DEV: không có luật `ACTION_POLICY` nào của BBKK chứa `minRowsMessages` (10 luật ACTION_POLICY đã liệt kê, không có cái nào); `COUNT(*) FROM DOC_FIELD_RULE WHERE RULE_PARAM` chứa câu = 0. Luật 13591 chỉ có `emptyGridMessages` ("Chưa có dòng dữ liệu nào…"), là câu hiển thị lưới trống, không phải câu chặn Lưu. Hiện báo câu chung `businessMinutes.validation.grid.minRows` ("Vui lòng thêm ít nhất {1} dòng cho {0}.", `messages_vi.properties:117`). Việc cần: chạy script 261126b trên DEV rồi `PUT /category/api/doc-type/refresh-cache`; SIT chưa kiểm. Vế "ca QĐ không liệt kê hàng ⇒ bảng rỗng" chỉ đúng sau khi H2a làm xong | **Sửa DB** (chạy script đã có) |
| **H5** tách dòng markdown | Không đổi luật | Không có gì để đối chiếu | **Đã khớp** (chỉ định dạng) |
| **H6** Bắt buộc: vị trí từ Nhà kho; hàng thừa đúng mặt hàng của lô | Như H1 + H2b | DB: `REQUIRED` `WAREHOUSE_ID` (2820) và `ACTUAL_QTY` (5223) đang bật, `UNIQUE_SCOPED` 9279 theo `DECISION_NO`. Vế "không bắt buộc đến lô" bị chặn bởi `SELECTABLE` (H1). Vế "đúng mặt hàng của lô" chưa có (H2b) | Gộp **H1 + H2b**: **Sửa DB** (+ BE) |
| **H7** (BC KK) ca chỉ hàng thừa → Kết thúc, vẫn có BCKQ, Số QĐ + Năm kế hoạch theo QĐ kiểm kê | Như cột bên | **Đạt.** BE `DocStocktakeRules.java:103` `needsResolution`; `DocExecutionStatusService.java:710` `requireStocktakeResolved` return sớm khi không cần QĐ xử lý; `:709,726` `requireStocktakeReports` vẫn đòi BC KK Đã duyệt. BPMN `NHAP_LTM_CLKK_DK.bpmn:18` và `NHAP_LTM_CLKK_CUC.bpmn:29` `finishWhen` có `HAS_DIFFERENCE='true' AND HAS_SHORTAGE='false'`; BCKQ `treeWhen` (`DK.bpmn:1219`, `CUC.bpmn:1149`) `HAS_DIFFERENCE='true' AND (HAS_SHORTAGE='false' OR RESOLUTION_APPROVED='true')`. DB BCKQ `DECISION_NO` (`DEFAULT_EXPR=SOURCE_VALUE()`, SQL có `:METHOD`): khi chưa có QĐ xử lý thì liệt kê QĐ kiểm kê. Năm kế hoạch: `DocPlanYearResolver.java:63-64,103-112` lấy `planYear` chứng từ cha (QĐ kiểm kê). FE `import-tree-branch-nodes.ts:157-169,185-186` không chặn Kết thúc khi không có QĐ xử lý, `resolutionNo` null thì giữ QĐ kiểm kê. Test BE có: `DocExecutionStatusImportStartTest.java:453`, `DocStocktakeRulesConfigTest.java:77-85`, `DocDecisionTreeServiceImportRulesTest.java:501`. Lưu ý đúng với chốt 10/12 (Brain `qlnh-lo-261210-bbgn-pnk.md`): ca này điền Số QĐ kiểm kê vì BCKQ `DECISION_NO` REQUIRED. FE là **[Suy luận]** từ mã, chưa chạy UI | **Đã khớp**. Việc nhỏ (không bắt buộc): comment "chờ BA C1" lỗi thời ở `import-tree-branch-extras.ts:91`; chưa có spec FE cho ca này |
| **H8** thẻ lô nhánh Nhập chênh lệch KK: Số VB mở nhánh = số QĐ xử lý | Như cột bên | **Lệch một phần.** BE `LotCardRepository.java:37-53` lấy `DECISION_NO` của BB nhập đầy kho (`BBNDK_CL`), `LotCardAssembler.java:53` gán `decisionNo`; Vật tư lấy `DECISION_NO` trên PNK (`LotCardAssembler.java:83-84,187-195`). `LotCard*` không có phân nhánh theo kiểu nhánh; FE chỉ hiển thị (`lot-card.dto.ts:22`). DB DEV: SQL `DECISION_NO` của `BBNDK_CL` và `BBKTNK_CL` **không có `:METHOD`** (SELECT `DBMS_LOB.INSTR(SOURCE_REF,':METHOD')=0`, trong khi `PNK`=333, `BBGN`=347, `BCKQ`=631), nên liệt kê mọi QĐ nhập Đã duyệt. DEV có BBNDK_CL `PROCESS_KEY LIKE '%CLKK%'` mang QĐ kiểm kê: 19 BB Đã duyệt trỏ "QĐ kiểm kê định kỳ/đột xuất"; 3 BB Dự thảo/Chờ duyệt trỏ QĐ xử lý (số do sub-agent đếm, tôi chưa chạy lại). [Suy luận] BB mới tạo từ cây mang QĐ xử lý nhờ FE `import-tree-branch-nodes.ts:166-168` (`BBNDK_CL` thuộc nhóm `STOCKTAKE_RESOLUTION_APPROVED`, `DK.bpmn:655`); chưa chạy runner thật | **Sửa DB** (thêm `:METHOD` cho `DECISION_NO` của `BBNDK_CL`, `BBKTNK_CL` như PNK) hoặc **Sửa BE** (thẻ lô tự suy số QĐ xử lý theo mã nhánh) — + **Cần BA chốt** (B4: BB cũ đã duyệt) |
| **H9** + **H10** Thủ kho (ĐCNB LT·Muối, Nhập chênh lệch KK) lấy theo Phân quyền kho, liệt kê tất cả, cách dấu phẩy | Như cột bên | **Lệch (BE).** `LotCardKeeperResolver.java:58-85`: một người giữ vai thì lấy người đó; nhiều người thì lấy người ghi trên biên bản; không có thì trống. `pick` (`:102-107`) có comment cố ý **không nối danh sách** (Lan9 RCA-053). `Target` (`:40`) có `branchKey` nhưng **không có kiểu nhánh**. `LotCardAssembler.java:121-128` không `LISTAGG/join`. Cách tra người giữ vai: `RoleScopeDao.resolve(site, null, "KEEPER")` (`RoleScopeDao.java:62-70`: join `SYNC_USER`, `SYNC_POSITION.SIGN_ROLE`, `WAREHOUSE_PERMISSION.CAN_VIEW=1`), chỉ trả người ở tầng gán **gần nhất** (`:238-242`) ⇒ [Suy luận] có thể sót khi "liệt kê tất cả". DB: `SYNC_POSITION` `SIGN_ROLE='KEEPER'` có 3 chức vụ (id 3 `THU_KHO`, 9 `TEST_TK`, 26 `DEMO_THU_KHO`); `WAREHOUSE_PERMISSION` chỉ còn `CAN_VIEW` (không còn `CAN_EDIT`); kho có >1 Thủ kho gán trực tiếp có thật (SITE 3 nút, BUILDING 2, BRANCH 1, CLUSTER 2, COMPARTMENT/LOT 13 nút mỗi cấp). Test `LotCardKeeperResolverTest.java:14-30` chỉ test `pick`. FE `lot-card-print-dialog.component.html:49` in nguyên `card.keeperName` ⇒ không cần sửa FE | **Sửa BE** + **Cần BA chốt** (B3) |
| **H11** mẫu in "Loại {mặt hàng}: {mô tả}" | Nguồn = *Mô tả chi tiết* danh mục; trống thì chỉ "Loại {mặt hàng}"; không ô nhập | **Nguồn đúng, 2 chỗ lệch ở ca trống.** Docs danh mục: `danh-muc-hang-dtqg.md:23,146` có *Mô tả chi tiết* (textarea, ≤1000 ký tự). DB: `GOODS.DESCRIPTION` (CLOB, comment "Mô tả chi tiết"). BE `LotCardDetailRepository.java:47-53` đọc `g.DESCRIPTION`. **Lệch 1 (BE):** `LotCardAssembler.java:236` khi mô tả trống thì gán **tên hàng** vào `goodsSpec` (comment `LotCardDto.java:37` "trống thì tên hàng"), nên in "Loại gạo: Gạo." thay vì "Loại gạo". **Lệch 2 (FE):** `lot-card-print-dialog.component.html:33` in cứng `:</strong> {{ sentence(card.goodsSpec) }}` ⇒ vẫn còn dấu hai chấm khi trống. Không có ô nhập quy cách (`lot-card-list.component.html:19,24` chỉ có 2 datepicker) ⇒ khớp R09. Prototype `the-lo-hang-common.js:92` và `the-lo-hang-source.js:13–19,120` **đúng như docs dẫn** [Đã xác minh]. Chưa có test mô tả trống ở BE (`LotCardTest.java:136` chỉ ca có mô tả) và FE (`lot-card-print-dialog.component.spec.ts` không nhắc `Spec`/`Loại`). DEV: `GOODS` 88 dòng, 8 dòng có `DESCRIPTION`, trong đó chỉ mã `0215` là mô tả thật ⇒ cần dữ liệu thật để E2E | **Sửa BE** + **Sửa FE** + **Cần BA chốt** (B5) |

**Quy đổi nếu 5 loại của bạn khác**: "Đã khớp" = không việc; "Sửa DB" gồm cả script cấu hình và dữ liệu; "Sửa BE" và "Sửa FE" là code; "Cần BA chốt" gom ở mục 4.

**Ghi chú ngoài 3 tệp** (chỉ nêu, không rà):
- Thẻ kiểm kê (`the-kiem-ke.md:69`, vòng 80): docs nói Mã QHNS **nhập tay, không bắt buộc**. Mã hiện tự điền từ `SYNC_ORG_UNIT.BUDGET_REL_CODE` (`StockCardDto.java:120`, `WarehouseRepository.java:56`, `BinCardPrintData.java:102`). Có vẻ lệch, thuộc phần việc rà Thẻ kiểm kê khác.
- `Danh mục hàng DTQG` → `Danh mục chi tiết hàng` là đổi tên chung (commit `f1e4a1c3e`, 220 lần xuất hiện ở 69 tệp docs). Chưa rà nhãn trên FE ở đây.

---

## 3. Task cần tạo/cập nhật Jira (AC-3)

Chưa tạo issue nào (việc này chỉ rà). Đề xuất:

| # | Tiêu đề | Mô tả ngắn | FE | BE | DB |
|---|---|---|---|---|---|
| J1 | BBKK: cho chọn Đơn vị/vị trí lưu kho từ cấp Nhà kho | Đổi nguồn ô `WAREHOUSE_ID` của BBKK: `SELECTABLE=1` với `BUILDING`, `COMPARTMENT`, `LOT`. Kiểm chọn Nhà kho thì lưới nạp tồn các ngăn/lô con. Chờ B1 | — | — | Script + ROLLBACK |
| J2 | BBKK: lưới chỉ nạp hàng thuộc QĐ theo cặp (điểm kho × tên hàng) | Thêm điều kiện nối lưới `PERIODIC_STOCKTAKE` của QĐ vào `SOURCE_REF` lưới `STOCKTAKE_RESULT`. QĐ không có hàng ở lô ⇒ bảng rỗng + báo "Chưa có hàng để kiểm kê". Gồm kiểm `MIN_ROWS=1` | — | — | Script + ROLLBACK |
| J3 | BBKK: dòng hàng thừa — lô có hàng chỉ thêm đúng mặt hàng đó, lô trống chọn Danh mục chi tiết hàng | Sửa nguồn ô `STOCKTAKE_ITEM_KEY` (nhánh dòng thêm) lọc theo hàng đang có ở lô; hàng ngoài QĐ vẫn thêm được dòng thừa. Thêm chặn ở BE khi Lưu/Gửi duyệt nếu BA muốn chặn cứng | — | Chặn ở lưu (tùy B2) | Script + ROLLBACK |
| J4 | BBKK: chạy script câu báo "Chưa có hàng để kiểm kê" trên DEV/SIT | Chạy `update-nhap-hang-261126b-bbkk-cau-bao-bang-rong.sql` (đã có, chưa thấy trên DEV), rồi `refresh-cache`. Kiểm SELECT sau | — | — | Chạy script có sẵn |
| J5 | Thẻ lô hàng: Số văn bản mở nhánh của nhánh Nhập chênh lệch KK = số QĐ xử lý | Thêm `:METHOD` cho nguồn `DECISION_NO` của `BBNDK_CL` và `BBKTNK_CL` như PNK, hoặc để thẻ lô tự suy theo mã nhánh. Xử lý BB cũ theo B4 | — | Tùy phương án | Tùy phương án |
| J6 | Thẻ lô hàng: Thủ kho theo Phân quyền kho cho ĐCNB (LT·Muối) và nhánh Nhập chênh lệch KK | `LotCardKeeperResolver`: nhận biết kiểu nhánh; lấy mọi user có chức vụ Thủ kho + `CAN_VIEW=1` ở kho, nối ", "; không ai thì trống, không rơi về biên bản. Xem lại phạm vi tra `RoleScopeDao` (chỉ tầng gần nhất). Thêm test mọi ca. Chờ B3 | — (FE in nguyên chuỗi) | Có | — |
| J7 | Thẻ lô hàng: dòng "Loại {mặt hàng}" khi Mô tả chi tiết trống | BE bỏ fallback sang tên hàng (`LotCardAssembler.java:236`, sửa comment `LotCardDto.java:37`); FE `lot-card-print-dialog.component.html:33` chỉ in `:` và mô tả khi có `goodsSpec`. Test BE + FE cho cả 2 nhánh. Chờ B5 | Có | Có | Cần dữ liệu `GOODS.DESCRIPTION` thật để E2E |
| J8 | Dọn comment/test BCKQ ca chỉ hàng thừa (ưu tiên thấp) | Bỏ comment "chờ BA C1" (`import-tree-branch-extras.ts:91`); thêm spec FE cho ca không có QĐ xử lý; thêm test BE cho nguồn `DECISION_NO` của BCKQ | Có | Test | — |

Thứ tự gợi ý: J4 (rẻ, đã có script) → J1, J2, J3 (cùng một script cấu hình BBKK, nên gộp một lượt deploy + refresh-cache) → J6, J7, J5.

---

## 4. Câu cần BA chốt (gom riêng)

| # | Câu hỏi | Vì sao cần | Task bị chặn |
|---|---|---|---|
| B1 | Khi BBKK chọn vị trí ở cấp **Nhà kho** (hoặc Ngăn), có cho lập thêm BB khác cho **ngăn/lô con** của nó trong cùng QĐ không? | BE `DocStocktakeUniqueGuard.java:40-41` so `WAREHOUSE_ID` **đúng bằng**, nên BB cấp Nhà kho và BB cấp Ngăn con không bị coi là trùng, cùng một hàng có thể bị kiểm hai lần. Docs R06 không nói [Inference] | J1 |
| B2 | Lô **trống** (không có hàng): dòng hàng thừa cho chọn mọi mặt hàng lá trong Danh mục chi tiết hàng, hay chỉ trong phạm vi loại hàng/hàng của QĐ? Cần chặn cứng ở BE khi Lưu hay chỉ lọc ở ô chọn? | Nguồn dòng thêm hiện cho mọi `GOODS` `STATUS=1` lá, lọc `CATEGORY_CODES`. Docs R08 chỉ nói "chọn từ Danh mục" | J3 |
| B3 | "Kho tương ứng" của thẻ lô khi lấy Thủ kho theo Phân quyền kho: nút **Điểm kho** (SITE) hay nút gán quyền thật sự (Ngăn/Lô)? User gán ở cấp cao hơn (Chi cục/Cụm) có tính không? | Code đang tra theo SITE của nút Ngăn/Lô (`LotCardAssembler.java:121-122`) và chỉ lấy tầng gán gần nhất. DEV có Thủ kho được gán cả ở Ngăn/Lô | J6 |
| B4 | BB nhập đầy kho nhánh kiểm kê **đã duyệt** đang trỏ QĐ kiểm kê (19 BB trên DEV): giữ nguyên hay chuyển sang QĐ xử lý? Thẻ lô của chúng hiện thế nào? | Docs H8 nói số QĐ xử lý. Đổi dữ liệu đã duyệt cần BA quyết [Inference] | J5 |
| B5 | Mặt hàng nhiều cấp: cấp lá trống mô tả mà cấp cha có mô tả thì thẻ lô lấy mô tả nào? Và khi trống, in đúng "Loại {mặt hàng}" **không** dấu hai chấm? | Docs dòng 48 chỉ nói "của mặt hàng"; BE hiện in tên hàng thay cho mô tả trống | J7 |

---

## 5. Giới hạn kiểm chứng

- Không chạy UI. Mọi kết luận về FE là **[Suy luận] từ mã**, trừ khi ghi [Đã xác minh].
- SIT chưa kiểm (không truy vấn được).
- Chưa mở prototype `Lap-bien-ban-kiem-ke`; prototype Thẻ lô chỉ đối chiếu 3 dòng docs dẫn.
- Số liệu DEV đã tự chạy lại: `SOURCE_REF` ô `WAREHOUSE_ID` BBKK (SELECTABLE/LOT/PERIODIC_STOCKTAKE), `DOC_TYPE_GRID` 406, ACTION_POLICY BBKK, đếm câu "Chưa có hàng để kiểm kê" = 0, `DECISION_NO` của 5 loại chứng từ. Các số còn lại (19 BBNDK_CL, số kho nhiều Thủ kho, 88 dòng `GOODS`) do sub-agent đếm, tôi chưa chạy lại.
- Dữ liệu DEV không bị ghi. Không sửa code, không sửa docs.

### Các câu SELECT đã chạy lại (DEV)
1. `DOC_TYPE_FIELD` `DOC_TYPE_ID=406 AND FIELD_KEY='WAREHOUSE_ID'`: vị trí `SELECTABLE`, `LOT' THEN 1`, `PERIODIC_STOCKTAKE`.
2. `DOC_TYPE_GRID` `DOC_TYPE_ID=406`: `MIN_ROWS`, `ALLOW_ADD_ROW`, `COALESCE(:LOT_ID`.
3. `DOC_FIELD_RULE` join `DOC_TYPE_FIELD` của `BBKK`, `RULE_KIND='ACTION_POLICY'`; `DOC_FIELD_RULE_ID=13591`.
4. `COUNT(*) FROM DOC_FIELD_RULE WHERE DBMS_LOB.INSTR(RULE_PARAM,'Chưa có hàng để kiểm kê')>0` = 0.
5. `DOC_TYPE_FIELD` `FIELD_KEY='DECISION_NO'` cho `BBNDK_CL, BBKTNK_CL, PNK, BBGN, BCKQ`: vị trí `:METHOD`, `DEFAULT_EXPR`.
