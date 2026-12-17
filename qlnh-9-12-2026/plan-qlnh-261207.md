# Kế hoạch chỉnh sửa QLNH: rà task 261207 so với docs 08/12

Ngày lập: 09/12/2026. Nguồn task: `task-qlnh-261207 (2).md` (18 task).

Mốc đối chiếu:

| Nguồn | Mốc |
|---|---|
| Docs nghiệp vụ | `docs/business` `main` `03f5cd54` (08/12, đã có vòng 60, vòng 61 bổ sung, BA chốt Tích lượng kho) |
| BE | `code/backend` nhánh `thuongtd6/feat/update-qlnh` `8f50cfc51`, package `vn.gov.gdsr.speccore.*` |
| FE | `code/fe-angular` nhánh `thuongtd6/feat/update-qlnh` `28c26bee` |
| DB | DEV (`DTNN_BUSINESS` 10.15.24.105), chỉ đọc. SIT: kết nối timeout, không kiểm được |

## Cập nhật cuối ngày 09/12

| Hạng mục | Trạng thái |
|---|---|
| Code | Đã commit, mỗi task một commit. BE: `5deb38030` #2 (bỏ KT1 trong BPMN CLKK), `f8dbfad51` #6/#8 (kg + 4 script), `70078043e` #16 (cờ `skipNoAccount`), `2412c284d` #4 (gỡ code Hủy thay của QTK). FE: `b91bd00b` #6 (nhãn kg Danh mục kho), `a26eb8bb` #16 (câu bỏ qua theo cờ). |
| BPMN DEV | `NHAP_LTM_CLKK_DK` v47, `NHAP_LTM_CLKK_CUC` v27 đã deploy 09/12, gộp với bản designer (giữ chuỗi BBLM/BBBGM của QLCL). |
| Script DEV | Đã chạy 09/12 và kiểm DB: 5 script mục 7.5 (thứ tự 1–5) + 2 script kg (`update-tich-luong-kg-261209.sql`, `update-tich-luong-quy-doi-kg-261209.sql`). |
| E2E local | Đạt: #1/#2 cây CLKK không còn KT1; #6/#8 PNK hiện kg; #13 popup xác nhận khi bỏ tick cân (chặn ghi, không submit thật). |
| Chưa kiểm | #12 (cần tài khoản Điểm kho); #15 trên form UI; #2 ca chỉ hàng thừa (DEV không có dữ liệu); refresh-cache trên DEV. |
| SIT | Chưa làm: BPMN, `update-tbnh-luu-nhap-261207.sql` (trước deploy BE), 5 script cấu hình, 2 script kg, script ghi giảm kiểm kê (mục 7.5). |
| Code theo BA 09/12 | Xong: #4 R03, #7, #8, #9, #17, #18 (mục 7.8). Script `update-tich-luong-ghi-giam-kiem-ke-261209.sql` đã chạy DEV 10/12, SIT chưa. |
| Rủi ro | BPMN CLKK ở repo **lệch** bản DEV (DEV có chuỗi BBLM/BBBGM sửa bằng designer). Deploy lại từ repo sẽ đè mất chuỗi QLCL; phải gộp như lần 09/12. [Suy luận] Phiên bản CLKK đang chạy dở vẫn đi theo định nghĩa cũ. |

Quy ước nhãn: **[Đã xác minh]** đã đọc code/docs hoặc truy vấn DB thật. **[Suy luận]** rút ra từ code, chưa chạy thử. **[Chưa xác minh]** chưa có cách kiểm.

---

## 1. Tổng quan và phạm vi rà soát

### 1.1 Bối cảnh
- File task là bảng rà 18 task QLNH, lập 07/12, rà lại 2 lần ngày 08/12.
- **Cả 18 task đã có commit ngày 07/12** (một phần do danglinh2709, TruongVT3 làm ngày 03–09/12). Mọi commit đều nằm trong HEAD hai nhánh [Đã xác minh].
- Sau các commit đó, docs đổi thêm 3 điểm:
  - **Vòng 61 bổ sung** (`149251c0`): nhánh kiểm kê bỏ KT1.
  - **BA chốt Tích lượng kho 08/12**: mở lại cột ở Số dư khởi tạo, đổi tấn → kg.
  - **Prototype `bf915a28`**: luật 7 ngày + Đơn giá > 0. SaCTM chốt 09/12 (Q-7.2): **làm theo prototype**, md sửa theo sau.
- Vì vậy báo cáo này **không phân tích lại từ đầu**. Nó tập trung vào **khoảng hở còn lại** giữa code, cấu hình và DB hiện tại với docs hiện tại.

### 1.2 Cách làm
1. Đọc toàn bộ file task, tách 18 task.
2. Mở từng dòng md được trích dẫn, kiểm lại số dòng.
3. Đọc diff các commit 07/12–09/12, truy luồng FE → API → service → repository.
4. Truy vấn DB DEV (chỉ SELECT):
   - cấu hình `DOC_TYPE_FIELD`, `DOC_FIELD_RULE`, `AP_DOMAIN`;
   - BPMN đã deploy (`ACT_RE_PROCDEF`, `ACT_GE_BYTEARRAY`);
   - dữ liệu `WAREHOUSE`, `STOCK_INVENTORY_DETAIL`.

### 1.3 Giới hạn kiểm chứng
- **Không chạy Playwright trên UI.**
  - Local :4400 chưa dựng.
  - DEV là môi trường dùng chung: các luồng cần kiểm (Gửi duyệt, Kết thúc, Hủy) đều ghi dữ liệu thật.
  - Kết luận về hành vi UI trong báo cáo là **[Suy luận] từ code**. E2E local để ở bước triển khai.
- **SIT không truy vấn được** (NJS-510 timeout tới 10.0.1.111). Mọi trạng thái SIT là **[Chưa xác minh]**.
- Không sửa code, không ghi DB.

---

## 2. Danh sách task và phân loại

| # | Task | Hiện trạng | Phân loại | Mức |
|---|---|---|---|---|
| 1 | T6' Kết thúc kiểm kê chỉ hàng thừa | BE xong; BPMN CLKK lên DEV 09/12 | Còn E2E ca chỉ hàng thừa + SIT | Medium |
| 2 | T17 BCKQ ca chỉ hàng thừa + bỏ KT1 nhánh kiểm kê | Đã bỏ KT1 (chưa commit); CLKK_DK v47 / CUC v27 lên DEV 09/12; E2E local cây không còn KT1 | Còn SIT | High |
| 3 | T24 Cây ĐCNB + thứ tự KT3 | Xong ở repo và engine DEV | Còn E2E + deploy SIT | Low |
| 4 | T25 Quản trị kho chỉ đổi người ký | Luật chính xong; R03 (đổi người được Hủy ở bản Đã duyệt) xong code BE + FE, chưa commit | Còn E2E | High |
| 5 | T9 TBNH Lưu nháp | Đáp ứng | Còn chạy script SIT | Low |
| 6 | T5 Sức chứa PNK lúc duyệt | Nhãn kg (chưa commit); script câu báo + 2 script kg đã chạy DEV 09/12; E2E local PNK hiện kg | Còn SIT | High |
| 7 | T15 Số dư khởi tạo | Cột kg + LT·Muối chỉ đọc xong; bỏ `checkArea`, thêm luật 7 ngày + Đơn giá > 0 (chưa commit) | Còn E2E | Medium |
| 8 | T14 Tra cứu tồn | Đáp ứng; ghi giảm kiểm kê không còn làm giảm tích lượng (script đã chạy DEV 10/12) | Chạy script `update-tich-luong-ghi-giam-kiem-ke-261209.sql` trên SIT | Medium |
| 9 | T28 Lỗi cũ B27 | BE đã đủ; FE thêm ngưỡng trên LNK (chưa commit) | Còn E2E | Low |
| 10 | T4 Ghi giảm kiểm kê | Đáp ứng (chưa E2E) | Chỉ còn E2E | Low |
| 11 | T7 Gửi duyệt BCKK | Đáp ứng | Chỉ còn E2E | Low |
| 12 | T13 QLVB user Điểm kho/Kho | Code xong; script đã chạy DEV 09/12 | Còn E2E (cần tài khoản Điểm kho) + SIT | Medium |
| 13 | T21 BKCH bỏ tick cân | Code xong; script đã chạy DEV 09/12; E2E local popup đạt | Còn SIT | Low |
| 14 | T29 Thẻ kho chi tiết | Đáp ứng | Chỉ còn E2E | Low |
| 15 | DML cấu hình | Script đã chạy DEV 09/12, kiểm DB đạt | Còn E2E form UI + SIT | Medium |
| 16 | Bỏ qua chân ký không tài khoản ký số | Đã thêm cờ `skipNoAccount`, FE chỉ hiện câu bỏ qua khi cờ bật (chưa commit) | Còn E2E | Medium |
| 17 | Nút Tải file popup Xem văn bản | Tải file mọi trạng thái, In chỉ Đã duyệt (chưa commit) | Còn E2E | Low |
| 18 | Ký liên đơn vị qua popup Xem văn bản | Bỏ cây rút gọn, QTK đơn vị đến đổi chân đơn vị đi, Hủy qua Việc đã thực hiện (xong). **Chuông để đợt sau** | Còn E2E; chuông | Medium |

Tóm tắt theo phân loại (cập nhật 09/12):
- **Đã làm, lên DEV 09/12:** #1, #2, #6, #8, #12, #13, #15. #16 xong code, chưa E2E.
- **Cần xác minh thêm:** #3 (độ kín chỉ hiện với Gạo).
- **BA đã trả lời 09/12** (`ba-reply-261209-phan-hoi-cau-hoi-nhap-hang.md`): #4, #7, #8, #9, #17, #18 đã sửa code (chưa commit), xem mục 7.8.
- **Không còn việc code:** #5, #10, #11, #14 (chỉ E2E và script SIT).
- **Còn lại cho mọi task đã làm:** lặp script + BPMN trên SIT.

---

## 3. Phân tích chi tiết từng task

### #1 – T6' Kết thúc kiểm kê khi chỉ có hàng thừa
- **Yêu cầu:** chỉ có hàng thừa thì Kết thúc luôn, không cần QĐ xử lý chênh lệch.
- **Docs:** `nhap-hang/0-thiet-ke-tong-quan.md:473`. Vòng 61 H5: hàng thừa không sinh hồ sơ QLCL.
- **Hiện trạng BE [Đã xác minh]:**
  - `DocStocktakeRules.Diff(difference, shortage, known)` có `needsResolution()`.
  - `DocExecutionStatusService.requireStocktakeResolved` (`:654–692`, điều kiện `:683`) chỉ đòi QĐ khi có dòng thiếu. File task trích `:680` là dòng cũ.
  - BC KK Đã duyệt kiểm ở `requireStocktakeReports` (`:699`).
- **Hiện trạng BPMN:**
  - Repo [Đã xác minh]: `NHAP_LTM_CLKK_DK.bpmn:19` có `finishWhen` thêm vế `STOCKTAKE_HAS_SHORTAGE='false'` (commit `bb1434853`).
  - Engine DEV [Đã xác minh, truy vấn `ACT_GE_BYTEARRAY`]: bản mới nhất `NHAP_LTM_CLKK_DK` v46 và `NHAP_LTM_CLKK_CUC` v26 (deploy 08/12 23:48) **không chứa chuỗi `STOCKTAKE_HAS_SHORTAGE`**. Đây là bản designer DEV (WF_DRAFT), không phải bản repo.
- **Kết luận:**
  - BE đáp ứng md.
  - [Suy luận] Trên DEV, cây vẫn ẩn nút Kết thúc ở ca chỉ hàng thừa vì `finishWhen` trên engine là bản cũ. Nguyên nhân là **deploy/cấu hình**, không phải code.
  - Xử lý chung với #2.

### #2 – T17 BCKQ ca chỉ hàng thừa, và bỏ KT1 ở nhánh kiểm kê
- **Yêu cầu:**
  - (a) BCKQ hiện sau Kết thúc ở ca chỉ hàng thừa.
  - (b) **Mới 08/12:** khối (K) nhánh kiểm kê chỉ có KT2/KT3, **không có KT1** (không BB bàn giao kho, không BB nghiệm thu bảo quản). Màn QLCL nhánh kiểm kê ẩn tab KT1.
- **Docs:**
  - `nhap-hang/nhap-hang/quan-ly-nhap-kho/bao-cao-ket-qua.md:97`.
  - `0-thiet-ke-tong-quan.md:171,233,275`: "KHÔNG có KT1 — BA chốt vòng 61, thay vòng 55 R01".
  - `_quy-uoc/quy-uoc-ql-nk.md:414`.
  - Q&A vòng 61 `:33–41`.
- **Hiện trạng [Đã xác minh]:**
  - (a) Xong ở repo:
    - `NHAP_LTM_CLKK_DK.bpmn:1306` và `NHAP_LTM_CLKK_CUC.bpmn:1041` có `treeWhen` cho BCKQ.
    - `DocDecisionTreeService:748` đưa cờ `STOCKTAKE_HAS_SHORTAGE` vào context.
    - Test `ImportTreeStocktakeSurplusTest`.
  - (b) **Chưa làm:**
    - `NHAP_LTM_CLKK_DK.bpmn` còn `grp_KTK` (dòng 205–332: `sp_BBBGK` :216, `sp_BBNTBQ` :264, flow `KHU_VUC_to_KTK` :329, `KHU_VUC_from_KTK` :332), DI dòng 1566–1630.
    - `NHAP_LTM_CLKK_CUC.bpmn` còn `grp_KTK` dòng 272–400, DI 1376–1530.
  - FE: tab QLCL lấy từ BPMN đã deploy (`process-context.facade.ts:188–198` → `getFlowDefinition` → `flattenStepDocs`). **Không có logic FE riêng cho kiểm kê**: bỏ nhóm trong BPMN thì tab tự mất.
  - Engine DEV:
    - `CLKK_DK` v46 còn `sp_BBNTBQ`, không còn `sp_BBBGK`.
    - `CLKK_CUC` v26 còn cả hai.
    - Cả hai chưa có `STOCKTAKE_HAS_SHORTAGE`.
  - Dữ liệu DEV: dưới nhánh CLKK có **22 BBBGK và 19 BBNTBQ còn hiệu lực**, có bản Dự thảo, Chờ duyệt, Từ chối.
- **Kết luận:**
  - Sai lệch BPMN repo so với docs mới.
  - Engine DEV lệch repo, vì designer DEV deploy đè ngày 08/12.

### #3 – T24 Cây ĐCNB và thứ tự KT3
- **Docs [Đã xác minh]:**
  - `0-thiet-ke-tong-quan.md:244,247,259` (LT·Muối): … → KT3 (lấy mẫu · bàn giao mẫu · Phiếu kiểm nghiệm) → BBGN → KT3 (BB kiểm tra độ kín, chỉ Gạo) → BBĐC → KLCVHT.
  - `:314` (Vật tư): KT3 → BBGN → BBĐC.
  - Câu tóm tắt trong file task "độ kín cuối nhóm KT3" **sai với ĐCNB LT·Muối**; nhận xét ở cột review là đúng.
- **Hiện trạng [Đã xác minh]:**
  - `NHAP_LTM_DCNB.bpmn` có `grp_KTCL_SAU` (:324) → `sp_BBGN` → `grp_KTCL_SAU2` chỉ chứa `sp_BBKTDK` (:575–653); không có KT1/KT2.
  - `ImportTreeVong58Test.dcnbLuongThucChiKt3TachDoiQuanhBienBanGiaoNhan` (:109–125) assert đúng thứ tự; 24 test đạt (build 08/12).
  - Engine DEV: `LTM_DCNB` v50 và `VT_DCNB` v29 đúng thứ tự.
- **Còn lại:**
  - [Chưa xác minh] Node độ kín "chỉ Gạo": BPMN không có điều kiện theo loại hàng. Cần E2E để biết Thóc/Muối có bị ẩn bằng cơ chế khác không.
  - Docs `0-thiet-ke-tong-quan.md:313` còn chữ "khối KT1" ở nhánh VT ĐCNB, mâu thuẫn `:314`.
  - Thiếu BPMNEdge DI cho `KHU_VUC_to_KTCL_SAU2`. Không ảnh hưởng chạy, chỉ ảnh hưởng hiển thị trên designer.

### #4 – T25 Quản trị kho chỉ đổi người ký
- **Docs [Đã xác minh]** (`_quy-uoc/quy-uoc-ql-nk.md`):
  - `:93`: QTK luôn đổi được người ký ở cấp đang chờ; quyền gán ở nút Cục không tính.
  - `:95` (vòng 60 R03): người Phê duyệt gần nhất bị khóa / rời đơn vị → QTK đổi người ký ở bản **Đã duyệt**, bắt buộc lý do, lưu vết; chứng từ giữ Đã duyệt và chữ ký cũ; người mới chỉ được Hủy.
  - `:97`: không Phê duyệt / Từ chối / Hủy thay.
  - `:120`: ai được Hủy.
  - `:448`: nút Hủy luôn ẩn với vai QTK.
  - `luu-kho/the-kho.md:89`.
- **Hiện trạng [Đã xác minh]** (commit `208922ca3`, `262df2af8`, FE `3f4fd52f`):
  - BE `DocSignPermission.noHolderRejectors` bỏ nhánh QTK.
  - `DocBranchUserScope.administerChecker` (:139) chỉ tính `grantsOnce()`, không kế thừa Cục.
  - `BinCardServiceImpl.cancelBinCard` (:393) gọi `cancel(..., false)`.
  - Hủy mọi chứng từ `DOC_HEADER`: `DocHeaderServiceImpl.cancel` (:2012) → `DocHeaderGuards.requireCancelApprover` → `DocWorkflowSupport.lastSigner` (config-engine, :134–156). Không còn đường Hủy thay.
  - FE ẩn Hủy bằng `cancelReservedForOther` (`document-list-row-actions.ts:22`, `my-work-preview.service.ts:116`).
  - API đổi người ký `GET/PUT /{id}/signer-admin` (`DocSignerController:79–92`) → `DocSignerAdminService.doChange` → `isChangeableState` (:266) **chỉ nhận bản Chờ duyệt**. Body chỉ có `{username}`, vết chỉ ghi `log.info`.
- **Còn hở:**
  1. **Ngoại lệ R03 chưa làm**: không có API/nút đổi người ký ở bản Đã duyệt, không có lý do, không lưu vết. Hủy vẫn theo `lastSigner` nên người mới không Hủy được.
  2. Mô tả Swagger `DocSignerController:81` còn "gồm kế thừa từ Cục".
  3. Code chết: `SignerAdminGuard.isCancelAdmin`, `StockCardWorkflowSupport.cancel/cancellable(..., boolean admin)` (inventory-service).
  4. [Suy luận] Chứng từ cũ không có dòng ký trong hệ thống (`lastSigner == null`): `requireLastSigner` bỏ qua, nên ai có quyền ghi, kể cả QTK, đều Hủy được.
- **Nguồn trạng thái tài khoản:**
  - [Đã xác minh] `SYNC_USER.STATUS` (DEV: 730 tài khoản =1, 18 tài khoản =0); `RoleScopeDao` đã lọc `STATUS = 1`.
  - Định nghĩa "rời đơn vị" **chưa có trong docs**.

### #5 – T9 TBNH Lưu nháp
- **Docs:** `thong-bao-nhap-hang.md:115`.
- **Hiện trạng [Đã xác minh]:** đã đáp ứng.
  - BE `a15acf392`: bỏ `requireSendOnly`, bản Dự thảo số tạm `DT-<uuid>`, gửi mới cấp TB-n; Xóa Dự thảo sau Kết thúc theo khoá `finish-delete-draft-doc-types`.
  - BE `76905ac4a`: không điểm kho nào có Trưởng thì hỏi xác nhận (409).
  - FE `1d62e42c`, `07056c94`.
  - Test: `DocImportNoticeDraftTest`, `DocImportNoticeSendCheckTest`, `DocBranchActionGuardTest`.
  - DEV đã có `AP_DOMAIN DOC_EXECUTION_CONFIG.finish-delete-draft-doc-types = TBNH`.
- **Lưu ý:** khóa này nằm trong `ConfigEngineRequiredKeys`; thiếu khóa thì readiness DOWN. **Phải chạy `update-tbnh-luu-nhap-261207.sql` trên SIT trước khi deploy BE.**

### #6 – T5 Sức chứa PNK lúc duyệt
- **Docs [Đã xác minh]:**
  - `danh-muc/danh-muc-kho.md:150,152`: 2 trường "theo khối lượng" (kg), giá trị ×1000; đang sử dụng = Số dư khởi tạo + PNK Đã duyệt − PXK vật tư Đã duyệt.
  - `he-thong/so-du-khoi-tao.md:25`.
  - `phieu-nhap-kho.md:94,192`.
  - Docs còn sót chữ "tấn": `QUC:36` (2 chỗ, chưa có vế Số dư khởi tạo), thân dòng `phieu-nhap-kho.md:94`, `xuat-hang/0-thiet-ke-tong-quan.md:408`.
- **Hiện trạng BE [Đã xác minh]:**
  - Số "còn lại" là nguồn SQL của ô `PNK.WH_REMAINING_CAPACITY` (DOC_TYPE_FIELD 34104), cùng công thức `common/.../StockUsedAreaSql.java:9–30`: `USABLE_CAPACITY − Σ USED_AREA (theo tỷ lệ tồn) − Σ USED_AREA_ADJUSTMENT PXK đã duyệt`, cộng cả cây con. Tổng này **đã gồm dòng Số dư khởi tạo** (`OPENING_QTY`).
  - Lúc Lưu: luật 12295 (`COMPARE WH_USED_AREA LTE WH_REMAINING_CAPACITY`).
  - Lúc Đã duyệt: `StockUsedAreaCapacityGuard.requireWithinCapacity`, gọi từ `StockPostingServiceImpl.post:334–336`. Phủ Phê duyệt cấp cuối, cập nhật duyệt ngoài (`DocExtSignCallbackService:149,186,225`), ký tay (`DocSimSignFlow:129`).
- **Còn hở:**
  1. Nhãn cấu hình DEV vẫn "(tấn)" [Đã xác minh]:
     - field 34104 "Tích lượng kho còn lại (tấn)";
     - field 34105 "Tích lượng kho sử dụng (tấn)";
     - 31433 `PXK.WH_USED_AREA`;
     - MSG luật 12291.
  2. Câu báo luật 12295 vẫn bản cũ: **script `update-pnk-suc-chua-khi-duyet-261207.sql` chưa chạy DEV**.
  3. Danh mục kho còn "tấn":
     - BE `category-service/.../WarehouseExcelService.java:71–72,130–131`, `messages(_vi).properties`, javadoc `Warehouse.java`, `PartnerWarehouseDto.java`;
     - FE `vi.json:1553,1554,1606,1608` (và en.json).
  4. **Dữ liệu chưa quy đổi ×1000** [Đã xác minh DEV]:
     - `WAREHOUSE.USABLE_CAPACITY` trung vị 1000, lớn nhất 100000–1000000;
     - `USED_AREA` số dư Vật tư trung vị 1, nhập Vật tư trung vị 0,33;
     - dải số khớp đơn vị tấn.
     - Trong khi đó commit `a9fde27ce` đã đổi câu báo PXK sang kg, nên **code và dữ liệu đang lệch đơn vị**.
  5. [Suy luận] SQL tổng cộng USED_AREA của **mọi mặt hàng**, không lọc Vật tư. 3 dòng số dư LT·Muối trên DEV còn USED_AREA = 200 đang bị tính vào giới hạn, trái `so-du-khoi-tao.md:24`. Xem #8.

### #7 – T15 Số dư khởi tạo
- **Docs [Đã xác minh]:**
  - `he-thong/so-du-khoi-tao.md:22–25`: cột "Tích lượng kho sử dụng (kg)". Vật tư nhập tay, lưu; LT·Muối = Số lượng, chỉ đọc, không lưu.
  - `:26`: kiểm khi lưu, **không có** luật vượt sức chứa.
  - `:28,30`: chốt là khóa hẳn.
- **Hiện trạng [Đã xác minh]:**
  - Commit `c20212d1b` (bỏ tích lượng, 07/12) đã **bị lật** qua merge `3d8595024` và commit `08e4e752`, `a9fde27ce`, `03ef6186` của danglinh2709. Nhánh `linhdt/import-management` tách ra trước `c20212d1b`, nên khi merge thì `checkArea` quay lại; các commit của danglinh2709 không thêm hàm này, chỉ sửa javadoc của validator [Đã xác minh].
  - `OpeningBalanceValidator.checkAmounts:75–80`: LT·Muối `usedArea = null`; Vật tư bắt buộc ≥ 0.
  - Mặt hàng Vật tư lấy theo `AP_DOMAIN OPENING_BALANCE_PARAM/AREA_CATEGORY_CODES` (`OpeningBalanceServiceImpl:165–169`).
  - FE `opening-balance-line-dialog.component.ts`, `opening-balance.util.ts:125–136`.
  - **Không có** luật 7 ngày, không có Đơn giá > 0 (`requireUnlocked`; Đơn giá chỉ chặn âm `:69`). Đúng md; prototype `bf915a28` không được áp.
- **Còn hở:**
  - `OpeningBalanceValidator.validate:56` → `checkArea:113–140` (dùng `OpeningBalanceAreaSource`, tham số `AREA_REMAINING_SOURCE = PNK.WH_REMAINING_CAPACITY`) vẫn **chặn vượt sức chứa ngay ở màn Số dư khởi tạo**. md không quy định luật này.
  - `checkArea` có từ trước 29/11 (`git log -S`); không có commit nào ghi BA chốt.
  - [Suy luận] Khi dữ liệu sức chứa còn theo tấn mà người dùng nhập kg, màn này chặn nhầm.

### #8 – T14 Tra cứu tồn
- **Docs [Đã xác minh]:**
  - `tra-cuu/tra-cuu-hang-ton-kho.md:244`: không có cột tích lượng. File task trích `:243` là lệch 1 dòng.
  - Xuất hàng `xuat-hang/phieu-xuat-kho/phieu-xuat-kho.md:336`: PXK LT·Muối không trừ tích lượng.
- **Hiện trạng [Đã xác minh]:**
  - `inventory-service` `StockInventoryDto` và lookup/QR không còn `usedArea`; vẫn giữ lưu trữ và tính toán.
  - FE `stock-inventory` không còn `usedArea`.
  - `StockUsedArea.ofEquipmentExportVoucher:42–49` trả null nếu không phải PXK Vật tư, nên PXK LT·Muối không ghi `RELEASED`.
- **Còn hở:**
  - 3 dòng số dư LT·Muối trên DEV có USED_AREA (xem #6 mục 5).
  - Comment "tấn" ở `StockLedgerRepository.java:290,296` và `StockPostingRepository.java:121,648,653`.
  - [Suy luận] Công thức chia theo tỷ lệ tồn làm **QĐ ghi giảm kiểm kê cũng giảm tích lượng vật tư**. md chỉ nói PXK vật tư trừ, nên cần BA xác nhận.

### #9 – T28 Lỗi cũ B27
- **Docs [Đã xác minh]:**
  - `phieu-nhap-kho.md:91,194`: ô 10 Ngày ký phiếu ≥ Ngày nhập kho và ≤ hôm nay.
  - `:173,206` và `QUC:86`: chỉ liệt kê "Số văn bản · Ngày phê duyệt · File". **Không có ràng buộc nào cho Ngày phê duyệt.**
- **Hiện trạng [Đã xác minh]:**
  - `DocExternalSignDateRules.requireValid`, gọi trong `DocHeaderServiceImpl.submitExternal` (~:1658): gán `SIGN_DATE := Ngày phê duyệt` rồi chạy mọi luật COMPARE có `SIGN_DATE`. Lý do: `DocSignDateSync` ghi đè `SIGN_DATE` bằng Ngày phê duyệt khi Đã duyệt.
  - FE `ext-approval-min-date.util.ts` (`b54c74c5`) khoá lịch theo ngưỡng dưới.
  - Luật DEV bị kéo theo:
    - PNK 12286 (`≥ RECEIVE_DATE`);
    - LNK 10815 (`≥ DOC_DATE`);
    - LNK 10817 (`DEADLINE_DATE ≥ SIGN_DATE`, MSG `' '`);
    - BKCH 11373;
    - **BKCH_X 8097 (chiều xuất)**.
  - Báo trùng kèm số chứng từ: `DocFieldValidationService` + token `{DUP_DOC_NO}`. DEV đã có câu mới (rule 10895/10896/12484) từ script khác. Script nhánh `update-unique-scoped-so-trung-261207.sql` khớp theo câu cũ, **chạy sẽ ra 0 dòng**.
  - Sổ/thẻ: `StockLedgerRepository.unmarkedCardHistoryRows` bỏ `TRUNC(SYSDATE)`, thêm `h.STATUS = 1`; chứng từ Đã hủy vốn bị loại vì chỉ lấy `APPROVAL_STATUS = approved`.
- **Còn hở:**
  - Ràng buộc Ngày phê duyệt **vượt md** và lan sang LNK, BKCH, BKCH_X xuất.
  - [Suy luận] Ngưỡng trên (LNK 10817) không khoá lịch FE, nên BE chặn với câu báo rỗng.

### #10 – T4 Ghi giảm kiểm kê
- **Docs:** `luu-kho/the-kiem-ke.md:139`.
- **Hiện trạng [Đã xác minh]:** đã đáp ứng (chưa E2E).
  - `StockStocktakeAdjustment.sync` lấy BBKK Đã duyệt của nhánh (`minutesOf`, lọc Chi cục).
  - `DocStocktakeRules.shortageOf` chỉ lấy dòng thiếu.
  - `consumeLots` trừ đúng lô cùng đơn giá; không có giá thì FIFO.
  - Test `StockStocktakeAdjustmentTest`.
  - md còn ghi "[Unverified] cách ghi nhận — SA/Dev".

### #11 – T7 Gửi duyệt BCKK
- **Docs:** `quyet-dinh/chi-cuc-bc-kk-de-xuat.md:63`, `chi-cuc-bc-kk-khong-cl.md:61`.
- **Hiện trạng [Đã xác minh]:** đã đáp ứng.
  - `DocHeaderGuards.requireStocktakeReportSubmittable` gọi trong `validateStoredForSubmit` (`DocHeaderServiceImpl:1534`); `submit()` gọi ở :1347 trước `dispatchSubmit`, nên áp cả ký trong lẫn ký ngoài.
  - Test `DocHeaderSubmitStocktakeReportTest`.

### #12 – T13 QLVB user Điểm kho/Kho
- **Docs:** `nhap-hang/quan-ly-van-ban.md:59`.
- **Hiện trạng:**
  - [Đã xác minh] `DocumentManagementAccess.appliesWrite` áp kiểm cấp/đơn vị cho chiều Nhập (`e6d54ebbf`).
  - [Đã xác minh] `7a997685a` (Tuyen Ho Duc) bật `ownUnit` cho search/searchAll/getById: chỉ thu hẹp phạm vi **xem** của danh sách QLVB cho đồng bộ với danh sách nhập hàng, không đụng luật ghi (`appliesWrite`, `requireWritable`). Không ảnh hưởng #12.
  - [Đã xác minh] DB DEV field 21123 (QDNH) và 33847 (TTNH) `ISSUER_LEVEL` **vẫn nguồn cũ**: script `update-qlvb-cap-don-vi-nhap-261207.sql` chưa chạy.
- **Rủi ro [Suy luận]:** user chỉ có quyền kho thấy ô khoá ở "Cấp Cục" (3), trong khi BE suy ra cấp 4, nên `requireWritable` báo lỗi. Tức là code đã lên nhưng cấu hình chưa lên **có thể chặn nhầm**.

### #13 – T21 BKCH bỏ tick phương pháp cân
- **Docs:** `quan-ly-nhap-kho/bang-ke-can-hang.md:100`.
- **Hiện trạng:**
  - [Đã xác minh] FE `972fca52` `confirmGridRowsOnChange` đọc `confirmOnChangeSpecs` từ ACTION_POLICY.
  - [Đã xác minh] BE `4f0188d84` `DocTypeConfigKeyValidator` (category-service) nhận dạng object.
  - [Đã xác minh] **DEV chưa có rule `confirmOnChange` cho BKCH**: script `update-bkch-bo-tich-phuong-phap-can-261207.sql` chưa chạy.
- Câu chữ popup do dev đặt, chưa có trong md.

### #14 – T29 Thẻ kho chi tiết
- **Docs:** `luu-kho/the-kho.md:179` (vòng 55 R07), `:93` (không checkbox, không Xóa hàng loạt).
- **Hiện trạng [Đã xác minh]:** đã đáp ứng.
  - `BinCardDetailComponent.rebuildLocationTree` dùng `StorageLocationScopeService` + `permittedSiteRoots` (`4070bb9a`).
  - Thư mục `bin-card` không còn checkbox; BE bỏ `delete-many` (`37ad2c4c`, `35c913c6c`).
  - Test `bin-card-detail.component.spec`.

### #15 – DML cấu hình
Script: `config-engine-service/src/main/resources/db/update-cau-hinh-qlnh-261207.sql` (+ ROLLBACK). Trạng thái DEV [Đã xác minh, truy vấn `DOC_TYPE_FIELD`/`DOC_FIELD_RULE`]:

| Mục | Field/rule | DEV hiện tại | Kết luận |
|---|---|---|---|
| BBKK giờ kiểm kê | 12474 `DOC_DATE` | DATETIME, REQUIRED + MAX, `DEFAULT_EXPR` null, sửa lần cuối 07/11 | Chưa chạy (kèm `update-bbkk-ngay-kiem-ke-gio-261203.sql`) |
| BKCH Ngày lập bắt buộc | 32686 | Chỉ có MAX, **không REQUIRED** | Chưa chạy |
| LNK hạn ≥ ngày lập | 32239 `DEADLINE_DATE` | Chỉ COMPARE `SIGN_DATE` + REQUIRED, không có COMPARE `DOC_DATE` | Chưa chạy |
| LNK câu báo | rule 10817 | MSG `' '` | Chưa chạy |
| KLCVHT Bên A | 5488 / 5489 | INPUT / SELECT STATIC, sửa lần cuối 25/11 | Chưa chạy |
| BBGN Số bao | 35360 `BAG_QTY` (DOC_TYPE 403) | Đã có (script `bbgn-bang-hang-261208`), VISIBLE_WHEN gồm `NHAP_DCGCC` | Đã có; script #15 bỏ qua nhánh IF |

### #16 – Bỏ qua chân ký không có tài khoản ký số
- **Docs [Đã xác minh]:** `QUC:155`. Bỏ qua chân không có tài khoản ký số kèm câu "Chứng từ sẽ bỏ qua chân X…"; ĐCNB không đổi; QTK không còn Từ chối thay.
- **Hiện trạng [Đã xác minh]:**
  - `lib-approval` `ApprovalEngine.assignNext`: task chưa giao, vai thuộc `ApproverResolver.NO_ACCOUNT_SIGN_ROLES = {DELIVERER, RECEIVER, TEST_ORG_REP}` (:101) thì tự hoàn tất, không ghi chữ ký.
  - `DocApprovalEngineAdapter.skipNoAccountSteps`: chỉ bật cho chứng từ nhập, trừ `NHAP_DCNB` và QLCL.
  - FE `signer-plan-view.util.ts:133–142` thêm câu cảnh báo, gọi từ `signer-plan-dialog.helpers.ts:89`.
- **Còn hở:**
  1. [Suy luận] Câu cảnh báo FE hiện cho **mọi** loại chứng từ có chân không tài khoản (`document-list-submit-actions.ts:110`, workspace), **kể cả QLCL và chiều xuất**, trong khi BE vẫn dừng ở các loại đó. Câu "sẽ bỏ qua" sai ở các màn này.
  2. `DocSignPermission.noHolderRejectors` (:84) và `creatorAtNoAccountStep` vẫn còn, phục vụ bản đã dừng từ trước. Docs nói không còn chân dừng, cần quyết định giữ hay dọn.
  3. [Chưa xác minh] `signRole` trên BPMN đã deploy (DEV/SIT) có khớp 3 vai trên không, đặc biệt KLCVHT "Đại diện nhà thầu".
  4. [Chưa xác minh] Bản in để trống ô chân bị bỏ qua (`refreshIfUnsigned` in tên người ký dự kiến).

### #17 – Nút Tải file trên popup Xem văn bản
- **Docs [Đã xác minh]:**
  - `QUC:364`: Tải file · In · Đóng, Tải file trước In, **chỉ nhập hàng**.
  - `xuat-hang/0-thiet-ke-tong-quan.md:397` (07/12): **mọi chứng từ xuất** có Tải file, "Phân hệ Nhập hàng không có nút này".
  - Hai md **mâu thuẫn**.
- **Hiện trạng [Đã xác minh]:**
  - `document-print-preview-dialog.component.ts:132–155`: nút `documentPrint.exportPdf`, nhãn "Tải file" (`vi.json:6574`), đứng trước In khi `canPrintExport && !hideExportPdf`.
  - Cờ `downloadFirst` của `bd7b644b` đã được thay bằng cách làm của TruongVT3 (`9ef3af8f`), không còn hai bản trùng.
  - Nhập: chỉ hiện khi Đã duyệt, tên file `documentDownloadBase(tên màn, số)`.
  - Xuất (`026efa7e`): hiện ở mọi chứng từ xuất, tên file = số văn bản.

### #18 – Ký liên đơn vị qua popup Xem văn bản (vòng 60 R01)
- **Docs [Đã xác minh]:**
  - `QUC:252`, `0-thiet-ke-tong-quan.md:344,362,570`: người ký đơn vị khác không thấy trên danh sách/Tra cứu; vào qua Việc của tôi (và Thông báo) → popup có Phê duyệt/Từ chối; không mở cây.
  - `_quy-uoc/phan-quyen-dieu-chuyen-noi-bo.md:21,134` còn giới hạn ở ĐCNB.
- **Hiện trạng [Đã xác minh]:**
  - BE `f7a8f40b2` xóa `DocSignerListScope`: danh sách và xuất file chỉ theo phạm vi kho.
  - `DocAssignedSignerAccess.runSigned` cho người đã ký ngoài phạm vi kho Hủy được.
  - FE `cef85127`, `da9fa6d1`: `MyWorkPreviewService.openDocument` mở popup có Phê duyệt / Từ chối / Đổi người ký / Hủy.
- **Còn hở:**
  - `dtnn-notification.component.ts:76–92`: Thông báo (chuông) vẫn điều hướng theo link, không mở popup.
  - BE còn cây rút gọn vòng 31 (`DocDecisionTreeService:483–506` `setSignerOnly`, `DocHeaderController:451`).
  - md chưa định nghĩa Thông báo.

---

## 4. Đối chiếu Task – Docs – FE – BE

| # | Docs yêu cầu | FE hiện tại | BE / cấu hình hiện tại | Sai lệch còn lại | Loại |
|---|---|---|---|---|---|
| 1 | Chỉ thừa → Kết thúc không cần QĐ (`0-TK:473`) | Cây theo BPMN | `requireStocktakeResolved:683` đúng; engine DEV thiếu `STOCKTAKE_HAS_SHORTAGE` | Engine DEV lệch repo | Deploy |
| 2 | BCKQ sau Kết thúc; kiểm kê không KT1 (`0-TK:171,233,275`, `QUC:414`) | Tab theo BPMN, không cần sửa | BPMN còn `grp_KTK`; engine DEV lệch | BPMN repo + engine | BE (BPMN) + deploy + data |
| 3 | ĐCNB: KT3 → BBGN → độ kín → BBĐC (`0-TK:259,314`) | — | Đúng repo + DEV | Chỉ E2E "chỉ Gạo", SIT | Kiểm thử |
| 4 | QTK chỉ đổi người ký; R03 đổi ở Đã duyệt (`QUC:93–97,120,448`) | Ẩn Hủy với QTK; không có nút đổi ở Đã duyệt | `isChangeableState` chỉ Chờ duyệt; Hủy theo `lastSigner` | Thiếu R03 | FE + BE + docs chưa rõ |
| 5 | Lưu nháp → Dự thảo (`TBNH:115`) | Xong | Xong | SIT script | Deploy |
| 6 | Kiểm sức chứa khi Lưu/Duyệt, đơn vị kg (`DMK:150,152`) | Nhãn Danh mục kho còn tấn | Kiểm đủ; nhãn/câu báo DEV còn tấn; dữ liệu theo tấn | Nhãn + dữ liệu | Config + BE + FE + data |
| 7 | Cột kg, Vật tư nhập, LT·Muối chỉ đọc; không luật vượt (`SDKT:22–30`) | Xong | `checkArea` chặn vượt | Luật ngoài md | BE |
| 8 | Không cột tích lượng; PXK LT·Muối không trừ (`TCTK:244`, `PXK:336`) | Xong | Xong; DEV có 3 dòng LT·Muối có USED_AREA | Dữ liệu | Data |
| 9 | Ô 10 ≥ Ngày nhập kho; Ngày phê duyệt không ràng buộc | Khoá lịch theo ngưỡng dưới | COMPARE áp cho Ngày phê duyệt ở PNK/LNK/BKCH/BKCH_X | Vượt md | BE + config (chờ BA) |
| 10 | Ghi giảm theo dòng BBKK (`TKK:139`) | — | Xong | — | — |
| 11 | BCKK chỉ gửi khi mọi BBKK Đã duyệt | — | Xong | — | — |
| 12 | User Điểm kho = user Chi cục (`QLVB:59`) | — | Code xong; field 21123/33847 nguồn cũ | Script chưa chạy | Config |
| 13 | Bỏ tick → hỏi → xóa dòng (`BKCH:100`) | Xong (đọc ACTION_POLICY) | Validator xong; DEV thiếu rule | Script chưa chạy | Config |
| 14 | Cây kho theo quyền; không checkbox (`TK:93,179`) | Xong | Xong | — | — |
| 15 | 5 mục cấu hình | — | 4/5 mục chưa có trên DEV | Script chưa chạy | Config |
| 16 | Bỏ qua chân không tài khoản (`QUC:155`) | Câu cảnh báo hiện mọi loại | Bỏ qua chỉ ở chứng từ nhập (trừ ĐCNB, QLCL) | FE và BE lệch phạm vi | FE + BE |
| 17 | Tải file trước In, chỉ nhập (`QUC:364`) | Có ở cả nhập (Đã duyệt) và xuất | — | Docs nhập vs xuất mâu thuẫn | Docs |
| 18 | Liên đơn vị: popup, không cây (`QUC:252`) | Việc của tôi xong; chuông chưa | Còn cây rút gọn vòng 31 | Lối vào Thông báo | FE + BE (chờ BA) |

Viết tắt: `0-TK` = `nhap-hang/0-thiet-ke-tong-quan.md`; `QUC` = `nhap-hang/_quy-uoc/quy-uoc-ql-nk.md`; `DMK` = `danh-muc/danh-muc-kho.md`; `SDKT` = `he-thong/so-du-khoi-tao.md`; `TCTK` = `tra-cuu/tra-cuu-hang-ton-kho.md`; `PXK` = `xuat-hang/phieu-xuat-kho/phieu-xuat-kho.md`; `TKK` = `luu-kho/the-kiem-ke.md`; `TK` = `luu-kho/the-kho.md`; `QLVB` = `nhap-hang/quan-ly-van-ban.md`; `TBNH` = `.../thong-bao-nhap-hang.md`; `BKCH` = `.../bang-ke-can-hang.md`.

---

## 5. Root cause và bằng chứng

| # | Root cause | Bằng chứng | Mức chắc chắn |
|---|---|---|---|
| 1, 2 | WF_DRAFT trên DEV được designer deploy đè lúc 08/12 23:41–23:48, không có phần sửa của `bb1434853` | Truy vấn `ACT_GE_BYTEARRAY`: `INSTR('STOCKTAKE_HAS_SHORTAGE') = 0` ở CLKK_DK v46, CLKK_CUC v26 | Đã xác minh |
| 2 | Docs đổi 08/12 (vòng 61 bổ sung) sau khi BPMN dựng theo vòng 55 R01 | `149251c0`; BPMN repo còn `grp_KTK` | Đã xác minh |
| 4 | R03 là luật mới vòng 60, chưa được đưa vào code; docs chưa định nghĩa "rời đơn vị" | `DocSignerAdminService.isChangeableState:266`; `QUC:95` | Đã xác minh |
| 6 | Đổi đơn vị chỉ làm ở code/câu báo, chưa có script đổi nhãn và quy đổi dữ liệu | `a9fde27ce` không có `.sql`; nhãn 34104/34105 "(tấn)"; dải số liệu DEV | Đã xác minh (nhãn); suy luận (đơn vị dữ liệu, dựa trên dải số) |
| 6, 8 | SQL "đang sử dụng" không lọc Vật tư; dữ liệu số dư LT·Muối có USED_AREA từ trước 08/12 | `StockUsedAreaSql.java:9–30`; 3 dòng DEV USED_AREA = 200 | Đã xác minh (dữ liệu); suy luận (ảnh hưởng) |
| 7 | Merge `3d8595024` đưa lại `checkArea` có từ trước 29/11 | `git log -S checkArea`; `OpeningBalanceValidator:56,113` | Đã xác minh |
| 9 | `DocSignDateSync` (Jira) ghi đè `SIGN_DATE` bằng Ngày phê duyệt, nên mọi luật COMPARE trên `SIGN_DATE` được áp cho Ngày phê duyệt | `DocExternalSignDateRules.requireValid`; rule 12286/10815/10817/11373/8097 | Đã xác minh |
| 12, 13, 15 | Code đã lên nhưng script cấu hình chưa chạy DEV | Truy vấn field 21123/33847/12474/32686/32239/5488/5489, ACTION_POLICY BKCH | Đã xác minh |
| 16 | FE tự quyết hiện câu theo vai, không biết BE có bật bỏ qua cho loại chứng từ đó không | `signer-plan-view.util.ts:133`, `DocApprovalEngineAdapter.skipNoAccountSteps` | Suy luận (chưa E2E QLCL/xuất) |
| 17 | Hai BA viết hai md trái nhau | `QUC:364` vs `xuat-hang/0-thiet-ke-tong-quan.md:397` | Đã xác minh |
| 18 | Lối vào từ Thông báo chưa được định nghĩa | `dtnn-notification.component.ts:76–92`; `QUC:252` | Đã xác minh |

---

## 6. Phạm vi ảnh hưởng và rủi ro

| # | Thành phần ảnh hưởng | Luồng regression | Rủi ro dữ liệu / môi trường | Mức |
|---|---|---|---|---|
| 1, 2 | BPMN CLKK_DK, CLKK_CUC; engine DEV/SIT; tab QLCL nhánh kiểm kê | Cây kiểm kê (thiếu / thừa / không chênh lệch), Kết thúc, BCKQ; Nhập khác vẫn có KT1 | Process instance đang chạy trên định nghĩa cũ; designer có thể deploy đè lại | High |
| 3 | — | Cây ĐCNB LT·Muối, VT | Chỉ SIT | Low |
| 4 | `DocSignerAdminService`, `DocHeaderGuards`, `DocWorkflowSupport`, FE danh sách / workspace / my-work | Hủy mọi chứng từ nhập; Đổi người ký Chờ duyệt; Thẻ kho, Thẻ kiểm kê | Đổi luật Hủy dùng chung mọi chứng từ nhập | High |
| 6, 7, 8 | Danh mục kho, PNK, PXK vật tư, Số dư khởi tạo, Thẻ kiểm kê, Báo cáo tích lượng | Lưu/Duyệt PNK vật tư (trong, ngoài, ký tay), PXK vật tư + Hủy, nhập Excel Danh mục kho | Quy đổi ×1000 chạy 2 lần; DEV và SIT khác dữ liệu; đổi nhãn sang kg mà chưa quy đổi thì chặn nhầm hàng loạt | High |
| 9 | Luật COMPARE PNK/LNK/BKCH/**BKCH_X (xuất)** | Ký ngoài PNK, LNK, BKCH nhập và xuất | Ảnh hưởng phân hệ xuất | Medium |
| 12 | QLVB chiều Nhập | Lập/sửa QĐ, TTNH theo user Cục, Chi cục, Điểm kho | Code lên mà chưa có cấu hình thì chặn nhầm | Medium |
| 13, 15 | `DOC_TYPE_FIELD`, `DOC_FIELD_RULE`, ACTION_POLICY | BKCH, BBKK, LNK, KLCVHT, BBGN | Phải refresh-cache; script khoá theo id, mà id DEV/SIT có thể khác | Medium |
| 16 | `lib-approval`, signer plan FE | Trình ký PNK, BKCH, BBĐC, BBGN, KLCVHT; ĐCNB, QLCL, xuất không đổi | Bản đang dừng ở chân không tài khoản | Medium |
| 17 | Popup Xem văn bản (dùng chung nhập/xuất) | In, Tải file nhập và xuất | — | Low |
| 18 | Thông báo, cây rút gọn | Mở chứng từ từ chuông; ký liên đơn vị ĐCNB | — | Medium |

---

## 7. Kế hoạch chỉnh sửa FE / BE / Database

Chỉ liệt kê task còn việc. #5, #10, #11, #14 không có việc code.

### 7.1 #2 (kèm #1) – Bỏ KT1 nhánh kiểm kê, đưa BPMN repo lên engine

| Hạng mục | Nội dung |
|---|---|
| BE (BPMN) | `category-service/src/main/resources/db/nhap-hang-md-20261021/workflows/NHAP_LTM_CLKK_DK.bpmn`: xóa subprocess `grp_KTK` (`sp_BBBGK`, `sp_BBNTBQ`), 2 sequence flow `KHU_VUC_to_KTK` / `KHU_VUC_from_KTK`, các shape/edge DI tương ứng. Làm tương tự với `NHAP_LTM_CLKK_CUC.bpmn` (dòng 272–400, DI 1376–1530). Giữ nguyên `finishWhen`/`treeWhen` có `STOCKTAKE_HAS_SHORTAGE`. |
| BE (test) | `bpm-service/src/test/java/vn/gov/gdsr/speccore/bpm/read/service/impl/ImportTreeVong58Test.java`: thêm test `clkkKhongCoKt1` (assert không có `sp_BBBGK`, `sp_BBNTBQ`; vẫn có KT2/KT3) cho cả DK và CUC; đưa 2 file vào test `engineChapNhanBpmn`. |
| FE | Không sửa: tab lấy từ BPMN (`process-context.facade.ts:188–198`). |
| Deploy | Lấy WF_DRAFT hiện tại của CLKK_DK, CLKK_CUC trên DEV (`by-process-key`), so với repo. Gộp phần đổi tên bước của `a9def3541` và phần designer DEV đã sửa. Rồi `PUT /category/api/wf-draft/update` + `POST /category/api/wf-draft/deploy`. Kiểm lại bằng `INSTR` như mục 5. Sau đó làm SIT. |
| Database | Không đổi schema. Biên bản KT1 đã lập ở nhánh kiểm kê trên DEV là dữ liệu test, không xử lý riêng. |
| Phụ thuộc | Không. |

### 7.2 #4 – Ngoại lệ vòng 60 R03

Đã làm theo BA trả lời Q-4.1–4.3, xem mục 7.8.

### 7.3 #6, #7, #8 – Tích lượng kho (kg)

Chia 2 đợt vì đợt B phụ thuộc quyết định dữ liệu.

**Đợt A – làm ngay (không phụ thuộc quy đổi):**

| Hạng mục | Nội dung |
|---|---|
| Config (script mới, khoá theo `DOC_TYPE_CODE` + `FIELD_KEY`, không theo id) | Đổi LABEL `PNK.WH_REMAINING_CAPACITY`, `PNK.WH_USED_AREA`, `PXK.WH_USED_AREA` sang "(kg)"; đổi MSG luật 12291 sang kg. Chạy cùng đợt với `update-pnk-suc-chua-khi-duyet-261207.sql`. Gọi `PUT /category/api/doc-type/refresh-cache`. |
| Dữ liệu | `UPDATE STOCK_INVENTORY_DETAIL SET USED_AREA = NULL` cho dòng số dư (`OPENING_QTY IS NOT NULL`) có mặt hàng không thuộc `AREA_CATEGORY_CODES` (DEV: 3 dòng). Kèm ROLLBACK lưu giá trị cũ. |
| BE category-service | `WarehouseExcelService.java:71–72,130–131`, `messages(_vi).properties`, javadoc `Warehouse.java`, `PartnerWarehouseDto.java`: tấn → kg. |
| FE | `vi.json:1553,1554,1606,1608` và key tương ứng `en.json`: tấn → kg. |
| BE comment | `StockLedgerRepository.java:290,296`, `StockPostingRepository.java:121,648,653`. |
| #7 | Bỏ lệnh gọi `checkArea` (`OpeningBalanceValidator:56`), lớp `OpeningBalanceAreaSource`, câu báo `openingBalance.validation.area`, phần test trong `OpeningBalanceServiceTest`. Làm theo trả lời Q-7.1: BA bỏ thì xoá như trên; BA giữ thì chỉ sửa javadoc. |

**Đợt B – quy đổi dữ liệu ×1000** (DEV là dữ liệu test: quy đổi bằng script hoặc khởi tạo lại đều được, dev tự chọn):

| Hạng mục | Nội dung |
|---|---|
| Script | Nhân ×1000:<br>• `WAREHOUSE.DESIGN_CAPACITY`, `USABLE_CAPACITY`, `REMAINING_CAPACITY`;<br>• `STOCK_INVENTORY_DETAIL.USED_AREA`;<br>• `STOCK_MOVEMENT_DETAIL.USED_AREA`;<br>• `STOCK_MOVEMENT.RELEASED_USED_AREA`, `USED_AREA_ADJUSTMENT`;<br>• giá trị thuộc tính `WH_USED_AREA` của PNK/PXK (bảng thuộc tính chứng từ: **chưa xác minh tên bảng**). |
| An toàn | Có cờ chống chạy lại (một dòng `AP_DOMAIN` đánh dấu đã chạy), có ROLLBACK chia 1000. Kiểm độ chính xác cột: `NUMBER(18,3)` / `NUMBER(18,2)` đủ chỗ sau ×1000. |
| Thứ tự | Đợt A (nhãn) và đợt B (dữ liệu) **lên cùng một lần deploy** trên mỗi môi trường. Nếu không, người dùng nhập kg vào sức chứa đang lưu theo tấn sẽ bị chặn hàng loạt. |

### 7.4 #9 – Ngày phê duyệt ký ngoài (chờ BA Q-9.1)

| Phương án | Nội dung | Ưu | Nhược |
|---|---|---|---|
| A. Giữ luật, cập nhật md | BA ghi Ngày phê duyệt = Ngày ký phiếu nên áp luật ô 10. Sửa MSG rule 10817; bổ sung ngưỡng trên vào `ext-approval-min-date.util.ts`. | Ít sửa code, giữ đồng bộ `DocSignDateSync` | Áp cả LNK, BKCH, BKCH_X xuất |
| B. Thu hẹp | Thêm `APPLY_WHEN` (vd `SIGN_SUBMIT_MODE<>'EXTERNAL'`) cho rule không muốn áp, hoặc giới hạn `DocExternalSignDateRules` theo danh sách loại chứng từ cấu hình. | Đúng md hiện tại | Ngày phê duyệt có thể < Ngày nhập kho, rồi bị `DocSignDateSync` ghi vào `SIGN_DATE` |

Đề xuất: **phương án A, chỉ áp cho chứng từ nhập**. BKCH_X (xuất) cần hỏi người phụ trách xuất hàng.

Script dọn: `update-unique-scoped-so-trung-261207.sql` lỗi thời trên DEV. Trên SIT chỉ chạy **một** trong hai script báo trùng, sau khi so câu hiện có.

### 7.5 #12, #13, #15 – Chạy script cấu hình

| Thứ tự | Script (`config-engine-service/src/main/resources/db/`) | Task | DEV | SIT |
|---|---|---|---|---|
| 1 | `update-bbkk-ngay-kiem-ke-gio-261203.sql` | #15 (a) | Đã chạy 09/12 | Chưa |
| 2 | `update-cau-hinh-qlnh-261207.sql` | #15 (b, c, d); mục (e) tự bỏ qua | Đã chạy 09/12 | Chưa |
| 3 | `update-qlvb-cap-don-vi-nhap-261207.sql` | #12 | Đã chạy 09/12 | Chưa |
| 4 | `update-bkch-bo-tich-phuong-phap-can-261207.sql` | #13 (deploy category-service trước, vì validator nhận dạng object) | Đã chạy 09/12 | Chưa |
| 5 | `update-pnk-suc-chua-khi-duyet-261207.sql` | #6 (đi cùng đợt A ở 7.3) | Đã chạy 09/12 | Chưa |
| 5a | `update-tich-luong-kg-261209.sql` (nhãn kg, dọn USED_AREA LT·Muối) | #6, #8 | Đã chạy 09/12 | Chưa |
| 5b | `update-tich-luong-quy-doi-kg-261209.sql` (×1000, có cờ chống chạy lại) | #6 | Đã chạy 09/12 | Chưa |
| 6 | `update-tbnh-luu-nhap-261207.sql` | #5, trước khi deploy BE | Đã có (08/12 14:54) | Chưa |
| 7 | `update-tich-luong-ghi-giam-kiem-ke-261209.sql` (nguồn ô PNK `WH_REMAINING_CAPACITY` cộng dòng `STOCKTAKE`) | #8 Q-8.1, cùng đợt deploy config-engine-service | Đã chạy 10/12 09:02 (field 34104, `CO_STOCKTAKE = 1`) | Chưa |
| Sau cùng | `PUT /category/api/doc-type/refresh-cache` | — | Đã gọi 10/12; API ô `WH_REMAINING_CAPACITY` chạy câu mới không lỗi, khớp DB (kho 90429: 99.995.000) | Chưa |

Lưu ý: script khoá theo id thì kiểm id trên SIT trước, vì DEV và SIT có dữ liệu bảng khác nhau. Chạy qua DBeaver theo quy ước hiện hành: không `CREATE TABLE`, tránh `${...}`.

### 7.6 #16 – Câu cảnh báo bỏ qua chân ký theo đúng phạm vi BE

| Hạng mục | Nội dung |
|---|---|
| BE | Signer plan trả thêm cờ `skipNoAccount` (bool), tính bằng cùng điều kiện với `DocApprovalEngineAdapter.skipNoAccountSteps`. |
| FE | `signer-plan-view.util.ts:133–142`: chỉ hiện câu "Chứng từ sẽ bỏ qua chân X…" khi `skipNoAccount = true`; các loại còn lại giữ câu cũ. Áp cho `document-list-submit-actions.ts:110` và nhánh workspace. |
| Dữ liệu | Đếm chứng từ đang dừng ở chân không tài khoản trên DEV/SIT. Nếu = 0 thì có thể bỏ `noHolderRejectors` / `creatorAtNoAccountStep`; nếu > 0 thì giữ đến khi xử lý xong. |
| Kiểm | `signRole` trên BPMN đã deploy có `DELIVERER` / `RECEIVER` / `TEST_ORG_REP` đúng chân; KLCVHT "Đại diện nhà thầu" map vào vai nào. |

### 7.7 #17, #18

Đã làm theo BA trả lời Q-17.1, Q-18.1–18.4, xem mục 7.8. Chuông (Q-18.1) để đợt sau.

### 7.8 Sửa theo BA trả lời 09/12 (chưa commit)

| Task | Docs yêu cầu | BE | FE |
|---|---|---|---|
| #7 Q-7.1 | Số dư khởi tạo không chặn vượt sức chứa | Bỏ `checkArea` + `OpeningBalanceAreaSource` + câu báo | — |
| #7 Q-7.2 | Sửa/xóa trong 7 ngày sau Chốt, Đơn giá > 0 | `OpeningBalanceValidator` / `ServiceImpl` / `Context` | Màn + popup dòng Số dư khởi tạo |
| #8 Q-8.1 | Ghi giảm kiểm kê không giảm tích lượng | `StockStocktakeAdjustment.keepUsedArea` ghi phần bù vào `STOCK_MOVEMENT.USED_AREA_ADJUSTMENT`; `StockUsedAreaSql` cộng dòng `STOCKTAKE` | — |
| #9 Q-9.1 | Ngày phê duyệt ký ngoài: PNK ≥ Ngày nhập kho; LNK ≥ Ngày lập, ≤ Có giá trị đến; BKCH ≥ Ngày lập | Đã đủ | `extApprovalMaxDate`; popup Trình duyệt bên ngoài chặn ngày sau mốc LNK |
| #17 Q-17.1 | Nhập hàng: Tải file mọi trạng thái, In chỉ Đã duyệt | — | Cờ `downloadAlways` popup Xem văn bản (workspace, Việc của tôi) |
| #18 Q-18.1 | Không dùng cây rút gọn cho mọi ca ký liên đơn vị | Gỡ nhánh cây rút gọn ở `DocDecisionTreeService` | — |
| #18 Q-18.3 | Hủy qua Việc đã thực hiện, gồm cả người được giao quyền Hủy | `MyWorkJdbcRepository.DONE_SQL` thêm bản Đã duyệt mà mình là người được giao quyền Hủy | Nút Hủy theo `cancelUser` sẵn có |
| #18 Q-18.4 | QTK đơn vị đến đổi người ký mọi cấp, kể cả chân đơn vị đi | `DocSignerAdminService` bỏ chặn bước của đơn vị đi; `DocAssignedSignerAccess`, `DocTransferOrigin` | — |
| #4 Q-4.1–4.2 (R03) | QTK đổi người được Hủy ở bản Đã duyệt khi người duyệt cuối bị khóa / rời đơn vị; lý do bắt buộc; lưu vết; áp cả Thẻ kho, Thẻ kiểm kê; hiện trong lịch sử ký | Xem dưới | Xem dưới |
| #4 Q-4.3 | QTK kiêm người duyệt cuối được Hủy (theo người) | Đã đúng: Hủy xét `lastSigner` theo người, không theo vai | Đã đúng: không ẩn Hủy theo vai |

**R03 – cách làm:**

- **Điều kiện nút "Đổi người ký" ở bản Đã duyệt** (chỉ màn chi tiết): chứng từ nhập / Thẻ kho / Thẻ kiểm kê Đã duyệt, còn Hủy được, người gọi là QTK của Chi cục, người được Hủy hiện tại bị khóa (`SYNC_USER.STATUS ≠ 1`) hoặc rời đơn vị.
- **"Rời đơn vị"** = không còn quyền Xem ở kho của chứng từ. [Suy luận] Kiểm theo `WAREHOUSE_PERMISSION` trên Chi cục của chứng từ (cả nút cha lẫn cây con); mất quyền thao tác mà còn Xem thì không tính.
- **Danh sách chọn:** người có vai ký của cấp duyệt cuối, trong Chi cục của chứng từ. Duyệt ngoài: người có quyền thao tác ở kho.
- **Lưu vết, không đổi schema:** mỗi lượt đổi là một dòng `DOC_SIGNATURE` với `OWNER_TABLE='CANCEL_DELEGATE'`, `SIGN_ROLE` = bảng chứng từ, `POSITION` = người cũ, `EXT_REF` = người mới, `REJECT_REASON` = lý do, `CREATED_BY` / `CREATED_AT` = QTK / thời điểm. Bản ghi cũ đọc `DOC_SIGNATURE` không thấy dòng này.
- **Hiệu lực:** chứng từ giữ Đã duyệt và chữ ký cũ. Người mới chỉ được Hủy. Lượt đổi hết hiệu lực khi chứng từ được duyệt lại sau Hủy.
- **API:** `GET …/{id}/signer-admin/approved/options`, `PUT …/{id}/signer-admin/approved` body `{username, reason}` (lý do ≤ 1000 ký tự) ở `business-minutes`, `bin-card`, `stock-card`.
- **FE:** popup chọn người mới + lý do; khối "Lịch sử đổi người ký" dưới chuỗi ký của bản Đã duyệt (chứng từ động, Thẻ kho, Thẻ kiểm kê).

**Khoảng hở cấu hình (vòng 65, chưa có script):**

- Q-DC.1: nguồn HĐVC (field 32234 / 34093) nhận mọi QĐ tổ tiên / con, chưa chỉ QĐ gốc cây; LNK thiếu lọc theo điểm kho.
- Q-DC.2: field 21121 còn nhận QĐ giao chỉ tiêu làm căn cứ ĐCNB.
- Q-18.2: danh sách lọc theo quyền kho, chưa theo cấu trúc chứng từ. Người đơn vị đi có quyền Xem kho đơn vị đến vẫn thấy chứng từ.

**Trả lời câu hỏi ngược của BA:**

- Q15 (Q-8.1): trước khi sửa, tích lượng tính theo tỷ lệ tồn còn lại của lô (`StockUsedAreaSql.java:11`, HEAD). Ghi giảm kiểm kê trừ số lượng lô (`StockStocktakeAdjustment.java:165`, HEAD) nên tích lượng giảm theo. Đã sửa như bảng trên.
- Q16 (Q-9.1): mốc Ngày ký LNK / BKCH trên cấu hình DEV khớp đề xuất BA.

**Việc sửa md BA giao dev (chưa làm):** `0-thiet-ke-tong-quan.md §3.5.3` (Q1), căn cứ ĐCNB 3 loại QĐ (Q3), `phan-quyen-dieu-chuyen-noi-bo.md` (Q5, Q7), `quy-uoc-ql-nk.md` R03 + §Hủy + `:448` (Q7, Q9, Q11), `phieu-nhap-kho.md` 3 chỗ kg (Q12), `so-du-khoi-tao.md:28,30` (Q14), Ngày phê duyệt (Q16), `bang-ke-can-hang.md` câu bỏ tick cân (Q17), `bien-ban-giao-nhan.md:123` (Q18). Vòng 65 BA đã tự sửa Q1, Q3, Q9, Q11, Q14, Q16, Q17, Q18 ở nhánh `sactm-v109`; còn lại kiểm khi nhánh đó vào `main`.

**Kiểm thử:** BE `common` 194, `config-engine` 3140 (68 bỏ qua), `inventory` 1486 đều đạt. FE `tsc` sạch; biome 0 lỗi; Karma 6975/6976, 1 lỗi ở spec đo pixel của report-viewer (không thuộc thay đổi).

**E2E local R03 (09/12, chỉ mở popup, không bấm Xác nhận):** FE :4400 + config-engine, inventory, bpm-service chạy local trên DB DEV.

- BBDC 16346 (Đã duyệt, người được Hủy `seed-bbdc-261113` không có trong `SYNC_USER`): `admin_dtnn` (QTK CC-HN) thấy nút "Đổi người ký", popup hiện "tài khoản đã bị khóa" + 13 người vai Trưởng điểm kho; Xác nhận khoá khi chưa chọn / chưa lý do; chỉ có `GET …/approved/options`, không có PUT.
- `thuong_test` (không phải QTK): không có nút; API trả 400 câu riêng cho bản Đã duyệt.
- Thẻ kho 2899 / 2905, Thẻ kiểm kê 2911 (CC-HN): người duyệt cuối còn hoạt động ⇒ không có nút, API báo `stillActive`. DEV không có thẻ Đã duyệt nào có người duyệt cuối bị khóa nên chưa xem được popup ở thẻ.
- DB: không phát sinh dòng `CANCEL_DELEGATE`.
- Lỗi E2E bắt được, đã sửa: `SignerAdminGuard.isAdmin` chỉ đúng với thẻ Chờ duyệt ⇒ thêm `isBranchAdmin` cho R03 (+ `SignerAdminGuardTest`). Câu báo "không phải QTK" của bản Đã duyệt tách khỏi câu luồng Chờ duyệt.

---

## 8. Test case và regression test

### 8.1 Test case theo task

| ID | Task | Dữ liệu / bước | Kỳ vọng |
|---|---|---|---|
| TC-01 | #1, #2 | Nhánh CLKK, BBKK chỉ dòng thừa, BC KK đề xuất Đã duyệt → bấm Kết thúc | Kết thúc được, không đòi QĐ; BCKQ hiện sau Kết thúc |
| TC-02 | #1 | BBKK có ≥1 dòng thiếu, chưa QĐ xử lý → Kết thúc | Chặn, báo `stocktakeUnresolved` |
| TC-03 | #2 | Cây CLKK cấp Điểm kho và cấp Cục, ca thiếu có QĐ | Khối (K) chỉ KT2/KT3; không có BB bàn giao kho, BBNTBQ; tab QLCL không có KT1 |
| TC-04 | #2 | Nhánh Nhập khác / Đấu thầu | Vẫn có KT1 |
| TC-05 | #3 | ĐCNB Gạo / Thóc / Muối / Vật tư | Thứ tự đúng `0-TK:259,314`; node độ kín chỉ hiện với Gạo |
| TC-06 | #4 | QTK mở bản Chờ duyệt và Đã duyệt | Chờ duyệt: Đổi người ký được; không có Từ chối/Hủy |
| TC-07 | #4 R03 | Khóa tài khoản người Phê duyệt gần nhất (`SYNC_USER.STATUS = 0`) → QTK đổi người ký ở bản Đã duyệt | Bắt buộc lý do (thiếu thì 400); trạng thái + chữ ký cũ giữ nguyên; người mới Hủy được; người cũ và QTK không Hủy được; người cũ còn hoạt động thì chặn |
| TC-08 | #6 | PNK vật tư, 12a (kg) = sức chứa còn lại; rồi +1 | = thì lưu và duyệt được; +1 thì chặn ở Lưu và ở Duyệt (trong, ngoài, ký tay); câu báo ghi kg |
| TC-09 | #6, #7 | Thêm Số dư khởi tạo Vật tư có tích lượng → kiểm "còn lại" của PNK | Còn lại giảm đúng bằng tích lượng số dư |
| TC-10 | #7 | Số dư khởi tạo LT·Muối | Cột tích lượng = Số lượng, chỉ đọc; DB `USED_AREA` null |
| TC-11 | #7 | Số dư Vật tư với tích lượng > sức chứa | Lưu được (sau khi bỏ `checkArea`) |
| TC-12 | #7 | Sửa/xóa sau Chốt: trong 7 ngày; quá 7 ngày; Đơn giá = 0 | Trong 7 ngày lưu được (không thêm dòng, không nhập Excel, không Chốt lại); quá 7 ngày chặn; Đơn giá = 0 chặn |
| TC-13 | #8 | PXK LT·Muối Đã duyệt | Tích lượng kho không đổi; tồn giảm |
| TC-14 | #8 | PXK vật tư Đã duyệt rồi Hủy | Tích lượng giảm rồi cộng trả |
| TC-15 | #9 | Ký ngoài PNK / LNK / BKCH | PNK ≥ Ngày nhập kho, ≤ hôm nay. LNK ≥ Ngày lập, ≤ Có giá trị đến hết ngày (lịch khoá hai đầu). BKCH ≥ Ngày lập, ≤ hôm nay |
| TC-16 | #12 | User chỉ có quyền Điểm kho lập QĐ nhập, TTNH | Cấp khoá = Chi cục của nút kho; lưu được |
| TC-17 | #13 | BKCH bỏ tick phương pháp cân đã có dòng | Hỏi xác nhận; Đồng ý thì xóa dòng; Hủy thì giữ tick |
| TC-18 | #15 | BBKK, BKCH, LNK, KLCVHT, BBGN | BBKK có giờ; BKCH Ngày lập bắt buộc; LNK hạn ≥ ngày lập có câu báo; KLCVHT Bên A đúng cấu hình; BBGN có Số bao |
| TC-19 | #16 | PNK trình ký trong hệ thống, không có tài khoản Người giao hàng | Popup có câu bỏ qua; luồng Thủ kho → KTT → Thủ trưởng → Đã duyệt; bản in để trống ô Người giao; Thủ trưởng Hủy được |
| TC-20 | #16 | ĐCNB, PKTCL QLCL, BKCH xuất có chân không tài khoản | Không có câu "sẽ bỏ qua"; luồng giữ như cũ |
| TC-21 | #18 | Người ký Chi cục khác | Không thấy trên danh sách / Tra cứu / Excel; Việc của tôi mở popup duyệt được; Hủy qua Việc đã thực hiện (chỉ người Phê duyệt gần nhất); không mở được cây rút gọn |
| TC-22 | #8 | QĐ xử lý chênh lệch kiểm kê ghi giảm lô vật tư | Tồn giảm; tích lượng kho đang sử dụng không đổi |
| TC-23 | #17 | Xem văn bản chứng từ nhập Dự thảo / Chờ duyệt / Đã duyệt | Tải file có ở cả 3; In chỉ ở Đã duyệt |

### 8.2 Regression
- **Cây tiến trình nhập** cả 9 quy trình đã deploy 08/12, sau mỗi lần deploy BPMN.
- **Ký duyệt chung:** Gửi duyệt, Phê duyệt, Từ chối, Hủy, Đổi người ký ở LNK, BKCH, BCKQ, BBĐC, BBGN, KLCVHT, PNK, BBKK, BCKK, Thẻ kho, Thẻ kiểm kê.
- **Tích lượng:**
  - Danh mục kho: thêm, sửa, nhập/xuất Excel.
  - Thẻ kiểm kê: tích lượng tại thời điểm.
  - Tra cứu tồn và QR.
- **Phân hệ xuất:** BKCH_X ký ngoài (#9), popup Xem văn bản (#17), PXK vật tư.
- **Kiểm thử bắt buộc trước commit:**
  - BE: test module đổi, đọc kết quả XML.
  - FE: `tsc` + Karma + biome.
  - Sau đó E2E local (Playwright + kiểm DB) từng task.

---

## 9. Câu hỏi cần xác nhận

Đã tách ra file riêng theo từng người nhận, để gửi thẳng (mỗi câu có dòng Trả lời để điền). Người nhận xác định theo tác giả dòng md được trích (`git blame` trên docs `03f5cd54`). Chỉ gồm câu về nghiệp vụ; việc dữ liệu, script, deploy (DEV đang là dữ liệu test) do dev tự xử lý theo mục 7 và mục 10.

| Người nhận | File | Số câu | Mã câu |
|---|---|---|---|
| SaCTM (md nhập hàng) | `cau-hoi-SaCTM-261209.md` | 19 | Q-3.1, Q-DC.1–3, Q-18.1–4, Q-4.1–3, Q-6.3, Q-7.1–2, Q-8.1, Q-9.1, Q-13.1, Q-15.1, Q-17.1 |
| ~~ThuDT62 (md xuất hàng)~~ | `cau-hoi-ThuDT62-261209.md` | 3 | Q-17.1, Q-6.3b, Q-9.2 — **không gửi** (09/12) |
| ~~TuLV13 (md QLCL)~~ | `cau-hoi-TuLV13-261209.md` | 1 | Q-2.2 — **không gửi** (09/12) |

Mã câu khớp với các chỗ dẫn ở mục 7 và mục 10.

**Chốt 09/12: câu của ThuDT62 và TuLV13 không gửi.** QLNH tự làm trong phạm vi nhập hàng, không sửa gì bên xuất hàng / QLCL:

- **Q-2.2:** chỉ bỏ KT1 trong BPMN CLKK (#2). Cấu hình BB bàn giao kho / BBNT bảo quản / Phiếu kiểm nghiệm không đụng. Đã kiểm DEV: `DECISION_NO` của BBBGK, BBNTBQ không có nguồn QĐ kiểm kê (H3/H4 chưa từng lên), nên không có gì để gỡ.
- **Q-17.1:** SaCTM chốt Tải file ở nhập hàng hiện mọi trạng thái, In chỉ khi Đã duyệt (đã sửa FE, mục 7.8). Nút ở chứng từ xuất giữ nguyên.
- **Q-6.3b:** code đã đổi kg cho cả PXK (dùng chung tích lượng kho; md `phieu-xuat-kho.md:338` đã ghi kg). Dòng 408 md xuất để bên xuất tự sửa.
- **Q-9.2:** luật Ngày phê duyệt của BKCH_X (xuất) giữ nguyên. Việc của #9 sau khi có Q-9.1 chỉ sửa luật/khoá lịch cho chứng từ **nhập** (lọc `DIRECTION = 'IMPORT'` / theo mã loại chứng từ nhập), không đụng BKCH_X.

---

## 10. Thứ tự ưu tiên và roadmap triển khai

| Bước | Việc | Task | Phụ thuộc | Người thực hiện |
|---|---|---|---|---|
| 1 | ~~Chạy các script cấu hình còn treo trên DEV (mục 7.5, thứ tự 1–4)~~ **Xong DEV 09/12**; còn refresh-cache, E2E #12, #15 | #12, #13, #15 | Tài khoản Điểm kho (#12) | Dev + DBA |
| 2 | ~~Sửa BPMN CLKK bỏ KT1; deploy CLKK_DK/CUC lên DEV, gộp với bản designer~~ **Xong DEV 09/12** (v47 / v27) | #1, #2 | Không | Dev BE |
| 3 | Tích lượng đợt A: nhãn kg, câu báo, dọn USED_AREA LT·Muối, nhãn Danh mục kho **xong DEV 09/12**; bỏ `checkArea`, luật 7 ngày, ghi giảm kiểm kê **xong code**, script đã chạy DEV 10/12; SIT chạy ở bước 10 | #6, #7, #8 | Không | Dev BE + FE |
| 4 | ~~Tích lượng đợt B: script quy đổi ×1000~~ **Xong DEV 09/12**, cùng đợt với bước 3 | #6 | Không | Dev + DBA |
| 5 | Cờ `skipNoAccount` cho câu cảnh báo **xong code**; còn E2E, đếm bản đang dừng | #16 | Không | Dev BE + FE |
| 6 | R03 đổi người ký ở bản Đã duyệt **xong code**; còn E2E | #4 | Không | Dev BE + FE |
| 7 | Luật Ngày phê duyệt ký ngoài **xong code** (FE mốc LNK); còn E2E | #9 | Không | Dev FE |
| 8 | Tải file mọi trạng thái; bỏ cây rút gọn; Hủy qua Việc đã thực hiện **xong code**; chuông để đợt sau | #17, #18 | Không | Dev FE + BE |
| 8a | Script cấu hình cho khoảng hở Q-DC.1, Q-DC.2, Q-18.2 (mục 7.8) | ĐCNB, #18 | Không | Dev + DBA |
| 9 | E2E #3, #5, #10, #11, #14 | — | Môi trường local | QA/Dev |
| 10 | Lặp bước 1–4 trên SIT (kèm `update-tbnh-luu-nhap-261207.sql` trước khi deploy BE; deploy 9 quy trình BPMN + CLKK bỏ KT1, gộp với bản designer trên SIT) | Tất cả | SIT kết nối lại được | Dev + DBA |

Bước 1, 2, 3, 5 làm song song được. Bước 3 và 4 phải lên cùng nhau trên mỗi môi trường.

---

## 11. Tổng kết và đề xuất

- **Không còn việc code:** #5, #10, #11, #14; #3 chỉ còn E2E.
- **DEV đã đủ (09/12):** 7 script (5 cấu hình + 2 kg) đã chạy và kiểm DB; BPMN CLKK_DK v47 / CUC v27 đã deploy. Còn refresh-cache và E2E #12, #15 UI, #2 ca chỉ hàng thừa.
- **SIT chưa làm gì:** BPMN, script TBNH (trước deploy BE), 5 script cấu hình, 2 script kg. Nhãn kg và script ×1000 phải lên cùng một lần.
- **Rủi ro BPMN:** bản CLKK ở repo lệch bản DEV (chuỗi BBLM/BBBGM sửa bằng designer). Deploy lại từ repo là mất chuỗi QLCL; luôn gộp với bản engine trước khi deploy.
- **Việc code còn lại:** mục 7.8.
- **Không còn câu chờ BA.** Việc sửa md BA giao dev: cuối mục 7.8.
- **Việc riêng (PM/SA, ngoài plan này):** mô hình phân quyền mới — Phân quyền kho chỉ cấu hình quyền Xem; quyền thao tác và nguồn vai QTK chuyển sang Quản trị hệ thống.
- **Đề xuất quy trình:** từ nay, mỗi lần sửa BPMN thì so bản engine với repo bằng truy vấn `ACT_GE_BYTEARRAY`. Mỗi script cấu hình thì ghi trạng thái đã chạy DEV/SIT vào bảng theo dõi, để tránh tình trạng code lên trước cấu hình như #12.
