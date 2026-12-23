# Task tồn đọng QLNH — cập nhật 23/12/2026 (docs `fdfd50375`: vòng 97–117)

> **Cộng dồn từ** `plan and other/qlnh-18-12-2026/task-ton-dong-261218.md` (mốc docs `71e46da64`).
> - **Thay đổi 23/12:**
>   - 90 commit docs `71e46da64` → `fdfd50375`. Trong đó 23 commit của SaCTM sửa md nhập hàng (vòng 97–117). Xem `bao-cao-tong-hop-261223.md` mục 3g.
>   - **Mục (A0) mới:** 11 việc đã code chiều 18/12 nhưng chưa có tệp kết quả E2E: #4, #5, #6, #7, #12, #16, #17, #19, #20, #21, #25.
>   - **Việc mới #26–#34** tách từ vòng 97–117.
>   - **#25 VIS-1812** mở rộng thêm vòng 97 R02 (cây tiến trình), 102 R01/T01 (NHVK, Thông báo giao hàng) và BCKQ chiều nhập.
>   - **Đóng 2 câu BA:** VIS-1 (vòng 97 R02) và VIS-2 (vòng 99 R01).
>   - **Cập nhật 23/12 ~10:30 — dồn xong việc 18/12:** E2E local 5 nhóm (FE :4400 + BE local config-engine / inventory / bpm, DB DEV). ĐẠT và xoá khỏi bảng: D59-a/b/c, D63-1, D54-b, V95-R01, QHNS-SO, Lưu kho V99/V100, VIS-1812 phần code, PM-2561, PM-2579, PM-2599, PM-2550. Chạy DEV 3 script (V95, VIS, menu D34). CHAN-DI không đạt ⇒ đã sửa BE, commit `d420287a4`, E2E lại đạt phía đơn vị đến. Còn mở: D60 (chặn bởi #23 CAT), PM-2586 (chờ anh chốt), D34 (bảng tên sheet gửi BA), CHAN-DI phía Chi cục đi (sửa `lib-approval`).
> - **Tiêu chí xoá** (giữ từ 17/12): đã commit trên nhánh `thuongtd6/feat/update-qlnh` **và** E2E local hoặc verify ĐẠT.
>   - Việc chỉ có commit, chưa có tệp kết quả E2E, nằm ở (A0), chưa xoá.
> - **Mốc code:** BE `d5691260b` (rà sáng 23/12) → `d420287a4` (sau sửa CHAN-DI), FE `68e8257c`. DB: DEV, chỉ SELECT ngày 23/12. Tệp này không ghi việc push hay merge.

**Viết tắt docs** (gốc `docs/business/docs/nhap-hang/`):
- `tong-quan` = `0-thiet-ke-tong-quan.md`
- `quy-uoc` = `_quy-uoc/quy-uoc-ql-nk.md`
- `the-kho`, `the-kiem-ke` = `luu-kho/*.md`
- `lnk` = `nhap-hang/lenh-nhap-kho.md`
- `pnk`, `nhvk`, `bkpn`, `bbdc`, `bbgn`, `klcvht`, `tbnh`, `bkch` = `nhap-hang/quan-ly-nhap-kho/{phieu-nhap-kho, nhap-hang-vao-kho, bang-ke-phieu-nhap-kho, bien-ban-doi-chieu, bien-ban-giao-nhan, bien-ban-xac-nhan-klcvht, thong-bao-nhap-hang, bang-ke-can-hang}.md`
- `bbkk`, `bckk-dx`, `bckk-kcl`, `qdnh` = `nhap-hang/quyet-dinh/{chi-cuc-bb-kk, chi-cuc-bc-kk-de-xuat, chi-cuc-bc-kk-khong-cl, qd-nhap-hang}.md`
- `V<n>` = `Q&A/ba-review-2612*-nhap-hang-vong-<n>-*.md`

**Mã loại chứng từ trên DEV:** LNK 386 · PNK 401 · BKPN 569 (không phải BKPNK) · BBDC 281 · BBGN 403 · BBXNKL 306 · BBKK 406 · BCKK_KCL 407 · BCKK_DXXL 408 · BCKQ 310 · Thẻ kiểm kê `CT-THE-KK` 587.

## Phân công 23/12 — Anh / LinhDt101 (chia theo vùng code, không sửa chung tệp)

**Nguyên tắc chia:** mỗi tệp code chỉ một người sửa. **Anh** giữ vùng *luồng chứng từ nhập trong config-engine*: Kết thúc nhánh, cây tiến trình, nhìn thấy / giữ chỗ Dự thảo, serial NHVK, kiểm kê, Đổi người ký, `lib-approval`. **LinhDt101** giữ vùng *inventory-service (Lưu kho)*, *cấu hình DB DOC_FIELD_RULE / DOC_FIELD_KEY / AP_DOMAIN theo ô*, *dữ liệu và đồng bộ*. Hai bên đều dùng DB DEV và mỗi bên tự ghi `tao-moi.tsv` cho dữ liệu E2E của mình.

### Phần Anh (11 việc)

| # | Việc | Vùng code chỉ Anh sửa |
|---|---|---|
| 26 | **KT-97** Kết thúc chỉ chặn Chờ duyệt + Dự thảo sau Kết thúc chỉ Xem · Xóa + khoá serial (Cao) | `DocExecutionStatusService`, `DocBranchActionGuard`, `DocImportSerialRules`, `DocImportSerialVoucherService`; DB `AP_DOMAIN IMPORT_BRANCH_RULE`; FE workspace phần serial (~`:775-781`) |
| 28 | **DT-KHAC** Dự thảo người khác không giữ chỗ: kiểm trùng, trần số lượng, serial (Cao) | `DocUniqueValueChecker`, `DocBranchKeyService`, `DocStocktakeUniqueGuard`, `DocFieldValidationService.sumInOtherDocsInScope`, `DocHeaderServiceImpl` (Gửi duyệt) |
| 25 | **VIS-1812** ②–⑤: TBNH, NHVK, BCKQ chiều nhập, node QĐ con (Cao) | `DocListVisibilityService`, `DocImportNoticeStatus`, `DocDecisionTreeService`; DB ACTION_POLICY VIS |
| 27 | **KK-103** kiểm kê: BC Dự thảo không khoá, kiểm lại khi Gửi duyệt, BB người khác vẫn chặn kèm họ tên | `DocStocktakeRules`, `DocStocktakeReportGuard`, `DocDecisionTreeService` (điều kiện kiểm kê); DB `reloadSourceOnDraft` BCKK |
| 21 | **CHAN-DI** phía Chi cục đi: nguồn ứng viên theo kho bên giao | `lib-approval` `SignerReassignService`, `DocSignerAdminService`, `DocSignerBranchScope` |
| PM-2586 | Người lập không có quyền Xem kho mở cây (chờ Anh chốt) | `DocHeaderServiceImpl.loadForTree`, `DocDecisionTreeService` |
| 15 | **D58 + V94/V95/V96** quyền thao tác / Quản trị kho (chờ SA Q88) | `DocBranchUserScope`, `DocDecisionBranchGuard`, `DocApprovedSignerAdmin`; `MyWorkServiceImpl:218` — **làm sau khi LinhDt101 xong #29** |
| 8 | **D63-T03** rà vế điểm kho bên giao QĐ ĐCNB | `DocBranchScope` (chỉ đọc, lệch thì tách việc) |
| 2 | **D56 + D53** E2E còn lại (cây gốc) | Chỉ E2E |
| 9 | **D61-E2E** câu "Điểm kho đi chưa có người có vai trò ký" | Chỉ E2E |
| PM-2562 | E2E tab tra cứu Thông báo giao hàng (làm cùng #25 ②) | Chỉ E2E |

### Phần LinhDt101 (14 việc)

| # | Việc | Vùng code chỉ LinhDt101 sửa |
|---|---|---|
| 29 | **LK-113** Thẻ KK Sửa/Xóa chỉ người tạo + Lưu kho vào Việc của tôi / chuông | inventory `StockCardServiceImpl`, `StockCardApprovedSignerAdmin`; `MyWorkServiceImpl` (`OwnerKey.parse` ~`:350`); DB `NTF_TEMPLATE`; FE `stock-card-*`, `my-work*` |
| 30 | **CHOT-THANG** chốt tháng theo ngày nghiệp vụ, cả Lưu kho (chờ câu LK-1 phần Thẻ kho) | DB `AP_DOMAIN LATCH_DATA_DOC_TYPE`; guard MỚI trong inventory; FE `stock-card-*`, `bin-card-*` |
| 31 | **LNK-PNK** bản in PNK lấy Lệnh đúng, hạn lệnh, PNK lưu số/ngày Lệnh, chặn Hủy Lệnh | DB `DOC_FIELD_KEY NH_PNK_LNK_TEXT`, `PNK.ORDER_DEADLINE_DATE`, ô ẩn PNK, `AP_DOMAIN IMPORT_CANCEL_SOURCE_REF`; BE lớp MỚI ghi số/ngày Lệnh, gắn 1 dòng vào `DocApprovalEngineAdapter.apply` (**không sửa `DocHeaderServiceImpl`**) |
| 33 | **SL-116** số nguyên theo ĐVT (kg 3 số lẻ) | DB `AP_DOMAIN UNIT_QTY_SCALE`; BE lớp luật MỚI (vd `DocUomScaleRule`) + 1 dòng gọi trong `DocFieldValidationService` (**không sửa `sumInOtherDocsInScope`**), `OpeningBalanceValidator`, inventory `StockCardServiceImpl`; FE workspace `gridNumberLimits` (~`:3642-3660`), `opening-balance-*`, `stock-card.const.ts` |
| 32 | **NGAY-115** ràng buộc Ngày lập / Ngày kết thúc / Đến ngày | DB `DOC_FIELD_RULE` COMPARE + ô ẩn ngày nhập kho muộn nhất (BBĐC, BBGN, BKPN, LNK) |
| 34 | **NHO-106-112** QHNS ≤ 20, câu báo bảng BBGN rỗng, BCKQ Đổi người ký ở menu ⋮ | DB `DOC_FIELD_RULE` (MAX_LEN PNK/BKCH, rule 11823, rule 12241) |
| 23 + 17 | **CAT** di trú mã loại hàng `01/02/04` → rồi E2E lại **D60** lô 1483 | Script data + ROLLBACK; inventory `LotCardRepository`, `LotCardServiceImpl` |
| 18 | **D23** SELECT lô 311 (đã phủ bởi issue 27 chưa) | Chỉ đọc / script data |
| 24 | **D15** sửa bước đồng bộ `SYNC_CONTRACT_GOODS → GOODS` | jobrunr sync + script bù |
| 20 | **D34** lập bảng rút gọn tên sheet > 31 ký tự gửi BA | Tài liệu |
| 13 | **D62-a** rà 5 mẫu Jasper + bản in PNK không còn Nợ/Có | Chỉ đọc (cần quyền MinIO) |
| 22 | **BBBGK-SOQD** E2E 2 nhánh | Chỉ E2E |
| 10 | **VR-UI** D5, D21, D48 trên giao diện | Chỉ E2E |
| 14 | **D4-E2E** (cần dữ liệu sạch) | Chỉ E2E |

### Chỗ chạm chung và cách tránh

| Tệp | Anh | LinhDt101 | Cách tránh |
|---|---|---|---|
| `DocFieldValidationService` | #28: `sumInOtherDocsInScope` | #33: 1 dòng gọi luật ĐVT | LinhDt101 viết luật ở lớp mới, chỉ thêm đúng 1 dòng gọi; Anh không sửa chỗ dispatch luật |
| `MyWorkServiceImpl` | #15 (`:218`, chờ SA) | #29 (`OwnerKey.parse`) | Anh chỉ làm #15 sau khi #29 đã vào nhánh |
| FE `dynamic-document-workspace.component.ts` | #26 câu báo serial (~`:775`) | #33 `gridNumberLimits` (~`:3642`) | Khác vùng; pull nhánh trước khi commit |
| `messages*.properties` (config-engine) | key `businessMinutes.*`, `stocktake*`, `docSerial*` | key luật ĐVT / ngày / Lệnh | Thêm key cạnh nhóm của mình, **không dồn cuối tệp** |
| DB `DOC_FIELD_RULE` ACTION_POLICY | #25 (VIS), #27 (BCKK `reloadSourceOnDraft`) | #34 (rule 12241 BCKQ) | Mỗi việc 1 script riêng, tag `CREATED_BY` riêng, không sửa dòng của bên kia |
| `DocApprovalEngineAdapter` | Chỉ đọc `sourceSiteSteps` | #31 thêm 1 dòng gọi ở `apply` | Anh không sửa `apply` |

**Thứ tự gợi ý:** Anh: #26 → #28 → #25 → #27 → #21. LinhDt101: #34 → #33 → #32 → #31 → #29 → #30 → #23/#17. Việc E2E thuần (#2, #9, #10, #14, #22, PM-2562) xen vào khi chờ review.

## Đã xoá khỏi bảng (done local)

| Nhóm | Mã | Bằng chứng |
|---|---|---|
| Đến 18/12 11:35 | Lô 3, verify T-394, lô 4, D9, QLVB-BC, T-442/T-435, script DEV 18/12, PM-2534 | Xem `qlnh-18-12-2026/task-ton-dong-261218.md` mục *Đã xoá* (giữ nguyên, không chép lại) |
| **Đóng câu BA (23/12)** | VIS-1 (cây tiến trình), VIS-2 (Thẻ kho / Thẻ KK) | BA chốt ở docs mà không cần gửi câu hỏi: **V97 R02** — cây áp cùng luật với Danh sách; **V99 R01** — ngoại lệ Lưu kho: Dự thảo hiện cho mọi user có phạm vi Xem kho |
| **E2E 23/12 — việc 18/12 ĐẠT** | **D59-b** (#4), **D59-a** (#5), **D59-c** (#6, chỉ test) | `plans/D59-261223/ket-qua.md`: bản thay thế 410/QĐ-CDTNN (38554) thay 309/QĐ-DTNN — dòng gốc 2953 giữ, dòng đảo +10 (3064, FROM_MOVEMENT_ID=2953), ghi giảm mới −10 (3065), cùng mốc duyệt; tồn 990 → 990. API Hủy bản Đã duyệt ⇒ 400 câu mới, `cancelLocked=true`. Bản cũ giữ Đã duyệt là **đúng cấu hình** (`replacement.keep-approved-doc-types` = `QDXH,QDNH`). Không chạy được: gọi lại không đảo 2 lần (chỉ unit test), màn Lịch sử biến động (chỉ hiện cây đã Kết thúc), ca Chờ duyệt (cần QLVB thật) |
| | **D63-1** (#7), **D54-b** (#12), **V95-R01** (#16), PM-2579, PM-2599, PM-2550 | `plans/E2E-1218-261223/ket-qua.md`: cây 37331 node mở nhánh = QĐ giao NV, QĐ ĐCNB ở văn bản phụ; văn bản Từ chối 14216/12720 Xem trùng từng byte tệp đã gửi; V95 (script chạy DEV 09:29) luong_totruong ra cấp Chi cục, admin_dtnn cấp Cục; PNK 37326 in chỉ họ tên người giao hàng; form 38456 bỏ khoảng trống. **PM-2579 lệch md:** ô *Đơn vị ban hành văn bản căn cứ* bị TuyenHD khoá `READONLY_WHEN=ALWAYS` (21/12), md :69 ghi "Chọn từ danh mục" — xem (B) |
| | **QHNS-SO** (#19), **Lưu kho V99/V100** (Thẻ KK) | `plans/LK-261223/ket-qua.md`: In sổ Lô 02-1 ra đúng Mã QHNS của phiếu mới nhất có giá trị theo 4 khoảng in. Thẻ KK 7253 (tạo E2E, Chờ duyệt): người Gửi duyệt, Xem Chi cục, Xem Cục thấy; người tạo (không gửi) và Chi cục khác không thấy; Dự thảo hiện cho mọi user cùng phạm vi kho. Chưa E2E: chân ký đang chờ / đã ký, Thẻ kho Chờ duyệt (thiếu tài khoản / dữ liệu KV3) |
| | **VIS-1812 phần code** (#25a) | `plans/VIS-1812-261223/ket-qua.md`: 5/5 ca chính ĐẠT (Dự thảo, Chờ duyệt, Đã duyệt, cây, QLVB), BE local, script chạy DEV 09:29. Không chạy được: chân ký cấp sau (không có dữ liệu trong phạm vi tài khoản test). Phần còn lại ở **#25** |
| | **PM-2561** | `plans/SIGN-261223/ket-qua.md`: PNK 6460, LNK 11840 (đã ký chân trước, đang giữ chân sau) `canReject=true`, nút Từ chối bấm được; QLCL BBNDK_CL 2201 vẫn khoá. Không chạy được API Từ chối thật (không có tài khoản giữ vai Kế toán trưởng); nháp LNK 38555 đã xoá |
| | **Script DEV 23/12** | V95-R01 `83ae0f0b1eca` (3 dòng), VIS-1812 `a125d0655501` (12 dòng), menu D34 `133b57606bc6` (1 dòng: `DS_TO_CHUC_DGSPH`) — COMMIT 09:29, refresh-cache 200. PM-2562 và PM-2599 **không cần chạy**: DEV đã có hiệu lực (tab TBNH tắt từ 30/11; PNK đã trỏ mẫu `pnk-261218`) |

## (A0) Việc 18/12 còn mở sau E2E 23/12

| # | Mã | Kết quả E2E 23/12 | Còn lại |
|---|---|---|---|
| 21 · Anh | **CHAN-DI** (Q16.1) | **KHÔNG ĐẠT → đã sửa, commit BE `d420287a4` (23/12).** Bước bên giao BBGN_k2/BBDC_k2 giao người theo vai ⇒ `adminFormStep` null ⇒ luật chân đơn vị đi bị bỏ qua. Sửa `DocSignerAdminService` (tra task bpm đang mở thuộc `sourceSiteSteps`; lọc ứng viên + chặn người nhận ngoài Chi cục đi, key `businessMinutes.signerAdmin.originCandidate`), `DocSignerBranchScope.forBranchWarehouses` (theo Phân quyền kho). Test 30/30 + 2/2; `:config-engine-service:test` 3763/0. E2E lại BBGN 23348 (admin_dtnn, đơn vị đến): trước 200 + 57 ứng viên CC-HN, sau **400 "Chỉ Quản trị kho của Dự trữ Đà Nẵng…"** — `plans/SIGN-261223/ket-qua.md` mục Bổ sung | **Phía đơn vị đến: xong.** **Còn (việc riêng):** phía Quản trị kho Chi cục ĐI — nguồn ứng viên gốc của `lib-approval` (`SignerReassignService.adminContextFor` → `plan.editors()`) tính theo kho chứng từ (Chi cục nhận) ⇒ danh sách sau lọc có thể rỗng, `adminReassign` kiểm theo danh sách gốc. Cần sửa `lib-approval` lấy ứng viên bước `orgField=DELIVERER_WAREHOUSE_ID` theo kho bên giao. Chưa có tài khoản Quản trị kho CC-DN để E2E. **Rà 23/12: không phải lỗi code** — `editorsOf` đã cộng kho riêng theo bước (`stepOrgIds` ← `orgField=DELIVERER_WAREHOUSE_ID`), bước bên giao vai SITE (PRESERV_TECH / SITE_HEAD, DEV khớp repo) nên không bị lọc theo Chi cục chứng từ. "57 ứng viên CC-HN" do DEV không có cán bộ CC-DN có quyền ở Điểm kho Hòa Vang. Thêm test `SignerPlanServiceTest` (lib-approval 475/0), commit BE `cc7441b7d` — `plans/CHANDI-DI-261223/ket-qua.md`. Còn: dữ liệu + tài khoản Quản trị kho CC-DN để E2E |
| 17 · LinhDt101 | **D60** | **KHÔNG CHẠY ĐƯỢC — chặn bởi #23 CAT.** SELECT theo điều kiện code: lô 1483 tính tới Chi cục 52 tên, dừng ở Điểm kho 38 tên (đúng ý D60). Màn Thẻ lô trả 0 thẻ cho mọi lô Lương thực / Muối: 251 BBNDK_CL Đã duyệt còn mã cũ `LT`/`MUOI`/`VT` trong khi `GOODS_CATEGORY` DEV đã seed lại `01`/`04` ngày 16/12 (`LotCardRepository.java:54`) | Làm #23 CAT (di trú mã) rồi E2E lại lô 1483 |
| PM-2586 · Anh | Người lập không có quyền Xem kho vẫn thấy chứng từ mình lập trên cây | **KHÔNG CHẠY ĐƯỢC.** Ca thật duy nhất (thuong_test lập ở nhánh `29114:6` KV1, chỉ có Xem ở KV3): mở cây bị chặn **trước** đoạn code PM-2586 — gốc 29114 "không có quyền xem", QĐ 29116 / PNK 29123 do chính user lập trả `docConfiguredAccess.denied` (`DocHeaderServiceImpl.java:2304-2308` `loadForTree`) | Anh chốt: người lập không có quyền Xem kho có được mở cây gốc không (xem (B)). Nếu có thì sửa `loadForTree` cho người lập |
| 20 · LinhDt101 | **D34** | Script menu đã chạy DEV | Gửi BA bảng rút gọn tên sheet dài hơn 31 ký tự |
| PM-2562 · Anh | Tab tra cứu Thông báo giao hàng | DEV đã có hiệu lực (không chạy script) | ✅ E2E 23/12 cùng #25: tab tra cứu TBNH ẩn bản chưa gửi của người khác (`plans/VIS25-261223/`) |

**Dữ liệu E2E để lại trên DEV (23/12):** QĐ 38554 `410/QĐ-CDTNN` Đã duyệt (thay 309/QĐ-DTNN) + tệp 34292; tệp mồ côi 34291; Thẻ KK 7253 `CT-THE-KK/0002/CC-KV3` **Chờ duyệt** (chờ `thukhocc3` ký); LNK 38555 đã xoá (STATUS=0). Danh sách ở `tao-moi.tsv` từng thư mục.

**Ghi nhận phụ từ E2E (chưa xác minh, chưa thành task):** `stock-card/search` admin_dtnn Lương thực trang 6 cỡ 100 ⇒ 500 ORA-01795 (traceId a2396ff5-…); sổ in Lô 02-1 cột Tồn cộng chung 2 mặt hàng và tồn đầu kỳ giữa các khoảng in không khớp; `save-and-submit` QĐ Đã duyệt trả `cancelLocked=false` (GET sau trả true); `search-all` QLVB của admin không lọc > 30 giây; danh sách ô Đơn vị ban hành văn bản căn cứ có giá trị trùng ("Chính phủ" ×2, "Bộ Tài chính" ×2).

## (A) Dev làm được — chưa xong

### A1. Việc mới từ docs vòng 97–117 (23/12)

| # | Mã | Việc còn lại | Docs yêu cầu (minh chứng) | Hướng xử lý | Trạng thái |
|---|---|---|---|---|---|
| 26 · Anh | **KT-97** (Cao — đổi luật Kết thúc, làm thành 1 lô) | ① Kết thúc nhập hàng **chỉ bị chặn bởi Chờ duyệt**. Dự thảo không chặn; serial *Đang nhập* không chặn; BB kiểm kê Dự thảo không chặn. ② Dự thảo còn lại sau Kết thúc **chỉ Xem · Xóa (+ Tải file)**, trừ BCKQ; nhánh mở lại thì bình thường. ③ Serial của PNK Dự thảo sau Kết thúc **chỉ xem**, câu báo *"Nhánh đã Kết thúc nhập hàng — chỉ xem serial"* | V97 R01, V107 R01, V111 R01: `tong-quan:416, 458`, `qdnh:203-205`, `nhvk:127`, `bbkk:83`, `bckk-kcl:61` · V98 R01: `tong-quan:416`, `quy-uoc:122, 132, 204` · V108 R02: `nhvk:22, 116` | **Hiện trạng:** DEV bật `IMPORT_BRANCH_RULE/FINISH_BLOCK_DRAFT` và `FINISH_BLOCK_SERIAL_IN_PROGRESS` (`DocExecutionStatusService.java:553-590`). `requireStocktakeResolved` (`:723-734`) vẫn tính BB Dự thảo. `DocBranchActionGuard.java:57-111` chỉ khoá Dự thảo của `TBNH`; `FINISHED_BRANCH_READ_ONLY` chỉ áp `EXPORT`. Serial không xét nhánh đã Kết thúc (`DocImportSerialRules.java:122-159`). **Sửa:** ① DB tắt 2 cờ (script + ROLLBACK). BE `:724-730` chỉ đếm BB Chờ duyệt. Sửa test `DocExecutionStatusFinishRulesTest`. ② BE mở `isDraftOfFinishDeleteType` cho mọi Dự thảo chiều nhập, trừ `finish-exempt` (BCKQ); FE dùng lại cờ `finishedDeleteAllowed`. ③ BE `lockingStatus`: thêm điều kiện nhánh đã Kết thúc, message key mới, `serialEditable=false`; FE hiện câu báo. **Phải làm ①②③ cùng lượt:** tắt cờ ① trước thì sẽ còn Dự thảo sửa hoặc gửi được trên nhánh đã đóng | 🟡 **Code + test xong 23/12 — commit BE `df59e6785`, FE `69d24f82`.** E2E local ĐẠT đủ ① ② ③ + BB KK + đối chứng Chờ duyệt (① chạy trong cửa sổ tắt cờ tạm 42 giây trên DEV 11:58, đã ROLLBACK) — `plans/KT97-261223/ket-qua.md`. **Còn duy nhất:** khi deploy BE chạy lại script `fc4db7442b3c` (không ROLLBACK) |
| 27 · Anh | **KK-103** (kiểm kê) | ① BC kiểm kê Dự thảo **không** khoá ⊕ BB và **không** chặn Hủy BB; chỉ BC Chờ duyệt / Đã duyệt khoá. ② BC kiểm kê nạp lại bảng khi còn Dự thảo, cố định từ Gửi duyệt; Gửi duyệt chặn khi còn BB chưa Đã duyệt hoặc nhà kho đổi loại, câu báo theo md. ③ BB kiểm kê Dự thảo của **người khác** vẫn chặn ⊕ BC và rẽ nhánh; câu báo ghi **họ tên người lập** và ngăn/lô | V103 R01: `bbkk:85-86`, `tong-quan:229, 549` · V104 R01: `bckk-dx:63`, `bckk-kcl:61` · V104 R02: `bbkk:83` | ① BE `DocStocktakeRules.java:76-80` bỏ `DRAFT` khỏi `holdsReport`, sửa javadoc, test, bỏ cụm "hoặc Xóa" trong câu báo. ② DB: ACTION_POLICY `{"reloadSourceOnDraft":true}` `DIRECTION='IMPORT'` cho BCKK_KCL và BCKK_DXXL; kiểm lưới `STOCKTAKE_RESULT` có nguồn SQL. BE: message key mới cho (b). ③ BE: tính điều kiện kiểm kê trên cây từ danh sách BB **chưa lọc** nhìn thấy (`DocDecisionTreeService.java:1621-1627` lọc trước `applyStocktakeConditions` `:763-779`); câu báo có tham số họ tên + ngăn/lô (`DocStocktakeReportGuard.requireAllApproved` `:183-205`); FE hiện lý do khoá do BE trả về | 🟡 **Code + test xong 23/12 — commit BE `529846f3e`, FE `ec0719bc`.** ① `holdsReport` bỏ Dự thảo. ② script `update-nhap-hang-261223-kk103-bckk-nap-lai-khi-du-thao.sql` (reloadSourceOnDraft BCKK_KCL/DXXL, **đã chạy DEV 23/12** `85d653905deb`) + câu md "Nhà kho … nay có / không có chênh lệch" khi BC đã lưu. ③ cây tính BB bị ẩn, lý do `MINUTES_DRAFT_OTHERS` + câu họ tên/ngăn-lô (BE `lockedReasonTexts`, FE `addLockedText`); Lưu / Gửi duyệt BC cùng câu. `:config-engine-service:test` 3788/0; FE tsc + biome + Karma process-tree 252/252. E2E local ĐẠT ① ③ (A/B) và ② (lưu lại / mở BC Dự thảo nạp lại bảng, BC thử đã xoá) — `plans/KK103-261223/ket-qua.md`. Chưa E2E: Gửi duyệt bị chặn, câu khi Lưu/Gửi duyệt (unit test) |
| 28 · Anh | **DT-KHAC** (Dự thảo của người khác không giữ chỗ) | ① Kiểm trùng "1 bản còn hiệu lực" khi Lưu chỉ so Chờ duyệt, Đã duyệt và Dự thảo **của chính người lập** (BBĐC, BBGN, BBXNKL, BKPN, BCKQ, LNK, 2 BC KK, BB KK ngăn/lô). BB KK khi Gửi duyệt chặn nếu trùng hoặc chồng vị trí với bản Chờ duyệt / Đã duyệt. ② Trần số lượng Lệnh / PNK không cộng Dự thảo của người khác. ③ Serial trên PNK Dự thảo của người khác không giữ chỗ; kiểm trùng serial lại khi Gửi duyệt và khi Cập nhật kết quả duyệt ngoài | V97 R03, V114 R01: `quy-uoc:368`, `bbdc:226`, `bbgn:163`, `klcvht:204`, `bkpn:59`, `bao-cao-ket-qua:62` · V103 R02, V104 T01 · V104 R03: `nhvk:106` | Cùng một khoảng trống: các kiểm tra toàn vẹn chạy `runUnscoped`/JDBC nhưng chưa phân biệt "Dự thảo của người khác". ① `DocUniqueValueChecker.java:40-41` (UNIQUE_SCOPED: rule 12484, 10895, 10896, 10186, 10810, 9279–9281), `DocBranchKeyService.holdsBranchSlot` (`:256-270, 424-428`), `DocStocktakeUniqueGuard.java:40-83`. ② `DocFieldValidationService.java:603-607` `sumInOtherDocsInScope` (rule 10819, 11305, 12303, 12309). ③ `DocImportSerialRules.OTHER_DOCS_SQL` (`:41-49`). Thêm kiểm trùng serial ở `DocHeaderServiceImpl.java:1654` và ở đường ngoài. Điều kiện chung: Dự thảo chỉ giữ chỗ khi `CREATED_BY = user`. Kèm test cho từng chỗ | 🟡 **Code + test xong 23/12 — commit BE `bab0bab67`.** `DocDraftOwnerPolicy` (nhập + `draftOnlyCreator` + không QLCL) ⇒ bỏ Dự thảo của người khác ở UNIQUE_SCOPED, SUM_SCOPED, một bản / nhánh (BCKQ, kiểm lại khi Gửi duyệt), BB KK ngăn/lô (Gửi duyệt chỉ so Chờ duyệt / Đã duyệt), serial NHVK (kiểm lại khi Gửi duyệt PNK). `:config-engine-service:test` 3773/0. E2E local A/B 3 ca ĐẠT (BBGN 10895, LNK trần 10819, BCKQ một bản / nhánh) — `plans/DTKHAC-261223/ket-qua.md`. Chưa E2E: các lần kiểm lại khi Gửi duyệt, BB KK, serial |
| 29 · LinhDt101 | **LK-113** (Lưu kho) | ① Thẻ kiểm kê Dự thảo: người khác chỉ Xem · Gửi duyệt · Tải file; Sửa · Xóa (cả Xóa hàng loạt) chỉ người tạo. ② Thẻ kho / Thẻ KK Chờ duyệt vào **Việc của tôi** và chuông (*Việc chờ duyệt* · *Được giao quyền Hủy* · *Kết quả duyệt*); bấm thì mở popup *Xem văn bản* có Phê duyệt / Từ chối | V108 R01, V113 R02: `the-kiem-ke:49, 56`, `quy-uoc:308` · V113 R01: `tong-quan:360`, `quy-uoc:308` | ① BE `StockCardServiceImpl` `update` (`:191-198`), `delete` (`:339-346`), `deleteStockCards` (`:354-370`): chặn khi `createdBy ≠ user`, kiểm hết cả lô. FE `stock-card-list.component.ts:169, 359, 390-395`, `stock-card-detail.component.ts:300-305`. ② BE `MyWorkServiceImpl.java:350-353` (`OwnerKey.parse` hiện chỉ nhận `DOC_HEADER` / `REPORT_INSTANCE`) thêm `STOCK_CARD`. Gắn notifier *Được giao quyền Hủy* vào `StockCardApprovedSignerAdmin`. DB: `NTF_TEMPLATE` WEB cho `STOCK_CARD` / `BIN_CARD` × `_SIGN_REQUEST`, `_APPROVED`, `_REJECTED`, `_CANCEL_DELEGATED` (DEV chưa có dòng nào). FE `my-work.dto.ts:2`, `my-work-preview.service.ts:54` thêm loại thẻ | ⬜ Chưa làm |
| 30 · LinhDt101 | **CHOT-THANG** (V112 R03) | Chốt tháng theo **ngày nghiệp vụ** từng màn: BB KK = Ngày kiểm kê; BC KK, BCKQ = Ngày báo cáo; **áp cả Lưu kho** (Thẻ kho theo kỳ thẻ, Thẻ KK theo ngày kiểm kê). Chặn **mọi** thao tác ghi | `quy-uoc:41` | **Nhập hàng:** `DocPeriodLockGuard.java:47-48, 225-241` đã chọn đúng `DOC_DATE` cho từng màn. Nhưng `AP_DOMAIN LATCH_DATA_DOC_TYPE` chỉ seed các loại `STOCK_EFFECT IN/OUT/TRANSFER/ADJUST` (`period-lock-doc-type-seed-261125.sql:33-42`) ⇒ BBKK, BCKK*, BCKQ, LNK không bao giờ bị chặn. DEV hiện không có dòng `LATCH_DATA_GUARD` nào ⇒ guard đang tắt. **Lưu kho:** inventory-service chưa có guard. **Sửa:** DB thêm `LATCH_DATA_DOC_TYPE` cho mọi chứng từ nhập có `STOCK_EFFECT=NONE` (script + ROLLBACK). BE inventory: guard đọc `PERIOD_LOCK`, gọi ở submit / approve / reject / cancel / signer-admin. FE ẩn nút. Cột "kỳ thẻ": chờ câu **LK-1** (`cau-hoi-261223.md`) | ⬜ Chưa làm |
| 31 · LinhDt101 | **LNK-PNK** (V105, V112 R02) | ① Bản in PNK lấy Lệnh **Đã duyệt** cùng HĐ × điểm kho × tên hàng; nhiều lệnh thì lấy lệnh có Ngày ký gần nhất, không sau Ngày nhập kho; không có thì in "…". ② Cảnh báo hạn lệnh chỉ tính lệnh Chờ duyệt / Đã duyệt. ③ PNK lưu ẩn số + ngày Lệnh lúc Đã duyệt, bản in dùng giá trị đã lưu. Lệnh không Hủy được khi còn PNK Đã duyệt dùng nó | V105 R01: `pnk:211` · V105 R02: `pnk:90, 194`, `lnk:77` · V112 R02: `quy-uoc:120`, `pnk:211`, `lnk:178` | ① DB viết lại `DOC_FIELD_KEY NH_PNK_LNK_TEXT`. Hiện câu này lọc `NOT IN ('TuChoi','DaHuy')`, không lọc tên hàng, sắp theo `DOC_DATE`. Sửa thành: `DaDuyet` + EXISTS hàng + `SIGN_DATE ≤ RECEIVE_DATE` + sắp `SIGN_DATE DESC`. ② DB: SQL nguồn `PNK.ORDER_DEADLINE_DATE` đổi sang `IN ('ChoDuyet','DaDuyet')`. ③ DB: thêm 2 ô ẩn cho PNK + `AP_DOMAIN IMPORT_CANCEL_SOURCE_REF` PNK → ô số lệnh. BE: ghi 2 ô khi PNK chuyển Đã duyệt (duyệt trong hệ thống và cập nhật kết quả ngoài). `${LNK_TEXT}` đọc ô đã lưu. Lưu ý giới hạn: `SOURCE_REF` ≤ 2000 byte, câu phải bắt đầu bằng SELECT và không có `;` | ⬜ Chưa làm |
| 32 · LinhDt101 | **NGAY-115** | ① BKPN · BBĐC · BBGN: Ngày lập ≥ Ngày nhập kho muộn nhất của các PNK Đã duyệt trong danh sách (kiểm khi Lưu và khi Gửi duyệt; câu báo *"Ngày lập phải từ <ngày> trở đi."*). BBGN: Ngày kết thúc nhập ∈ [ngày muộn nhất, Ngày lập]. BBĐC: Đến ngày ≤ Ngày lập. ② LNK: Ngày lập ≥ Ngày ký QĐ (ô 3), kiểm khi Lưu | V115 R01: `bkpn:32, 61`, `bbdc:107, 110, 228`, `bbgn:86, 96, 168` · V115 R02: `lnk:75, 167` | DB `DOC_FIELD_RULE` COMPARE: BKPN `DOC_DATE` GTE `END_DATE` (field 31583 đã là ngày muộn nhất). BBĐC `END_DATE` LTE `DOC_DATE`. BBGN `END_DATE` LTE `DOC_DATE`. LNK `DOC_DATE` GTE `DECISION_SIGN_DATE`. BBĐC / BBGN cần thêm ô ẩn "ngày nhập kho muộn nhất" (nguồn SQL từ PNK Đã duyệt). Câu báo có tham số ngày ⇒ kiểm `MSG_KEY` có nhận được giá trị ô so sánh không. Rà nguồn ô 3 của LNK cho nhánh ĐCNB (gốc cây) và nhánh kiểm kê (QĐ xử lý CL) | ⬜ Chưa làm |
| 33 · LinhDt101 | **SL-116** | Ô số lượng: ĐVT **kg** tối đa 3 chữ số thập phân; mọi ĐVT khác **chỉ nhận số nguyên**, câu báo *"Số lượng của <ĐVT> phải là số nguyên."*. Áp cho LNK, PNK, BBGN, BBKK, Thẻ KK, Số dư khởi tạo, kể cả Nhập từ Excel | V116 R01: `quy-uoc:34, 37`, `the-kiem-ke:85`, `pnk:125`, `he-thong/so-du-khoi-tao:26` | Cơ chế đã có ở Thẻ KK: `UomScaleLookup.java:21-50` đọc `AP_DOMAIN UNIT_QTY_SCALE`; `StockCardServiceImpl.java:738-747`. **DB:** khai đủ 31 ĐVT trong `UNIT` (kg=3, còn lại=0). Sửa Tấn (mã 11) từ 3 về 0. **BE:** luật chung cho chứng từ động (ví dụ RULE_KIND `UOM_SCALE` theo cột ĐVT của dòng; Excel lưới đi qua cùng luồng Lưu) và cho `OpeningBalanceValidator.java:67-68`. Đổi câu báo khi scale = 0. **FE:** `maxFractionDigits` theo ĐVT của từng dòng (`dynamic-document-workspace.component.ts:3642-3660`, `opening-balance-line-dialog.component.html:75-77`, `stock-card.const.ts:250`) | ⬜ Chưa làm |
| 34 · LinhDt101 | **NHO-106-112** (DB nhỏ) | ① Mã QHNS PNK, BKCH tối đa 20 ký tự (V108 T01). ② Câu cảnh báo khi bảng BBGN rỗng theo md (V106 T02). ③ BCKQ có Đổi người ký ở menu ⋮ (V112 T01). ④ BBXNKL có Phê duyệt / Từ chối khi bật ký trong hệ thống (V106 T01) | `pnk:87`, `bkch:72` · `bbgn:113` · `quy-uoc:93, 205` · `klcvht` (bảng Chế độ xem, Popup luồng duyệt) | ① DB: `DOC_FIELD_RULE` MAX_LEN 20 cho `BUDGET_REL_CODE` của PNK và BKCH (hiện chưa có luật nào). ② DB: sửa `RULE_PARAM` của 11823 (`minRowsMessages.GOODS`) thành *"Chưa có Phiếu nhập kho Đã duyệt cho lô × hợp đồng này."*. ③ DB: bỏ khoá `hideChangeSignerRow` khỏi 12241 (BCKQ, `DIRECTION='IMPORT'`), giữ các khoá khác. Cờ này cũng ẩn *Đổi người hủy*. ④ DEV đang chỉ cho EXTERNAL (rule 10448 `approvalMethods`), đúng md. Khi demo bật INTERNAL thì khai `SIGNER_ROLE` Bên A rồi E2E Phê duyệt (PIN) / Từ chối | ⬜ Chưa làm |

### A2. Việc cũ còn mở

| # | Mã | Việc còn lại | Docs yêu cầu (minh chứng) | Hướng xử lý | Trạng thái 23/12 |
|---|---|---|---|---|---|
| 25 · Anh | **VIS-1812** (Cao; phần code ĐẠT E2E 23/12) | Phần còn lại sau `9ca6b58d9`: ① ~~chạy script DEV~~ **đã chạy 09:29 23/12** — web DEV cần deploy BE để có `pendingSupervisors` (tới lúc đó user Cục / Quản trị kho không thấy bản Chờ duyệt trên web DEV). ② **Thông báo giao hàng** Dự thảo chỉ người soạn thấy; badge nhóm chỉ tính bản user thấy (V102 T01). ③ **NHVK**: ẩn PNK Dự thảo của người khác trên lưới, tab tra cứu và số đếm; serial PNK Dự thảo chỉ người lập PNK nhập; nhánh có 1 PNK user thấy thì mở thẳng (V102 R01). ④ **BCKQ chiều nhập** (rule 14422 chỉ áp `EXPORT`). ⑤ Cây: node **QĐ con** Dự thảo của người khác chưa lọc. ⑥ ~~E2E 4 tài khoản~~ ĐẠT 23/12 (`plans/VIS-1812-261223/`), còn ca chân ký cấp sau | `quy-uoc:293-310` · V97 R02 (cây) · V102 R01: `nhvk:22` · V102 T01: `tbnh:15, 104` · V107 R01 (Cục vẫn theo luật nhìn thấy) | Script `update-nhap-hang-261218-vis1812-…sql` phủ 11 loại + QDNH. **Không có** TBNH (script ghi "cần luật riêng"), NHVK và BCKQ bản `IMPORT`. ② DB: bật `draftOnlyCreator` cho TBNH; BE `DocImportNoticeStatus` tính badge trên bản user thấy. ③ BE `DocImportSerialVoucherService.java:249-271` lọc PNK Dự thảo có `createdBy ≠ user`; `serialEditable` thêm điều kiện người lập; chặn lưu serial. ④ Thêm BCKQ vào script. ⑤ BE áp `hiddenNodes()` cho `decisionChildren` (`DocDecisionTreeService.java:1597-1599`). Định nghĩa `pendingSupervisors` (`DocListVisibilityService.java:153-170`) hiện tính **mọi** user có CAN_VIEW ở nút Chi cục, rộng hơn "Quản trị kho". Tạm chấp nhận tới khi SA trả lời Q88 (#15) | 🟡 **②③⑤ code + test xong 23/12 — commit BE `193fe2e7f`.** Khoá mới `draftOnlyCreatorUntil` (TBNH: Dự thảo chỉ người soạn thấy tới khi có `NOTICE_SENT_AT`), NHVK lọc PNK Dự thảo của người khác + chặn lưu serial (`stock.serial.voucherNotOwner`), cây lọc QĐ con. ④ đã có trong script VIS sáng 23/12. Commit BE `193fe2e7f`. Script TBNH chạy DEV 13:20 (`f30c0a2b1657`). `:config-engine-service:test` 3775/0, `:category-service:test` 1709/0. E2E local A/B 14 ca ĐẠT (API + giao diện cây / tab tra cứu TBNH + serial chiều người lập) — `plans/VIS25-261223/ket-qua.md` |
| 2 · Anh | **D56 + D53** | Còn E2E ⓐ (BCKQ sau Kết thúc), ④ (D53 3 cây), ⑤ (Năm KH) | Như bản 18/12 | Anh chốt 18/12: bỏ ⓐ. Không làm tiếp thì xoá mềm 38301 | ✅ **E2E 23/12 ĐẠT (④ ⑤).** ④ ⊕ BKCH/PNK nhánh trong 1 Chi cục chưa có chứng từ (38607) điền gốc 1561, không lấy QĐ giao NV 1568; 18673 ra số QĐ Cục; 36097 / 35486 giữ số đang dùng (B.3). ⑤ không chứng từ nào lệch năm gốc (DEV không có cây khác năm). Ghi chú: 18674 thiếu `BRANCH_KEY` (dữ liệu cũ) nên 18673 lẫn 2 số; BBBGM/BBTGN_VT còn trống Năm KH — `plans/D53-261223/ket-qua.md` |
| 8 · Anh | **D63-T03** [Unverified] | Vế "điểm kho bên giao = mọi điểm kho Chi cục ở dòng Đi" của QĐ ĐCNB Chi cục | `qlvb:245` | Rà `DocBranchScope.java:121-139`, `DocDecisionTreeService.java:1636-1656` | ✅ **Rà 23/12: khớp md, không sửa.** Ô Điểm kho bên giao BBGN/BBDC (nguồn SQL DB) = mọi điểm kho SITE đang dùng của Chi cục dòng Đi; nhánh bỏ dòng Đi; Chi cục kho đi theo dòng Đi. E2E `field-options` 3 QĐ (416, 405, 390) khớp Danh mục kho — `plans/D63T03-261223/ket-qua.md` |
| 9 · Anh | **D61-E2E** | Câu riêng "Điểm kho đi chưa có người có vai trò ký X" | `bbdc:8`, `quy-uoc:155` | E2E BBGN, BKCH nhánh ĐCNB | ⬜ Để sau |
| 10 · LinhDt101 | **VR-UI** (D5, D21, D48) | Đã đạt qua API, còn bấm trên giao diện | Như bản 18/12 | Như bản 18/12 | ⬜ Để sau |
| 13 · LinhDt101 | **D62-a** | 5 mẫu Jasper + bản in PNK không còn chữ Nợ/Có | `BA-84:26, 94` | Cần quyền MinIO | ⬜ Chưa làm |
| 14 · LinhDt101 | **D4-E2E** | BBĐC/BBGN hình thức khác, người lập trùng cấp cuối | `bbdc:8` | Cần dữ liệu sạch | ⬜ Chờ dữ liệu |
| 15 · Anh | **D58 + V94/V95/V96** | Quyền thao tác = chức năng QTHT ∩ phạm vi Xem; Quản trị kho chỉ trong phạm vi Xem của chính user | Như bản 18/12 | Như bản 18/12. Phần định nghĩa Quản trị kho dùng chung với `pendingSupervisors` (#25) | ⬜ Để sau; nguồn QTHT chờ SA Q88 |
| 18 · LinhDt101 | **D23** | Lô 311 tồn ở hàng cha 1503 | `ba-reply-261217-1300:21, 43` | [Unverified] có thể đã nằm trong issue 27 (BE `442a17bbf` + dọn hàng cấp cha). SELECT lô 311 trên DEV để xác nhận; còn thì làm script riêng | ⬜ Kiểm lại |
| 22 · LinhDt101 | **BBBGK-SOQD** | Số QĐ BBBGK nhận văn bản cấp Cục gốc | `tong-quan:345` | E2E 2 nhánh | ⬜ Để sau |
| 23 · LinhDt101 | **CAT** | Di trú mã loại hàng `01/02/04` | `ba-reply-261217-1300:20, 39` | Như bản 18/12 | ⬜ Chưa làm |
| 24 · LinhDt101 | **D15** | Sửa ở bước đồng bộ `SYNC_CONTRACT_GOODS → GOODS` | `ba-reply-261217-1300:19, 44` | Như bản 18/12 | ⬜ Chưa làm |

## (B) Anh quyết / gửi

| Mã | Việc | Hướng xử lý |
|---|---|---|
| Gửi-QA | `cau-hoi-261223.md` mục 1: **1 câu** gửi SaCTM (LK-1: cột "kỳ thẻ" dùng cho chốt tháng Thẻ kho). VIS-1 và VIS-2 đã đóng | Anh gửi BA |
| Gửi-SA | `cau-hoi-261223.md` mục 2: Q88 (giữ nguyên): nguồn chức năng thao tác và *Đổi người ký* ở QTHT, dùng cho #15 và cho định nghĩa `pendingSupervisors` của #25 | Anh hỏi SA |
| D34-BA | Bảng rút gọn tên sheet dài hơn 31 ký tự (#20) | Anh gửi BA khi dev lập xong bảng |
| T11-10 | Nút "KNCL sau khi nhập kho" hiện 2 lần (ngoài phạm vi QLNH) | Anh quyết |
| Deploy | Deploy BE nhánh lên DEV. Cần cho: `GRID_SUM` (PM-2534), `pendingSupervisors` (#25 — **script VIS đã chạy 23/12**, web DEV đang thiếu phần Cục / Quản trị kho thấy Chờ duyệt), D59-a/b, D54-b, D60, QHNS-SO, CHAN-DI (`d420287a4`) | Anh quyết thời điểm — **nên sớm** |
| PM-2586 · Anh | Người lập KHÔNG có quyền Xem kho của nhánh: có được mở cây (gốc QĐ) để thấy chứng từ mình lập không? Hiện `loadForTree` chặn trước khi tới code PM-2586 | Anh chốt (theo `quy-uoc` "người lập luôn thấy chứng từ của mình" thì nên cho, chỉ thấy nhánh có chứng từ của mình, chỉ xem) |
| PM-2579 | Ô *Đơn vị ban hành văn bản căn cứ* bị TuyenHD khoá `READONLY_WHEN=ALWAYS` + tự chọn theo Số văn bản căn cứ (21/12), md `quan-ly-van-ban.md:69` ghi "Chọn từ danh mục" | Anh xác nhận giữ khoá (trao đổi TuyenHD) hay mở theo md |
| Thẻ KK 7253 | Thẻ tạo khi E2E, đang Chờ duyệt chờ `thukhocc3` | Anh quyết: để nguyên hay Từ chối / Hủy |

## (C) Chờ BA / SA / tester

| Mã | Việc | Docs / căn cứ | Chờ gì | Khi có trả lời |
|---|---|---|---|---|
| D44 | Sửa/Xong ở Công văn xuất dự thảo | TH:170 | SA/BA | — |
| D43 | Văn bản Cấp Thủ tướng | `ba-reply-261217-1300:33` | Đặc tả phân hệ Quản lý kế hoạch | Có đặc tả mới code |
| PM-2064 + T-248, PM-2521, PM-2061, PM-2039 | Như bản 18/12 | TTD14 (C) | Tester verify DEV / đóng Jira | — |
| Testcase ST | File `…Testcase-SystemTest_Nhap hang_v1.0.xlsx` được cập nhật trong khoảng `71e46da64` → `fdfd50375` (207 → 280 KB) | `docs/business` | Tester | Đối chiếu khi tester báo lỗi; không rà chủ động |

## (E) Script DB chưa chạy DEV

**Không còn script nào của việc 18/12 chưa chạy DEV** (23/12 09:29). Đã chạy: E9 VIS-1812 `a125d0655501` (12 dòng), E10 V95-R01 `83ae0f0b1eca` (3 dòng), E11 menu D34 `133b57606bc6` (1 dòng — đè nhãn `DS_TO_CHUC_DGSPH` của tuyenhd theo anh duyệt). E12 PM-2562 và E13 PM-2599 không cần chạy (DEV đã có hiệu lực, dấu `UPDATED_BY` bị lần ghi sau đè). Đã có từ trước: `d63-1-dcnb-ltm-261218`, `hang-cap-cuoi-261222`, `pm2540-ap-domain-261222`, `pm2579-dvbh-can-cu-261218`.

## (D) Vận hành / môi trường

| Mã | Việc | Chờ gì |
|---|---|---|
| SIT | Chạy lên SIT: script PM-2534 (đường dẫn mẫu SIT khác DEV), PM-2540 (SIT/UAT chưa seed), khoá hàng cấp cuối issue 27 (SIT chưa có khoá, dữ liệu đã dọn 22/12) | Anh duyệt từng script SIT |
| SIT-27 | 72 chứng từ phía xuất bị chèn lại khoảng 14:31 ngày 22/12, sau lần dọn (không rõ ai chèn) | Anh hỏi nhóm xuất |
| PM-2518-log, A12-tiếp, Dọn E2E (38255, 38249, 38301) | Như bản 18/12 | Như bản 18/12 |
