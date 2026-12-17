# Rà commit docs 10/12: thay đổi liên quan QLNH

Ngày lập: 10/12/2026. Nguồn: `docs/business` `main`, 30 commit trong ngày 10/12 (08:46 → 14:11), từ `d0b6f4753` (vòng 66) đến `0e71f374d` (vòng 75).

Mốc đối chiếu:

| Nguồn | Mốc |
|---|---|
| Docs nghiệp vụ | `docs/business` `main` `a4f708b9f` (merge `sactm-v122`, vòng 75) |
| BE | `code/backend` nhánh `thuongtd6/feat/update-qlnh` `716953aa3`, cộng thay đổi chưa commit của lô 10/12 (BPMN BBGN mọi luồng, script BKCH / PNK Đơn giá) |
| FE | `code/fe-angular` nhánh `thuongtd6/feat/update-qlnh` `8501e29c`, cộng thay đổi chưa commit PM-1988 |
| DB | DEV (`DTNN_BUSINESS` 10.15.24.105), chỉ đọc. SIT: chưa kết nối được |

Quy ước nhãn: **[Đã xác minh]** đã đọc code/docs hoặc truy vấn DB thật. **[Suy luận]** rút ra từ code, chưa chạy thử. **[Chưa xác minh]** chưa có cách kiểm.

---

## 1. Tổng quan và phạm vi rà soát

### 1.1 Kết luận nhanh
- **Cả 30 commit đều của SaCTM và đều thuộc phân hệ Nhập hàng (QLNH).** Không có commit của xuất hàng hay QLCL.
- 4 commit chỉ sửa prototype (`modules/`), 5 commit chỉ sửa file Q&A; các commit này không có luật mới.
- Luật mới gom thành **6 nhóm** (A–F). Còn **3 chỗ code lệch** chưa có việc sửa: nhóm E (trạng thái QĐ kiểm kê), nhóm B (thứ tự ở Tra cứu lịch sử biến động) và một lỗ hổng nhỏ ở nhóm B (BB độ kín không chặn khi lưu).

### 1.2 Cách làm
1. `git log` từ 00:00 ngày 10/12, tách theo vòng.
2. Đọc đủ 7 file Q&A trong ngày (vòng 66, 67, 68, 69, 70–72, 74, 75) và word-diff 23 md.
3. Đối chiếu code BE/FE, BPMN (bản đang có trong thư mục làm việc) và cấu hình DB DEV.

### 1.3 Giới hạn kiểm chứng
- Không chạy UI. Kết luận về hành vi giao diện là **[Suy luận] từ code**.
- Không rà prototype (`modules/`) dòng–dòng; chỉ đọc mô tả trong Q&A.
- Không sửa code, không ghi DB.

---

## 2. Danh sách thay đổi và phân loại

| # | Vòng | Thay đổi docs | Hiện trạng code | Phân loại | Mức |
|---|---|---|---|---|---|
| A | 66 R01, R02, Q1; 67 T02, T03 | BBGN Lương thực · Muối **mọi luồng**; nhóm KT3 **tách đôi ở mọi luồng**: 3 hồ sơ KT3 → BBGN → BB độ kín (chỉ Gạo) → BB đối chiếu. Vật tư: KT3 → BBGN → BB đối chiếu | BPMN 7 luồng LT·Muối đã sửa (T-128, chưa commit); cấu hình BBGN đang làm (T-129) | Đang làm | High |
| B | 67 R01 (chốt cuối), 66 Q6 | BB kiểm tra độ kín **chỉ Gạo**, Thóc và Muối không có. Tra cứu lịch sử biến động: **BBGN đứng trước BB độ kín** | Cây đã ẩn đúng theo Gạo; thứ tự Tra cứu **ngược**; khi lưu không chặn | Sửa cấu hình + BE | Medium |
| C | 66 Q2, Q5 | Cây "Đơn vị/vị trí lưu kho" ở Thẻ kho · Thẻ kiểm kê · Thẻ lô hàng theo **quyền Xem** (trước: Xem hoặc thao tác) | Luật dữ liệu dùng `CAN_VIEW = 1 OR CAN_EDIT = 1`; kết quả trên dữ liệu thật giống nhau | Không sửa | Low |
| D | 69 R01–R03, 70, 71, 72 | BBGN nhánh kiểm kê; Số bao mọi luồng; nhãn "Tên hàng hóa"; **chứng từ nhập hàng nhánh kiểm kê trỏ QĐ xử lý chênh lệch**; ⊕ Bắt đầu ở node QĐ xử lý | T-129 (BBGN) đang làm; phần còn lại nằm trong lô nháp T-147/148/149 chờ anh duyệt | Đã có kế hoạch | High |
| E | 73, 74 R01, T01; 75 R01 | Ca chỉ hàng thừa không có QĐ xử lý, không ⊕. **QĐ kiểm kê "Đang thực hiện" từ khi nhánh có BB kiểm kê đầu tiên (mọi trạng thái)**; QĐ kiểm kê từ Cục theo ≥ 1 nhánh như vậy | Code vẫn tính "Đang thực hiện" theo ⊕ Bắt đầu | **Chưa có việc**, cần bổ sung vào lô nháp | High |
| F | 66 T01, K2; 67 T01; 68 T01 | Khôi phục 35 dòng Quy ước bị mất do merge; "Quản trị hệ thống" là **hệ thống khác**; hàng *Đổi người ký* thêm ngoại lệ Đã duyệt (R03); đếm 21/20 chứng từ | Không đổi luật. R03 đã làm (plan 09/12 mục 7.8) | Không sửa | Low |

Prototype trong ngày (`7040c5821`, `aae9b45e1`, `23ea7f02a`, `b3c970e4a`, `6e5ef3c6a`, `3e766f36d`, `d538de865`, `8811c29d7`, `93db7efa3`, `9ff8e04c9`, `d53f8a5e2`) đi theo đúng các nhóm trên, không có luật riêng.

---

## 3. Phân tích chi tiết

### A – BBGN mọi luồng, KT3 tách đôi
- **Docs [Đã xác minh]:** `0-thiet-ke-tong-quan.md:200` (node BBGN ở cây §3.5.1), `:247`, `:250`, `:515–527` (bảng bộ chứng từ, BBGN là dòng 16, BB độ kín dòng 17); `quy-uoc-ql-nk.md:317`; `bien-ban-giao-nhan.md:3,15,212`.
- **Hiện trạng [Đã xác minh]:**
  - BPMN `NHAP_LTM_{DTHAU,TTIEP,KHAC,DCNB,DCGCC,CLKK_DK,CLKK_CUC}.bpmn`: `grp_KTCL_SAU` → `sp_BBGN` → `grp_KTCL_SAU2` (chỉ `sp_BBKTDK`) → `sp_BBDC`. Ví dụ `NHAP_LTM_DTHAU.bpmn:987–1064`. 6/7 file sửa ở T-128, **chưa commit, chưa deploy DEV**.
  - Vật tư `NHAP_VT_{DTHAU,KHAC}.bpmn:503→564→612`, `NHAP_VT_DCNB.bpmn:151→212→260`: KT3 → BBGN → BBĐC. Khớp `:309`.
  - DEV `AP_DOMAIN IMPORT_FINISH_COVER_DOC_TYPE`: BBGN mới có ở `NHAP_LTM_DCNB` và VT_*. T-129 bổ sung 7 luồng LT·Muối.
- **Kết luận:** đúng hướng, còn chờ T-129, T-131 và deploy BPMN.

### B – BB độ kín chỉ Gạo; thứ tự ở Tra cứu
- **Docs [Đã xác minh]:** `0-thiet-ke-tong-quan.md:169,247`; `tra-cuu-lich-su-bien-dong-hang.md:106,108`: "… BB kết thúc nhập kho · **Biên bản giao nhận** · **Biên bản kiểm tra độ kín lô hàng** *(chỉ Gạo)* · Bảng kê phiếu nhập kho …".
- **Hiện trạng:**
  - Cây [Đã xác minh]: BPMN không có điều kiện theo loại hàng. BE `DocBranchGoodsKinds.annotate` (`:41–74`) đặt `hiddenDocTypes` theo AP_DOMAIN `IMPORT_DOC_TYPE_GOODS_KIND` (DEV id 3558: `BBKTDK → GAO`), gọi ở `DocDecisionTreeService.java:590–594` cho mọi cây nhập. FE `process-tree.util.ts:372–385` bỏ bước bị ẩn. **Khớp.**
  - Tra cứu lịch sử biến động [Đã xác minh DEV]: `STOCK_MOVEMENT_DOC_STAGE` `BBKTDK = FOOD_IMPORT:13` (id 5275), `BBGN` / `BBGN_X = FOOD_IMPORT:14` (id 3381, 3382). `StockMovementDocumentOrder.sort` (`:53–62`, `:104–119`) xếp theo bảng này, nên **BB độ kín đứng trước BBGN — ngược docs**.
  - Lưu / Gửi BBKTDK [Suy luận]: luật Gạo chỉ dùng để ẩn trên cây (`DocBranchGoodsKinds.java:42` là nơi gọi duy nhất). Lập BBKTDK cho Thóc bằng đường khác (menu QLCL, gọi API) không bị chặn.
  - Màn QLCL [Đã xác minh DEV]: `QLCL_SCREEN_GROUP` `KTCL:MUOI` có `excludedTabs:["BBKTDK"]`; `KTCL:LT` (Gạo và Thóc chung một nhóm) không loại. Đây là màn QLCL, **ngoài phạm vi QLNH** (chốt 09/12: không sửa bên QLCL).
  - [Chưa xác minh] Nhánh mà lưới QĐ không có `GOODS_ID` thì `annotate` không suy được loại hàng nên không ẩn (`DocBranchGoodsKinds.java:36–37,87–90`). Chưa kiểm dữ liệu DCNB / DCGCC / CLKK.

### C – Phạm vi cây kho theo quyền Xem
- **Docs [Đã xác minh]:** `quy-uoc-ql-nk.md:231`; `the-kho.md:179`; `the-kiem-ke.md:66,195`; `the-lo-hang.md:17`.
- **Hiện trạng [Đã xác minh]:**
  - FE 3 màn dùng `permittedSiteRoots(roots, StorageLocationScopeService.visibleIds())` (`storage-location.util.ts:71–82`).
  - BE `GET /inventory/lot-card/location-scope` (`LotCardRepository.java:135–140`) đọc `V_NH_WAREHOUSE`, luật dữ liệu DEV `DATA_PERMISSION_RULE` id 102: `DPP.CAN_VIEW = 1 OR DPP.CAN_EDIT = 1`.
  - `WarehousePermissionService.java:131–132` ép `CAN_VIEW = 1` khi `CAN_EDIT = 1`. DEV: không có dòng `CAN_EDIT = 1, CAN_VIEW = 0`.
- **Kết luận:** kết quả đã khớp. Luật 102 phủ mọi câu đọc `V_NH_WAREHOUSE`, sửa riêng thì rủi ro rộng mà không đổi kết quả, nên **không sửa**.

### D – Nhánh kiểm kê: chứng từ trỏ QĐ xử lý, ⊕ ở node QĐ xử lý (vòng 69–72)
- **Docs [Đã xác minh]:** `0-thiet-ke-tong-quan.md:121,137,212,224,273–285,474,483,494,533,546,555–563`; `bien-ban-giao-nhan.md:3,80,140–146`; `phieu-nhap-kho.md:35,83`; `bang-ke-can-hang.md:25`; `bang-ke-phieu-nhap-kho.md:20`; `bao-cao-ket-qua.md:24`; `bien-ban-doi-chieu.md:90`; `bien-ban-xac-nhan-klcvht.md:41`; `thong-bao-nhap-hang.md:11`; `quy-uoc-ql-nk.md:362`.
- **Hiện trạng:** đã rà ở T-144 (`plan and other/qlnh-kiem-ke-261210/ra-soat-nhanh-kiem-ke.md`, 13 dòng).
- **Kết luận:** BBGN thuộc T-129. Phần còn lại thuộc lô nháp T-147 (BE), T-148 (FE), T-149 (script cấu hình).

### E – Trạng thái QĐ kiểm kê theo BB kiểm kê (vòng 73–75)
- **Docs [Đã xác minh]:** `0-thiet-ke-tong-quan.md:399` (QĐ kiểm kê *Đang thực hiện* từ khi nhánh có BB kiểm kê đầu tiên, BB ở **mọi trạng thái**; chỉ khi xóa BB Dự thảo duy nhất mới về *Chưa thực hiện*), `:401` (QĐ kiểm kê từ Cục), `:404` (ca chỉ hàng thừa), `:411,419` (§4.3.2).
- **Hiện trạng [Đã xác minh]:**
  - `DocExecutionStatusService.importStarted` (`:1265–1272`): *Đang thực hiện* khi có Chi cục trong `EXEC_STARTED_BRANCHES` (đã bấm ⊕), hoặc nhánh được đánh dấu Bắt đầu, hoặc có QĐ con đã chạy. Chứng từ con không phải QĐ (như BBKK) chỉ được tính nếu lập trước mốc `legacy-start-before` (`legacyStarted` `:375–383`).
  - Cây: `DocDecisionTreeService.markImportBranchStarted` (`:1081–1092`) và `markStarted` (`:1318–1325`) cũng chỉ theo ⊕.
  - FE: `import-tree-branch-nodes.ts:20–21,40–44` dựng nút "Chưa thực hiện" + ⊕ khi `started = false`; nhánh đã chạy thì badge cố định `'DangTH'`, không đọc `executionStatus`.
- **Còn hở:**
  1. BBKK lập sau mốc không làm QĐ kiểm kê thành *Đang thực hiện*.
  2. [Suy luận] Nhánh chờ dưới QĐ Cục (Chi cục chưa có QĐ riêng): Kết thúc đòi Chi cục có trong `EXEC_STARTED_BRANCHES` (`DocExecutionStatusService.java:1522–1525`).
  3. Nhánh đã bấm ⊕ theo cách cũ mà chưa có BBKK: giữ *Đang thực hiện* để không lật dữ liệu đã chạy.
  - Danh sách con chỉ lọc `STATUS` còn hiệu lực (`DocReplacementResolver.java:364`), không lọc trạng thái duyệt. Vì vậy BB Đã hủy vẫn được tính, xóa BB Dự thảo (xóa mềm) thì tự về *Chưa thực hiện*. **Khớp vòng 75**, không phải sửa.

### F – Quy ước khôi phục, Quản trị hệ thống, đếm chứng từ
- `quy-uoc-ql-nk.md:93,97,197,219,231` và `he-thong/phan-quyen-kho.md:3,50,53,56`: chỉ đổi chữ "phân hệ" → "hệ thống", ghi rõ Quản trị hệ thống là hệ thống khác. Không đổi luật đã làm.
- `:219` Đổi người ký thêm ngoại lệ Đã duyệt: đã làm (R03, plan 09/12 mục 7.8).
- `0-thiet-ke-tong-quan.md:527`: đếm 21 chứng từ (Gạo), Thóc · Muối 20. Chỉ là mô tả.

---

## 4. Đối chiếu Docs – FE – BE

| # | Docs yêu cầu | FE hiện tại | BE / cấu hình hiện tại | Sai lệch còn lại | Loại |
|---|---|---|---|---|---|
| A | BBGN mọi luồng; KT3 → BBGN → độ kín → BBĐC (`0-TK:200,247,250,515–527`) | Cây theo BPMN, không cần sửa | BPMN đã sửa (chưa commit/deploy); FINISH_COVER BBGN thiếu 7 luồng | Chờ T-129, T-131, deploy | BE (BPMN) + config + deploy |
| B | Độ kín chỉ Gạo; Tra cứu: BBGN trước độ kín (`TCLS:106,108`) | Cây ẩn đúng | Thứ hạng `BBKTDK 13 < BBGN 14`; lưu BBKTDK không chặn Thóc/Muối | Thứ tự Tra cứu; chặn khi lưu | Config + BE |
| C | Cây kho theo quyền Xem (`QUC:231`) | Đúng | Luật 102 `CAN_VIEW OR CAN_EDIT`, kết quả như chỉ Xem | — | — |
| D | Chứng từ nhập hàng nhánh kiểm kê trỏ QĐ xử lý; ⊕ ở node QĐ xử lý | Chưa | Chưa | Lô nháp T-147/148/149 | FE + BE + config |
| E | QĐ kiểm kê Đang thực hiện từ BBKK đầu tiên, mọi trạng thái (`0-TK:399,401,404`) | Badge nhánh cố định `DangTH` / `ChuaTH` theo ⊕ | `importStarted`, `markImportBranchStarted` theo ⊕ | Chưa có việc | FE + BE |
| F | Đổi chữ; R03 | — | Đã có | — | — |

Viết tắt: `0-TK` = `nhap-hang/0-thiet-ke-tong-quan.md`; `QUC` = `nhap-hang/_quy-uoc/quy-uoc-ql-nk.md`; `TCLS` = `tra-cuu/tra-cuu-lich-su-bien-dong-hang.md`.

---

## 5. Root cause và bằng chứng

| # | Root cause | Bằng chứng | Mức chắc chắn |
|---|---|---|---|
| B | Script vòng 55 đặt hạng BBKTDK trước BBGN khi BBGN còn chỉ ĐCNB; vòng 66 Q6 đổi thứ tự | `update-cau-hinh-vong55-261203.sql:105–113`; DEV id 5275, 3381, 3382 | Đã xác minh |
| B | Luật "chỉ Gạo" mới dùng để ẩn node, chưa áp khi lưu | `DocBranchGoodsKinds.java:42` là nơi gọi duy nhất | Suy luận (chưa thử gọi API) |
| E | Vòng 72 dời ⊕ xuống node QĐ xử lý, nên mốc Bắt đầu cũ không còn đúng cho QĐ kiểm kê; code vẫn lấy ⊕ làm mốc | `DocExecutionStatusService.java:1265–1272`; `0-TK:399` | Đã xác minh |

---

## 6. Phạm vi ảnh hưởng và rủi ro

| # | Thành phần ảnh hưởng | Luồng regression | Rủi ro | Mức |
|---|---|---|---|---|
| A | 7 BPMN LT·Muối, FINISH_COVER | Cây mọi luồng LT·Muối; Kết thúc đòi BBGN Đã duyệt | [Suy luận] Nhánh đang chạy dở chưa có BBGN sẽ bị chặn Kết thúc sau khi bật FINISH_COVER. Deploy BPMN phải gộp bản designer DEV | High |
| B | `STOCK_MOVEMENT_DOC_STAGE` | Tra cứu lịch sử biến động nhập LT·Muối | Chỉ đổi thứ tự hiển thị | Low |
| E | `DocExecutionStatusService`, `DocDecisionTreeService`, FE cây | Badge QĐ kiểm kê (Chi cục, Cục), Kết thúc nhánh kiểm kê, danh sách QĐ lọc theo trạng thái thực hiện | Đổi cách tính dùng chung với QĐ nhập khác. Phải giới hạn ở CLKK bằng cấu hình | High |

---

## 7. Kế hoạch chỉnh sửa FE / BE / Database

Chỉ liệt kê nhóm còn việc mà chưa có trong T-128..T-131 và lô nháp T-147..T-149.

### 7.1 Nhóm E – Trạng thái QĐ kiểm kê theo BB kiểm kê (bổ sung vào T-147 / T-148)

| Hạng mục | Nội dung |
|---|---|
| BE | `DocExecutionStatusService.importStarted`: thêm luật mới trong `DocBranchKinds.Rule`, bật bằng AP_DOMAIN `IMPORT_BRANCH_RULE` cho `NHAP_LTM_CLKK_DK` / `CUC`, mã chứng từ khai trong cấu hình (`BBKK`), không gắn cứng. Luật: nhánh có ≥ 1 BBKK còn hiệu lực ở mọi trạng thái duyệt thì *Đang thực hiện*. Áp cả nhánh chờ dưới QĐ Cục (`:1522–1525`). Giữ `EXEC_STARTED_BRANCHES` cũ để nhánh đã bấm ⊕ không bị lật. |
| BE (cây) | `markImportBranchStarted` / `markStarted`: nhánh CLKK có `started` theo BBKK; BBKK/BCKK hiện ngay khi QĐ kiểm kê Đã duyệt (đã có trong T-147). |
| FE | Badge node Chi cục nhánh kiểm kê lấy `executionStatus` từ BE, thay `'DangTH'` / `ChuaTH` cố định (`import-tree-branch-nodes.ts:20–44`, `import-tree-branch-extras.ts:124`). |
| Database | Script AP_DOMAIN bật luật cho 2 quy trình CLKK (+ ROLLBACK). |
| Test | Unit test: chưa có BBKK → Chưa thực hiện; BBKK Dự thảo → Đang thực hiện; BBKK Đã hủy vẫn Đang thực hiện; xóa BBKK Dự thảo duy nhất → Chưa thực hiện; QĐ Cục cuộn lên; QĐ nhập hình thức khác không đổi. |

### 7.2 Nhóm B – Thứ tự Tra cứu và chặn lưu BB độ kín

| Hạng mục | Nội dung |
|---|---|
| Database | Script `update-tra-cuu-bbgn-truoc-do-kin-261210.sql` (+ ROLLBACK), khoá theo `TYPE` + `CODE`: `BBGN`, `BBGN_X` → `FOOD_IMPORT:13` (giữ nguyên phần `EQUIPMENT_*`, `FOOD_EXPORT`); `BBKTDK` → `FOOD_IMPORT:14`. |
| BE | [Đề xuất] Khi Lưu/Gửi BBKTDK chiều nhập, dùng lại `IMPORT_DOC_TYPE_GOODS_KIND` để chặn hàng không thuộc Gạo. Phải dùng chung cách suy loại hàng với `DocBranchGoodsKinds`. |
| Kiểm | Dữ liệu DEV: lưới QĐ nhánh DCNB / DCGCC / CLKK có `GOODS_ID` không. Nếu không có thì cây không ẩn được BB độ kín ở các luồng đó. |

---

## 8. Test case

| ID | Nhóm | Dữ liệu / bước | Kỳ vọng |
|---|---|---|---|
| TC-01 | A | Cây Đấu thầu / Trực tiếp / Khác / DCGCC / CLKK, hàng Gạo | KT3 (3 hồ sơ) → BBGN → KT3 (độ kín) → BBĐC |
| TC-02 | A, B | Như TC-01, hàng Thóc, Muối | Không có node độ kín; KT3 → BBGN → BBĐC |
| TC-03 | A | Nhánh LT·Muối có BBGN chưa Đã duyệt → Kết thúc | Chặn, báo thiếu BBGN |
| TC-04 | B | Tra cứu lịch sử biến động một lô Gạo đủ bộ | BBGN đứng trước BB kiểm tra độ kín |
| TC-05 | E | Nhánh kiểm kê vừa có QĐ kiểm kê Đã duyệt, chưa có BBKK | QĐ kiểm kê và node Chi cục: Chưa thực hiện; không có ⊕ ở node Chi cục |
| TC-06 | E | Thêm 1 BBKK Dự thảo | QĐ kiểm kê Chi cục và QĐ kiểm kê từ Cục: Đang thực hiện |
| TC-07 | E | Xóa BBKK Dự thảo duy nhất | Về Chưa thực hiện |
| TC-08 | E | BBKK Đã hủy là bản duy nhất | Vẫn Đang thực hiện |
| TC-09 | E | Ca chỉ hàng thừa, BCKK Đã duyệt | Không có QĐ xử lý, không ⊕, Kết thúc hiện ngay |
| TC-10 | D | Ca có thiếu, QĐ xử lý Đã duyệt | ⊕ ở node QĐ xử lý; chứng từ nhập hàng tự điền Số QĐ xử lý chênh lệch |

Regression: cây 9 quy trình nhập; badge QĐ nhập hình thức khác; Kết thúc mọi hình thức; Tra cứu lịch sử biến động Vật tư và chiều xuất.

---

## 9. Câu hỏi cần xác nhận

Không có câu mới cho BA trong đợt này. Câu C1 (BCKQ ca chỉ hàng thừa lấy Số QĐ gì) vẫn chờ ở `plan and other/qlnh-kiem-ke-261210/cau-hoi-SaCTM-261210.md`. Vòng 73 ghi ca này "áp luật như nhánh không chênh lệch" nhưng chưa nói ô Số QĐ của BCKQ.

Ghi nhận, không hỏi:
- `tra-cuu-lich-su-bien-dong-hang.md:112` (Vật tư) xếp BBGN trước BB đối chiếu chỉ tiêu, ngược thứ tự cây (`0-TK:309`). Dòng này không đổi hôm nay, giữ cấu hình hiện tại.
- Tab độ kín ở màn QLCL nhóm Lương thực vẫn hiện cho Thóc. Thuộc QLCL, không sửa bên QLNH.

---

## 10. Thứ tự ưu tiên

| Bước | Việc | Nhóm | Phụ thuộc |
|---|---|---|---|
| 1 | Hoàn thành T-129, T-130; T-131 E2E + deploy BPMN BBGN (hỏi anh trước khi deploy) | A | Anh chạy script trên DEV |
| 2 | Duyệt lô T-147/148/149, bổ sung nhóm E vào T-147 (BE) và T-148 (FE) | D, E | Anh duyệt lô |
| 3 | Script thứ tự Tra cứu + chặn lưu BB độ kín | B | Không |
| 4 | Deploy lại BPMN `CLKK_DK` / `CLKK_CUC` (gộp bản designer DEV) | A, D | Bước 1, 2 |

---

## 11. Tổng kết

- 30 commit hôm nay đều thuộc QLNH. Sáu nhóm thay đổi: A, D đã có việc; C, F không phải sửa code; **B và E chưa có việc**.
- Việc mới: E (trạng thái QĐ kiểm kê theo BB kiểm kê) và B (thứ tự Tra cứu + chặn lưu BB độ kín).
- Rủi ro chính [Suy luận]: bật FINISH_COVER BBGN cho 7 luồng sẽ chặn Kết thúc ở nhánh đang chạy dở chưa có BBGN; deploy BPMN phải gộp với bản designer trên DEV.
