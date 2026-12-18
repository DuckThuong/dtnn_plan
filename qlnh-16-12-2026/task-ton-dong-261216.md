# Task tồn đọng QLNH — cập nhật 18/12/2026 09:30 (sau lô 4 + BA trả lời 10 câu, docs `afddf1404` vòng 92–95)

> **Anh yêu cầu 15:55:** xoá task đã done trên local, chỉ giữ task chưa xử lý, ghi hướng xử lý và minh chứng docs.
> - **Tiêu chí xoá:** đã commit trên nhánh `thuongtd6/feat/update-qlnh` **và** E2E local / verify ĐẠT (việc rà code: đã rà xong, phần Lệch được tách thành task mới bên dưới).
> - Bản trước khi lọc: `plans/backup-plan-261217/task-ton-dong-261216.truoc-loc-1617.md`.
> - Tệp không ghi việc push/merge. Mốc docs: `3c3404c57` (vòng 90–91).

**Viết tắt docs** (gốc `docs/business/docs/nhap-hang/`): `tong-quan` = `0-thiet-ke-tong-quan.md` · `qlvb` = `quan-ly-van-ban.md` · `quy-uoc` = `_quy-uoc/quy-uoc-ql-nk.md` · `the-kho`, `the-kiem-ke`, `the-lo-hang` = `luu-kho/*.md` · `bkch`, `bbdc`, `nhvk`, `pnk` = `nhap-hang/quan-ly-nhap-kho/{bang-ke-can-hang, bien-ban-doi-chieu, nhap-hang-vao-kho, phieu-nhap-kho}.md` · `BA-84` = `Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md`.

## Đã xoá khỏi bảng (done local)

| Nhóm | Mã | Bằng chứng |
|---|---|---|
| Lô 3 (T-385…T-393) | D19, D3, D38, D10, D11, D12, D16, V84-B6, D6, V84-B7, V84-B4, A70, D29, D30, D31, A71, D25, D27, D28, D32, D33, D20, D7, Q13-INTERNAL, Lô-V84, Q2-PM | Kết quả từng task T-385…T-393; DDL D25/D33 đã có trên DEV (`STOCK_CARD.BUDGET_REL_CODE` 80 byte, `STOCK_LEDGER.LINE_NOTE` 2000 byte — SELECT 17/12) |
| Verify (A) | D13, D52, D57, KB-211 (đã lập câu hỏi) | `plans/verify-261217/T-394/BAO-CAO.md`; `plans/lo4-261217/verify/BAO-CAO.md`; `plans/verify-261217/T-394/kb211-cau-hoi.md` |
| Lô 4 | D49, D50, D51, D55 (T-439) · D60 (T-441) · D5 (T-430) · D21 (T-431) · D48 (T-445, script trần + câu báo LNK 11305 đã có trên DEV) · D54 luồng chính · D59/D62/D63 phần rà | `plans/T-439-e2e/ket-qua.md`; `plans/T-441/ket-qua.md`; `plans/verify-261217/T-430/ket-qua.md`; `plans/T-445/ket-qua.md`; `plans/lo4-261217/ra-soat-v90-91.md` |
| D9 (18/12) | D9 node Chi cục nhánh ĐCNB mở mới = Đơn vị ban hành (BE `2241af082`) | E2E giao diện T-447 (LEAD duyệt 18/12): ca A (LT tự tạo 38296), D (VT tự tạo 38294), E (36097, 22220), F (35486, 18673) ĐẠT theo BRANCH_KEY. Giới hạn: ca B/C (Đơn vị ban hành ≠ Chi cục của điểm kho) không dựng được trên màn vì form khoá Đơn vị ban hành theo tài khoản ⇒ chỉ có unit test; Muối chưa chạy riêng; 11243 giữ 11243:205 nhưng chưa thấy node trên cây |
| QLVB-BC (18/12) | Breadcrumb/tiêu đề Xem chi tiết – Chỉnh sửa + Quay lại hỏi xác nhận (FE `6fef9370`, `8b2f1dd5`) | E2E T-463 3/3 ĐẠT — `plans/lo4-261217/verify-qlvb-bc/BAO-CAO.md` |
| Script DEV (18/12) | E3 V83-R02 (chạy 08:48, mã `0217bb90174f`, ROLLBACK `b3116a2064d3`, LEN 2040) · E8 D56 19 ô T-446 (chạy 08:54, mã `78abf4d47749` = bản `c_dry:=0` của `2451cdc7badd`, ROLLBACK `58d6874a636c`, 19/19 ô) · D56 6 ô (17/12 16:13, mã `3ff23fccd234`) | `tools/dev-sql-runner/logs/run-log.md`; E3 còn bấm verify trên DEV khi có người rảnh |
| Script / vận hành | E2 (chạy DEV 14/12), E7 (chạy DEV, E2E 3/3), E6 (không dùng cho DEV), DEV-SSO (lô 4 đã chạy E2E trên web DEV) | Mục (E), (D) bản cũ |

> D5, D21, D48 mới E2E **qua API** (chưa bấm trên giao diện); phần còn thiếu gom ở dòng **VR-UI** mục (A).

## (A) Dev làm được — chưa xong

| # | Mã | Việc còn lại | Docs yêu cầu (minh chứng) | Hướng xử lý | Trạng thái 16:00 |
|---|---|---|---|---|---|
| 2 | **D56 + D53** (T-442, T-446) | Chứng từ nhánh ĐCNB (LT·Muối và Vật tư) lấy *Số QĐ / Ngày ký QĐ* theo **gốc cây**, không lấy QĐ giao NV: PNK, LNK, BBĐC, BKPNK, BKCH, *Số QĐ cấp thực hiện* của BCKQ | `tong-quan:559, 566` (trong 1 Chi cục → QĐ ĐCNB Chi cục; giữa các Chi cục → QĐ cấp Cục) · `tong-quan:569, 575` (vòng 90 T01: gồm Vật tư) · `bkch:68-69` · `pnk:82-83` | BE xong (`46e7c52c6`: cây trả `rootDecisionNo` + `currentDecisionNo`, nhánh đang dùng giữ số tới Kết thúc). FE xong (`351ec832`). Script 6 ô Số QĐ (gồm 5579) đã chạy DEV 16:13. ③ T-446 xong 18/12: script 19 ô lượng/kho/giá/hàng theo nhánh (BE `c4b513b68` — commit này mang nhầm thông điệp T-442 do 2 nhóm commit trùng lúc, nội dung là 3 tệp T-446; sửa popup trùng của T-442 nằm ở `93e9e94ad`), **đã chạy DEV 18/12 08:54** (mã 78abf4d47749 = bản `c_dry:=0` của `2451cdc7badd`; ROLLBACK `58d6874a636c`; 19/19 ô, refresh-cache 200). T-442 E2E ca 1–5 ĐẠT (`plans/T-442/e2e/BAO-CAO.md`). **Anh 18/12 09:35: bỏ qua phần E2E còn lại, T-442/T-435 đóng.** ⓑ ĐẠT (nhóm 3, 18/12 09:3x): sau script 19 ô, form gửi DECISION_NO = gốc cây; cây 36018 đủ hàng/lượng/giá/kho; cây 28692 kho lọc theo nhánh (1211 vs 1541), Hàng/Đơn giá rỗng do cây 193 chưa có PXK Đã duyệt (thiếu dữ liệu, không phải hồi quy). Còn lại (chỉ E2E, không sửa code): ⓐ ca 6 lập BCKQ sau Kết thúc — đã tạo QĐ Cục 38301 `407/QĐ-CDTNN` (VT, Đến CC KV III, Dự thảo, ghi `tao-moi.tsv`) làm gốc; bước tiếp: gửi QLVB → luong_chicuc3 lập QĐ giao NV → Kết thúc → BCKQ, kiểm *Số QĐ cấp thực hiện* = số gốc cây. Dừng vì SSO DEV lỗi 400 từ 09:20 và anh chốt bỏ qua. Không làm tiếp thì xoá mềm 38301. Tồn đọng tách riêng: chứng từ 1555/1634/1635 (gốc T100-01, nhiều Chi cục) vẫn ra 19 kho do R7 rỗng (có từ trước, `plans/T-446/ket-qua.md`). Còn: ④ D53 E2E lại 3 cây 36097, 18673, 35486 + 1 nhánh trong 1 Chi cục chưa có chứng từ (bản trước sửa KHÔNG ĐẠT: 4/63 BKCH đúng gốc — `plans/T-444/BAO-CAO.md`); ⑤ kiểm *Năm KH* theo gốc cây (`DocPlanYearResolver.java:98-112`, D63-2) | ⬜ Code + script DEV xong; còn E2E ⓐⓑ, D53 ④, Năm KH ⑤ (để sau) |
| 4 | **D59-b** (Cao — rủi ro sai tồn) | Bản thay thế QĐ xử lý chênh lệch *Đã duyệt* ⇒ **đảo bút toán bản cũ rồi ghi lại**, cả hai mang mốc duyệt của bản thay thế; không ghi lùi, không đụng tháng đã chốt. Hiện bản cũ chỉ sang EXPIRED, không đảo ⇒ **ghi giảm 2 lần** | `the-kiem-ke:99, 123, 143` · `quy-uoc:123` · `the-kho:39` | BE: `DocReplacementGuard.java:152-174` gọi đảo movement STOCKTAKE của bản cũ (`writer.cancel`) rồi ghi bản mới; tham số hoá `approvedAt` ở `StockStocktakeAdjustment.java:77`; xử lý cả nhánh `keepsApproved`; test chống ghi 2 lần + tháng đã chốt | ⬜ Chưa làm |
| 5 | **D59-a** | QĐ xử lý chênh lệch *Đã duyệt* **không được Hủy** (chỉ thay thế); Từ chối vẫn đảo | `quy-uoc:123` · `the-kho:39` | BE chặn ở `DocHeaderServiceImpl.java:2144-2168` + `DocHeaderGuards.java:119, 300`, message VI/EN; FE ẩn Hủy (`cancelLocked`); test | ⬜ Chưa làm |
| 6 | **D59-c** | Test khoá: Hủy riêng Phiếu nhập bù không chạm bút toán STOCKTAKE | `quy-uoc:123` (BA vòng 47) | Thêm test `StockStocktakeAdjustmentTest` (code hiện Khớp [Inference]) | ⬜ Chưa làm |
| 7 | **D63-1** [Unverified — sub-agent rà] | `NHAP_LTM_DCNB` còn khai QĐ giao NV là **văn bản phụ**; docs vòng 90 T02: QĐ giao NV ĐCNB là văn bản **mở nhánh** | `tong-quan:139` (ĐCNB mở nhánh bằng QĐ giao NV) · `tong-quan:455, 506` · `qlvb:31` | Dev đọc lại `AP_DOMAIN IMPORT_BRANCH_*_KIND` trên DEV; lệch thì script đổi kind + ROLLBACK (xem cả `NHAP_LTM_DCGCC`), sửa chú thích `import-tree-branch-nodes.ts:288-291`. **Làm sau D9/D56** (cùng vùng cây) | ⬜ Chưa làm |
| 8 | **D63-T03** [Unverified] | Vế "điểm kho bên giao = mọi điểm kho Chi cục ở dòng Đi" của QĐ ĐCNB Chi cục chưa tìm thấy trong code | `qlvb:245` | Rà `DocBranchScope.java:121-139`, `DocDecisionTreeService.java:1636-1656`; ghi Khớp/Lệch, lệch thì tách task | ⬜ Chưa rà |
| 9 | **D61-E2E** | Câu riêng *"Điểm kho đi chưa có người có vai trò ký X"* mới có unit test | `bbdc:8` · `quy-uoc:155` | Code xong (BE `88ed47b54`, FE `d9388a77`). E2E local: BBGN và BKCH nhánh ĐCNB, điểm kho đi không có người mang vai ⇒ Gửi duyệt báo câu riêng; chân bên nhận vẫn câu chung D6. Lưu ý: BPMN `NHAP_LTM_DCGCC` không có bước ký bên giao ở BBĐC nên ca này không phát sinh | ⬜ Chưa E2E (anh 18/12: để sau; T-461 chưa ai nhận) |
| 10 | **VR-UI** (D5, D21, D48) | Đã đạt qua API, còn bấm trên giao diện | D5: `bkch:79` · D21: `BA-84:41` · D48: `tong-quan` §4.4.1, `lenh-nhap-kho:98, 111`, `pnk:105, 124-125` | D5: Gửi duyệt BKCH hình thức khác có ô Giám sát nhập tay; ca ĐCNB cần tài khoản người lập (`thukho_luong`). D21: nạp hàng BBKK QĐ 38235 (chỉ Muối) không còn Gạo. D48: lập LNK/PNK vượt trần thấy câu mới | ⬜ Chưa E2E UI (anh 18/12: để sau; T-462 chưa ai nhận) |
| 12 | **D54-b** (Bug Thấp) | Văn bản Từ chối bị cập nhật sau lúc từ chối > 60 giây ⇒ Xem bỏ bản Word tải lên, dựng lại theo mẫu | `qlvb:285` (bản tải lên là bản chính thức) · `qlvb:45` (Từ chối không sửa lại được) | BE: văn bản gửi QLVB (`EXT_SYSTEM`) ở Từ chối luôn trả tệp đã gửi — `DocRejectedViewStamp.java:54`, `DocTemplateRenderServiceImpl.java:445, 477`; thêm test. Kèm: E2E Từ chối / Đã hủy khi có QLVB thật | ⬜ Chưa làm |
| 13 | **D62-a** (Verify Thấp) | Xác nhận 5 mẫu Jasper (`CLGNK`, `CLVTTBNK`, `CLMNK`, `CLGNK_V1`, `CLTNK`) và bản in PNK không còn chữ Nợ/Có | `BA-84:26, 94` | Mở `.jrxml` qua kho lưu trữ / màn Báo cáo DEV, in thử PNK; thấy Nợ/Có thì tách task sửa mẫu. Cần quyền MinIO | ⬜ Chưa làm |
| 15 | **D58 + D63-6 + V94-R01 + V95-R02** (từ (C) lên; BA chốt 17/12) | Quyền thao tác trên kho của 1 Chi cục = (QTHT: có chức năng thao tác) **∩** (Phân quyền kho: phạm vi Xem gồm kho của Chi cục đó, kế thừa theo cây); bỏ "Cục chỉ xem"/"quyền ở nút Cục không tự xuống Chi cục". **Quản trị kho** = có chức năng *Đổi người ký* ở QTHT **và** là user cấp Chi cục (nút Xem cao nhất là Chi cục/Điểm kho/Kho), tính cả quyền gán ở kho con | `ba-reply-261217-1300:23, 45` · `tong-quan:590-601` · `quy-uoc:93, 197` · `qlvb:176` · `phan-quyen-dieu-chuyen-noi-bo:60` | Code chỉ đọc `CAN_VIEW` (`DocBranchUserScope.java:42`), `canAdminister` chỉ tính nút Chi cục (`:89-135`), ném `deptViewOnly` (`:240-257`). **Anh chốt 18/12:** viết sẵn code, vế "chức năng QTHT" đi qua 1 cổng (interface) — mặc định coi như có chức năng (giữ hành vi), khi SA cấp nguồn chỉ cần viết lớp nối + bật cấu hình. Sửa `canOperate`/`requireOperate*` (`DocDecisionBranchGuard.java:181`, `DocDecisionTreeService.java:480`), `administerChecker` (`DocSignerAdminService.java:69, 312-320`, `DocApprovedSignerAdmin.java:96, 173`, `MyWorkServiceImpl.java:218`), `AP_DOMAIN BRANCH_ACTION_OWN_UNIT_ONLY` | ⬜ Chưa làm (để sau; nguồn chức năng QTHT chờ SA) |
| 16 | **V95-R01** (mới) | Cấp tài khoản theo **nút cao nhất gắn cờ Xem**: gán ở Cục ⇒ user cấp Cục (ô *Cấp đơn vị ban hành* khoá Cấp Cục, không lập văn bản Chi cục); chỉ gán ở Chi cục/Điểm kho/Kho ⇒ user Chi cục | `tong-quan:593` · `qlvb:61, 176` | **Anh chốt 18/12: làm theo docs** — chỉ dùng `SYNC_USER.ORG_UNIT_ID` khi user không có quyền kho nào. Sửa `DocumentManagementAccess.java:123-128` (`loadScope`), `DocBranchUserScope.java:199-285`, script 3 ô `ISSUER_LEVEL` (doc 385, 571, 339) + ROLLBACK. Làm sau #15 (cùng tệp) | ⬜ Chưa làm (để sau) |
| 17 | **D60** (Q20.3, từ (C) lên) | Thủ kho Thẻ lô kế thừa **dừng ở Điểm kho**, không tính người gán ở Chi cục | `ba-reply-261217-1300:22, 40` · `the-lo-hang:38` | Sửa `LotCardKeeperResolver` (inventory) + chỗ dựng `permissionNodes`; test; E2E lô 1483 (đang 52 tên) | ⬜ Chưa làm (để sau) |
| 18 | **D23** (Q19.1, từ (C) lên) | Tồn chỉ ở mặt hàng lá; lô 311 tồn ở hàng cha 1503 là dữ liệu thử sai | `ba-reply-261217-1300:21, 43` · `bb-kk:151` | Script sửa seed lô 311 sang mặt hàng lá + ROLLBACK; không mở Bug 23797 | ⬜ Chưa làm (để sau) |
| 19 | **QHNS-SO** (Q23.1, mở lại phần In sổ của D25) | In sổ lấy Mã QHNS của **phiếu NK/XK mới nhất có giá trị** trong khoảng in (theo cột *Ngày nhập, xuất*), không có thì trống | `the-kho:143` (vòng 94 R02, 95 T02) · `ba-reply-261217-1300:32` | `BinCardServiceImpl.java:650, 679` đang lấy QHNS Chi cục của người đăng nhập ⇒ sửa `bookHeader` lấy `BUDGET_REL_CODE` phiếu nguồn; test; E2E lại kịch bản T-427. Kiểm ô PXK "Mã đơn vị SDNS" có cùng nghĩa không | ⬜ Chưa làm (để sau) |
| 20 | **D34** (Q17.1, từ (C) lên) | 8 tên danh mục chuẩn đổi đồng bộ menu + tiêu đề màn + tên sheet Excel; sheet **giữ dấu**, tên > 31 ký tự rút gọn | `tong-quan:31, 33` · `ba-reply-261217-1300:30, 50` | Lập bảng tên > 31 ký tự + đề xuất rút gọn (gửi BA duyệt), sửa 3 nơi | ⬜ Chưa làm (để sau) |
| 21 | **CHAN-DI** (Q16.1 / V94-T02) | "Chân đơn vị đi": BBĐC, BBGN → khối *Đại diện bên giao*; BKCH ĐCNB → *Người giao* | `ba-reply-261217-1300:29` · `phan-quyen-dieu-chuyen-noi-bo:7` · `quy-uoc:161, 163` | `DocTransferOrigin.java:34-52` chỉ có BKCH/DELIVERER. Rà BPMN BBĐC/BBGN ĐCNB, có bước bên giao thì mở rộng `DOC_TYPES`/`SIGN_ROLES`/`ORIGIN_ROWS` + test | ⬜ Chưa làm (để sau) |
| 22 | **BBBGK-SOQD** (QLCL vòng 55 R02 / V93) | Số QĐ Biên bản bàn giao kho nhận thêm văn bản cấp Cục gốc của nhánh (Công văn Cục / QĐ nhập hàng hình thức khác), Đã duyệt, không tự điền | `tong-quan:345` · `quy-uoc:362` · `ba-reply-261217-1521:17-23, 40` | DEV đã có cấu hình QLCL 17/12 (ô ẩn `TREE_BRANCH_DOC_NO`, luật 13262) [Inference: khớp]. E2E 2 nhánh; đạt thì báo QLCL không cần `soVbGoc` | ⬜ Chưa E2E (để sau) |
| 23 | **CAT** (từ (C) lên; anh chốt 18/12: nhóm mình làm) | Di trú dữ liệu **một lần** sang mã chuẩn `01` LT · `02` VT · `04` Muối; code chỉ đọc mã chuẩn | `ba-reply-261217-1300:20, 39` | Rà mọi bảng còn lưu `CATEGORY_CODE` cũ (tối thiểu BBNDK_CL, BBNTBQ, BBNDK), script di trú + ROLLBACK, gỡ chỗ code đọc mã cũ; E2E Thẻ lô DEV ra lô LT/Muối | ⬜ Chưa làm (để sau) |
| 24 | **D15** (Q11-SA, từ (C) lên; anh chốt 18/12: nhóm mình làm) | Sửa gốc ở **bước đồng bộ**: ghi `GOODS_ID` nội bộ hoặc bảng ánh xạ `source_goods → GOODS`; không nối theo `GOODS_CATEGORY_ID` | `ba-reply-261217-1300:19, 44` · `plans/T-415-d15/ket-qua.md` | Tìm khoá ánh xạ tin cậy giữa `SYNC_CONTRACT_GOODS` và `GOODS`; sửa bước sync (jobrunr) + script bù dữ liệu cũ + ROLLBACK; kiểm đơn giá gia quyền BBĐC | ⬜ Chưa làm (để sau) |
| 14 | **D4-E2E** | BBĐC/BBGN hình thức khác: người lập trùng cấp cuối không tự Đã duyệt; BKPNK vẫn Đã duyệt (FE `ecaf4615`) | `bbdc:8` (chân không tài khoản bị bỏ qua) · RS-A #5 | Cần dữ liệu sạch: QĐ + hợp đồng chưa có BBĐC/BBGN, hoặc tester Từ chối/Hủy 38131/38133 | ⬜ Chờ dữ liệu |

## (B) Anh quyết / gửi

| Mã | Việc | Hướng xử lý |
|---|---|---|
| Gửi-QA | BA đã trả lời 10 câu (`Q&A/ba-reply-261217-1300-nhap-hang-10-cau-con-lai.md`, đã đưa vào (A) #15–#24). **Còn chưa trả lời:** `plans/verify-261217/T-394/kb211-cau-hoi.md` (19 mã Lệch KB-211) + câu D48: nhánh cũ Chi cục chưa có QĐ giao NV thì giữ trần theo dòng Đến của QĐ điều chuyển (`plans/T-445/ket-qua.md` mục Tồn đọng) | Anh gửi lại BA |
| Gửi-SA | Nguồn dữ liệu "chức năng thao tác" và chức năng *Đổi người ký* ở Quản trị hệ thống (cho #15) | Anh hỏi SA; code #15 viết sẵn cổng, có nguồn thì nối |
| T11-10 | Mở Jira riêng: nút "KNCL sau khi nhập kho" hiện 2 lần (`NHAP_LTM_CLKK_DK.bpmn:781-784`, `:1019-1023` cùng `treeLabel`) — ngoài phạm vi QLNH | Anh quyết |

## (C) Chờ BA / SA / tester

| Mã | Việc | Docs / căn cứ | Chờ gì | Khi có trả lời |
|---|---|---|---|---|
| D44 | Sửa/Xong ở Công văn xuất dự thảo (T-311 kết luận Lệch) | TH:170 | SA/BA | — |
| D43 | Tích hợp văn bản Cấp Thủ tướng | TH:169 · `ba-reply-261217-1300:33` (BA: chưa code, chờ đặc tả) | SA + phân hệ Quản lý kế hoạch | Có đặc tả mới code |
| App-I.2 | Phạm vi app mobile kịch bản mục I.2 (mã 184–280+) | TTD14 (C) | PM B12 | — |
| PM-2064 + T-248 | Nhánh Vật tư 1 PNK mở thẳng phiếu (FE `16fa1783`); node NHVK tô đậm (FE `183d40f5`) | TTD14 (C) | Tester verify DEV | — |
| PM-2521 | Cây CLKK chưa hiện "Báo cáo kết quả" khi QĐ xử lý chưa bấm ⊕ (FE `ac737189` [Inference]) | TTD14 (C) | Tester verify nhánh 22/QĐ-CC-KV3 | — |
| PM-2061 | Chốt AC theo tiêu đề hay mô tả | TTD14 (C) | Tester B2 | Theo tiêu đề thì kiểm nút "Tải file mẫu" khi NHVK Hoàn thành |
| PM-2039 | Mẫu NHVK kiểu 2 không cần sheet phụ — code đã khớp | `BA-84:25` | Tester TS3 đóng Jira | — |

## (E) Script DB chưa chạy DEV

**Không còn script nào của code đã merge chưa chạy DEV** (18/12 09:00). Script mới của các mục (A) #15–#24 sẽ ghi vào đây khi có.

> Rà 18/12 (nhật ký `tools/dev-sql-runner/logs/run-log.md` + SELECT DEV): E1, E1b, E4, E4b, E5 đã chạy DEV 15/12 (11:35 và 13:22); E6 không cần (D41 còn lệch 0 dòng); mẫu in `f52b174c5` (QDNH/TTNH/QDKKC) đã có trên DEV 17/12 09:18–09:21. Mọi script nhập hàng commit 15–17/12 khác đã có dòng COMMIT trong nhật ký.

## (D) Vận hành / môi trường

| Mã | Việc | Chờ gì |
|---|---|---|
| SIT | Đối chiếu cấu hình DEV ↔ SIT cho các script lô 3–4 (SIT 17/12: T-433 SELECT được, T-432 timeout) | Kết nối SIT ổn định |
| PM-2518-log | Tester báo lại PM-2518 thì xin log `config-engine` + `file-convert` DEV đúng khung giờ | Tester (giờ + traceId) |
| A12-tiếp | Gửi duyệt thật LNK đối chứng (38024 đã xoá — lập bản mới), thử chân Thủ trưởng, chạy A13 | Dữ liệu đối chứng mới |
| Dọn E2E | Dữ liệu tự tạo lô 4 còn trên DEV: 38255 (QĐ Đã duyệt), 38249 (BKCH Chờ duyệt) | Tester/LEAD Từ chối/Hủy |
