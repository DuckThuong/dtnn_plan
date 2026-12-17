# Task tồn đọng QLNH — cập nhật 17/12/2026 16:00 (sau lô 3 + lô 4)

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
| Script / vận hành | E2 (chạy DEV 14/12), E7 (chạy DEV, E2E 3/3), E6 (không dùng cho DEV), DEV-SSO (lô 4 đã chạy E2E trên web DEV) | Mục (E), (D) bản cũ |

> D5, D21, D48 mới E2E **qua API** (chưa bấm trên giao diện); phần còn thiếu gom ở dòng **VR-UI** mục (A).

## (A) Dev làm được — chưa xong

| # | Mã | Việc còn lại | Docs yêu cầu (minh chứng) | Hướng xử lý | Trạng thái 16:00 |
|---|---|---|---|---|---|
| 1 | **D9** (T-435, E2E T-447) | ĐCNB trong 1 Chi cục: node Chi cục của **nhánh mở mới** = *Đơn vị ban hành* QĐ ĐCNB Chi cục (kể cả lưới không có kho của Chi cục đó); nhánh đã mở giữ Chi cục cũ | `tong-quan:403` (node Chi cục; chỉ áp nhánh mở mới) · `qlvb:245` (QĐ ĐCNB Chi cục không có cột Chi cục ⇒ lấy Đơn vị ban hành) | BE xong (`2241af082`, `DocDecisionTreeService` bỏ rơi về điểm kho đầu tiên). Còn E2E giao diện local theo `plans/T-435/d9-e2e-de-bai.md`: 1 nhánh mới + 1 nhánh cũ đối chứng, LT và Muối | 🟡 Đang E2E (nhóm 1, 2 dev) |
| 2 | **D56 + D53** (T-442, T-446) | Chứng từ nhánh ĐCNB (LT·Muối và Vật tư) lấy *Số QĐ / Ngày ký QĐ* theo **gốc cây**, không lấy QĐ giao NV: PNK, LNK, BBĐC, BKPNK, BKCH, *Số QĐ cấp thực hiện* của BCKQ | `tong-quan:559, 566` (trong 1 Chi cục → QĐ ĐCNB Chi cục; giữa các Chi cục → QĐ cấp Cục) · `tong-quan:569, 575` (vòng 90 T01: gồm Vật tư) · `bkch:68-69` · `pnk:82-83` | BE xong (`46e7c52c6`: cây trả `rootDecisionNo` + `currentDecisionNo`, nhánh đang dùng giữ số tới Kết thúc). FE xong (`351ec832`). Script 6 ô Số QĐ (gồm 5579) đã chạy DEV 16:13. Còn: ③ T-446: 15 ô lấy lượng/kho/giá theo `:DECISION_NO` gốc cây; ④ D53 E2E lại 3 cây 36097, 18673, 35486 + 1 nhánh trong 1 Chi cục chưa có chứng từ (bản trước sửa KHÔNG ĐẠT: 4/63 BKCH đúng gốc — `plans/T-444/BAO-CAO.md`); ⑤ kiểm *Năm KH* theo gốc cây (`DocPlanYearResolver.java:98-112`, D63-2) | 🟡 Code xong, đang E2E (nhóm 3); T-446 đang soạn |
| 4 | **D59-b** (Cao — rủi ro sai tồn) | Bản thay thế QĐ xử lý chênh lệch *Đã duyệt* ⇒ **đảo bút toán bản cũ rồi ghi lại**, cả hai mang mốc duyệt của bản thay thế; không ghi lùi, không đụng tháng đã chốt. Hiện bản cũ chỉ sang EXPIRED, không đảo ⇒ **ghi giảm 2 lần** | `the-kiem-ke:99, 123, 143` · `quy-uoc:123` · `the-kho:39` | BE: `DocReplacementGuard.java:152-174` gọi đảo movement STOCKTAKE của bản cũ (`writer.cancel`) rồi ghi bản mới; tham số hoá `approvedAt` ở `StockStocktakeAdjustment.java:77`; xử lý cả nhánh `keepsApproved`; test chống ghi 2 lần + tháng đã chốt | ⬜ Chưa làm |
| 5 | **D59-a** | QĐ xử lý chênh lệch *Đã duyệt* **không được Hủy** (chỉ thay thế); Từ chối vẫn đảo | `quy-uoc:123` · `the-kho:39` | BE chặn ở `DocHeaderServiceImpl.java:2144-2168` + `DocHeaderGuards.java:119, 300`, message VI/EN; FE ẩn Hủy (`cancelLocked`); test | ⬜ Chưa làm |
| 6 | **D59-c** | Test khoá: Hủy riêng Phiếu nhập bù không chạm bút toán STOCKTAKE | `quy-uoc:123` (BA vòng 47) | Thêm test `StockStocktakeAdjustmentTest` (code hiện Khớp [Inference]) | ⬜ Chưa làm |
| 7 | **D63-1** [Unverified — sub-agent rà] | `NHAP_LTM_DCNB` còn khai QĐ giao NV là **văn bản phụ**; docs vòng 90 T02: QĐ giao NV ĐCNB là văn bản **mở nhánh** | `tong-quan:139` (ĐCNB mở nhánh bằng QĐ giao NV) · `tong-quan:455, 506` · `qlvb:31` | Dev đọc lại `AP_DOMAIN IMPORT_BRANCH_*_KIND` trên DEV; lệch thì script đổi kind + ROLLBACK (xem cả `NHAP_LTM_DCGCC`), sửa chú thích `import-tree-branch-nodes.ts:288-291`. **Làm sau D9/D56** (cùng vùng cây) | ⬜ Chưa làm |
| 8 | **D63-T03** [Unverified] | Vế "điểm kho bên giao = mọi điểm kho Chi cục ở dòng Đi" của QĐ ĐCNB Chi cục chưa tìm thấy trong code | `qlvb:245` | Rà `DocBranchScope.java:121-139`, `DocDecisionTreeService.java:1636-1656`; ghi Khớp/Lệch, lệch thì tách task | ⬜ Chưa rà |
| 9 | **D61-E2E** | Câu riêng *"Điểm kho đi chưa có người có vai trò ký X"* mới có unit test | `bbdc:8` · `quy-uoc:155` | Code xong (BE `88ed47b54`, FE `d9388a77`). E2E local: BBGN và BKCH nhánh ĐCNB, điểm kho đi không có người mang vai ⇒ Gửi duyệt báo câu riêng; chân bên nhận vẫn câu chung D6. Lưu ý: BPMN `NHAP_LTM_DCGCC` không có bước ký bên giao ở BBĐC nên ca này không phát sinh | ⬜ Chưa E2E |
| 10 | **VR-UI** (D5, D21, D48) | Đã đạt qua API, còn bấm trên giao diện | D5: `bkch:79` · D21: `BA-84:41` · D48: `tong-quan` §4.4.1, `lenh-nhap-kho:98, 111`, `pnk:105, 124-125` | D5: Gửi duyệt BKCH hình thức khác có ô Giám sát nhập tay; ca ĐCNB cần tài khoản người lập (`thukho_luong`). D21: nạp hàng BBKK QĐ 38235 (chỉ Muối) không còn Gạo. D48: lập LNK/PNK vượt trần thấy câu mới | ⬜ Chưa E2E UI |
| 11 | **QLVB-BC** | Breadcrumb + tiêu đề *Xem chi tiết / Chỉnh sửa* (FE `6fef9370`, không gắn mã task) và sửa chưa commit ở `document-management-detail.component.ts` (Quay lại khi đang sửa thì hỏi trước) | Không thấy dòng docs riêng trong `qlvb` [Unverified nguồn yêu cầu] | E2E màn chi tiết QLVB 2 chế độ + Quay lại có/không dữ liệu thay đổi; chạy spec rồi commit phần còn lại | ⬜ Chưa E2E |
| 12 | **D54-b** (Bug Thấp) | Văn bản Từ chối bị cập nhật sau lúc từ chối > 60 giây ⇒ Xem bỏ bản Word tải lên, dựng lại theo mẫu | `qlvb:285` (bản tải lên là bản chính thức) · `qlvb:45` (Từ chối không sửa lại được) | BE: văn bản gửi QLVB (`EXT_SYSTEM`) ở Từ chối luôn trả tệp đã gửi — `DocRejectedViewStamp.java:54`, `DocTemplateRenderServiceImpl.java:445, 477`; thêm test. Kèm: E2E Từ chối / Đã hủy khi có QLVB thật | ⬜ Chưa làm |
| 13 | **D62-a** (Verify Thấp) | Xác nhận 5 mẫu Jasper (`CLGNK`, `CLVTTBNK`, `CLMNK`, `CLGNK_V1`, `CLTNK`) và bản in PNK không còn chữ Nợ/Có | `BA-84:26, 94` | Mở `.jrxml` qua kho lưu trữ / màn Báo cáo DEV, in thử PNK; thấy Nợ/Có thì tách task sửa mẫu. Cần quyền MinIO | ⬜ Chưa làm |
| 14 | **D4-E2E** | BBĐC/BBGN hình thức khác: người lập trùng cấp cuối không tự Đã duyệt; BKPNK vẫn Đã duyệt (FE `ecaf4615`) | `bbdc:8` (chân không tài khoản bị bỏ qua) · RS-A #5 | Cần dữ liệu sạch: QĐ + hợp đồng chưa có BBĐC/BBGN, hoặc tester Từ chối/Hủy 38131/38133 | ⬜ Chờ dữ liệu |

## (B) Anh quyết / gửi

| Mã | Việc | Hướng xử lý |
|---|---|---|
| Gửi-QA | Gửi BA: `qa-cau-hoi-261216.md` (10 câu) + `plans/verify-261217/T-394/kb211-cau-hoi.md` (19 mã Lệch KB-211) + 1 câu mới D48: nhánh cũ Chi cục chưa có QĐ giao NV thì giữ trần theo dòng Đến của QĐ điều chuyển (dev chọn, LEAD đồng ý 17/12, docs chưa nêu — `plans/T-445/ket-qua.md` mục Tồn đọng) | Anh gửi; có trả lời thì mở task theo câu |
| T11-10 | Mở Jira riêng: nút "KNCL sau khi nhập kho" hiện 2 lần (`NHAP_LTM_CLKK_DK.bpmn:781-784`, `:1019-1023` cùng `treeLabel`) — ngoài phạm vi QLNH | Anh quyết |

## (C) Chờ BA / SA / tester

| Mã | Việc | Docs / căn cứ | Chờ gì | Khi có trả lời |
|---|---|---|---|---|
| D58 + D63-6 | Quyền thao tác node (⊕, Bắt đầu, Kết thúc): code tính theo `WAREHOUSE_PERMISSION.CAN_VIEW` (Phân quyền kho); docs nói quyền thao tác cấp ở Quản trị hệ thống. E2E theo luật hiện tại ĐẠT | `tong-quan:595, 601` · `quy-uoc:197` | BA Q88-SA | Sửa `DocBranchUserScope.canOperate`, `RoleScopeDao.java`; E2E lại |
| D60-Q20.3 | Thủ kho Thẻ lô ĐCNB/DCGCC kế thừa Phân quyền kho tới cấp nào (code giữ tới Chi cục) | `the-lo-hang:33, 38` | BA Q20.3 | Sửa mức kế thừa `LotCardKeeperResolver` |
| D15 | BBĐC đơn giá gia quyền rỗng do `SYNC_CONTRACT_GOODS.GOODS_ID` không ánh xạ `GOODS` | `plans/T-415-d15/ket-qua.md` | BA Q11-SA | Sửa SQL 34460/34463 hoặc bước sync |
| D23 | BBKK: lô tồn ở hàng cha (GOODS 1503) ⇒ Tên hàng rỗng | `plans/verify-261217/T-418/BAO-CAO.md` | BA Q19.1 | Dữ liệu thử sai thì đóng; không thì Bug nguồn 23797 |
| CAT | DEV lệch mã loại hàng `LT/MUOI/VT` ↔ `01/04/02` ⇒ Thẻ lô DEV 0 lô LT/Muối | `plans/T-391/ket-qua.md` | BA CAT-SA | Chốt mã chuẩn + người đồng bộ dữ liệu |
| D34 | Đổi tên Danh mục đồng bộ (menu, tiêu đề, sheet); nhãn `GOODS_ID` doc 339 | RS-A #19 | BA Q17.1 | Sửa 3 nơi |
| D44 | Sửa/Xong ở Công văn xuất dự thảo (T-311 kết luận Lệch) | TH:170 | SA/BA | — |
| D43 | Tích hợp văn bản Cấp Thủ tướng | TH:169 | SA Q28 | Có đặc tả mới code |
| App-I.2 | Phạm vi app mobile kịch bản mục I.2 (mã 184–280+) | TTD14 (C) | PM B12 | — |
| PM-2064 + T-248 | Nhánh Vật tư 1 PNK mở thẳng phiếu (FE `16fa1783`); node NHVK tô đậm (FE `183d40f5`) | TTD14 (C) | Tester verify DEV | — |
| PM-2521 | Cây CLKK chưa hiện "Báo cáo kết quả" khi QĐ xử lý chưa bấm ⊕ (FE `ac737189` [Inference]) | TTD14 (C) | Tester verify nhánh 22/QĐ-CC-KV3 | — |
| PM-2061 | Chốt AC theo tiêu đề hay mô tả | TTD14 (C) | Tester B2 | Theo tiêu đề thì kiểm nút "Tải file mẫu" khi NHVK Hoàn thành |
| PM-2039 | Mẫu NHVK kiểu 2 không cần sheet phụ — code đã khớp | `BA-84:25` | Tester TS3 đóng Jira | — |

## (E) Script DB chưa chạy DEV

| # | Task | Script (`CE/db` = `code/backend/config-engine-service/src/main/resources/db`) | Điều kiện chạy |
|---|---|---|---|
| E8 | D56 ô 15 (T-446) | Script 15 ô lấy lượng/kho/giá theo `:DECISION_NO` gốc cây — đang soạn | Chạy sau khi T-442 E2E xong; LEAD chạy, refresh-cache. *(Script 6 ô Số QĐ của T-442 `a4cd6b9f2` đã chạy DEV 17/12 16:13, mã 3ff23fccd234, ROLLBACK 898fc34242ee)* |
| E1, E1b, E3, E4, E4b, E5 | D22, V83-R02, V83-R03 (lô 1) | Giữ như bản cũ (`plans/backup-plan-261217/…truoc-loc-1617.md` mục E) | Chờ DEV cài bản BE có commit lô 1. [Unverified] trạng thái DEV sau 15/12 13:50 chưa kiểm lại |

## (D) Vận hành / môi trường

| Mã | Việc | Chờ gì |
|---|---|---|
| SIT | Đối chiếu cấu hình DEV ↔ SIT cho các script lô 3–4 (SIT 17/12: T-433 SELECT được, T-432 timeout) | Kết nối SIT ổn định |
| PM-2518-log | Tester báo lại PM-2518 thì xin log `config-engine` + `file-convert` DEV đúng khung giờ | Tester (giờ + traceId) |
| A12-tiếp | Gửi duyệt thật LNK đối chứng (38024 đã xoá — lập bản mới), thử chân Thủ trưởng, chạy A13 | Dữ liệu đối chứng mới |
| Dọn E2E | Dữ liệu tự tạo lô 4 còn trên DEV: 38255 (QĐ Đã duyệt), 38249 (BKCH Chờ duyệt) | Tester/LEAD Từ chối/Hủy |
