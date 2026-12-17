# Tổng hợp 3 phần rà docs QLNH — 14/12/2026

- **Nguồn:** `phan-1-quy-uoc-van-ban.md` (P1, gồm P1a/P1b), `phan-2-chung-tu-nhap.md` (P2), `phan-3-kiem-ke-luu-kho.md` (P3). Tồn đợt trước lấy từ `plan and other/qlnh-11-12-2026/` (`ra-soat-docs-261211.md`, `tong-hop-261211.md`, `cau-hoi-BA-vong-76-78-261211.md`).
- **Phạm vi:** bản gộp này không kiểm lại code hay DB. Mọi `file:dòng` lấy nguyên từ báo cáo nguồn. Chỗ nguồn ghi [Unverified] hoặc [Inference] thì giữ nguyên nhãn.
- **Viết tắt tệp docs:** quy-uoc = `quy-uoc-ql-nk.md` · phan-quyen = `phan-quyen-dieu-chuyen-noi-bo.md` · tong-quan = `0-thiet-ke-tong-quan.md` · qlvb = `quan-ly-van-ban.md` · pnk, nhvk, bkpnk, lnk, bkch, bcqk (`bao-cao-ket-qua.md`), bbdc, bbgn, klcvht, qdnh (`qd-nhap-hang.md`) · bb-kk = `chi-cuc-bb-kk.md` · the-kho / the-kiem-ke / the-lo-hang.
- **Quy tắc chọn tình trạng khi nguồn gắn nhiều nhãn:**
  - Có nhãn R thì ghi *Nguy cơ regression*.
  - Nhãn chính là B, hoặc hướng xử lý ghi rõ "chờ BA", thì ghi *Chờ BA*.
  - Còn lại: M ghi *Chưa triển khai*; C hoặc K ghi *Đã khớp code*.
  - Nhãn phụ ghi trong ngoặc.

## A) Thay đổi nghiệp vụ từ tài liệu QLNH

| # | Tài liệu | Thay đổi mới | Ảnh hưởng FE/BE | Tình trạng triển khai |
|---|---|---|---|---|
| **Chốt tháng · Đổi người ký · QTK** |||||
| A1 | quy-uoc:38,200,216; tong-quan:351 | Chốt tháng chặn thêm thao tác **Từ chối** và **Đổi người ký** (77 R05) | BE: `reject` `DocHeaderServiceImpl.java:1927-1950`, `DocSignerAdminService.java:243-253` và `DocApprovedSignerAdmin.java:137-152` chưa gọi guard. FE: ẩn hoặc khóa nút | Chưa triển khai |
| A2 | quy-uoc:38 | Chứng từ liên đơn vị: tháng chốt **chỉ** tính theo Chi cục lập (đơn vị đến) | BE `DocPeriodLockGuard.java:138-159` đang chặn khi **bất kỳ** Chi cục nào đã chốt | Nguy cơ regression |
| A3 | quy-uoc:38,134 | Thêm, sửa, Gửi duyệt, Phê duyệt, Hủy bị chặn khi tháng đã chốt | `DocPeriodLockGuard.java:65-105`; guard được gọi ở `DocHeaderServiceImpl.java:1352,1810,1876,2042` | Đã khớp code |
| A4 | quy-uoc:95,119,134,216 | Nhánh đã Kết thúc thì ẩn Đổi người ký ở bản Đã duyệt (trừ BCKQ) | BE `DocApprovedSignerAdmin` chưa có điều kiện này. FE `hideChangeSignerRow` (`document-list.component.ts:2182`) đang là cờ theo loại | Chưa triển khai |
| A5 | quy-uoc:95; tong-quan:352 | Chuông "Được giao quyền Hủy", không sinh khi nhánh đã Kết thúc | BE chưa có chuông. Hiện chỉ ghi `CANCEL_DELEGATE` (`CancelDelegation.java:40,71`) và hiện ở *Việc của tôi* (`MyWorkJdbcRepository.java:72-107`) | Chưa triển khai |
| A6 | quy-uoc:97; phan-quyen:53-58 | QTK đơn vị đến **không** được Đổi chân đơn vị đi (79 R05) | BE `DocSignerAdminService.java:247-250` đang cho đổi mọi cấp, kể cả chân đi (chốt SaCTM Q-18.4 09/12) | Nguy cơ regression |
| A7 | quy-uoc:93,254; phan-quyen:39-58,76,134-140; tong-quan:347,369,583 | QTK đơn vị đi thấy thêm bản ghi ở Tra cứu, chỉ được Đổi người ký chân đi (77 R03) | BE `DocListVisibilityService` chưa có luật này; FE thêm hành động ở Tra cứu | Chưa triển khai |
| A8 | quy-uoc:93; phan-quyen:53-58,134 | Liên đơn vị: lúc lập, chân đi không có người ký thì cảnh báo và không cho Gửi duyệt | P1: `submit` (`DocHeaderServiceImpl.java:1333`) chưa có. Xem ghi chú ① | Chưa triển khai |
| A9 | quy-uoc:97; phan-quyen:49,120 | Phê duyệt và Từ chối xét theo người ký, không theo vai (77 R04) | `DocSignPermission.java:52-75` | Đã khớp code |
| A10 | quy-uoc:93 | QTK luôn Đổi người ký được khi Chờ duyệt. Ngoại lệ ở bản Đã duyệt: người được Hủy bị khóa hoặc rời đơn vị | `DocSignerAdminService.java:60-63,218-221`; `DocApprovedSignerAdmin.java:79-85,129-152` | Đã khớp code |
| **Chuỗi duyệt** |||||
| A11 | quy-uoc:155,163; bbdc:8,69,188; bbgn:5,60,183,199 | BBĐC/BBGN hình thức khác: người lập không ký lúc Gửi duyệt; bên nhận là cấp Chờ duyệt duy nhất và phải Phê duyệt; bỏ ca "Đã duyệt ngay rồi người lập được Hủy" (77 R01) | BE: `NHAP_LTM_KHAC.bpmn:957-960` (BBGN_k1 = CREATOR) và `:1086-1089` (BBDC_k1 = CREATOR); `ApprovalEngine.java:659-660`. Phải sửa test cũ `ApprovalEngineSkipNoAccountTest` và `DocApprovalEngineAdapterSkipNoAccountTest`. FE: kiểm lại popup Gửi duyệt | Nguy cơ regression |
| A12 | quy-uoc:155,159,162; lnk:133; bkpnk:74 | Ca hết chân nội bộ (LNK cả 2 cấp; BKPNK cấp Trưởng điểm kho): chặn Gửi duyệt, không chuyển Đã duyệt ngay (79 R04) | P2: đã chặn ở `DocSignerPlanService.java:443-447`, vì vai LNK không thuộc `NO_ACCOUNT_SIGN_ROLES` (`ApproverResolver.java:101`). Chưa chạy thử trên DEV | Đã khớp code (P1 ghi R; xem ①) |
| A13 | quy-uoc:155; bbdc:8; bbgn:5 | ĐCNB không bao giờ bỏ qua chân: điểm kho đi chưa có người có vai ký X thì chặn Gửi duyệt (77 R02) | P2: `DocApprovalEngineAdapter.java:340-341` không bỏ qua ĐCNB/DCGCC. P1: chưa thấy câu báo, nên ghi M | Đã khớp code (hành vi, theo P2; xem ①) |
| A14 | lnk:133; bkpnk:74; bbdc:8 | Câu báo ca hết chân: "chưa có người có vai trò ký cấp X" / "Điểm kho đi chưa có người có vai trò ký X" | BE `messages_vi.properties:464` đang là "Bước ký "{0}" chưa có người giữ vai…". FE `vi.json:7308` [Unverified] | Chờ BA |
| A15 | quy-uoc:155; bkch:46,79,164 | BKCH hình thức khác: ô Người giám sát nhập tay cũng bị bỏ qua, chuỗi chỉ còn Thủ kho (77 R06) | BE: `BKCH_k1` có vai SUPERVISOR (`NHAP_LTM_KHAC.bpmn:556-559`), không thuộc NO_ACCOUNT, nên hiện bị **chặn Gửi duyệt**. FE `signer-plan-dialog.helpers.ts:8`, `signer-plan-view.util.ts:88` | Nguy cơ regression (P1 ghi M; xem ⑥) |
| A16 | quy-uoc:164; klcvht:56,61 | BBXNKLCVHT: người lập đồng thời là Bên A được tự Gửi duyệt rồi tự Phê duyệt (77 R07) | DEV doc 306 chỉ bật `SIGN_SUBMIT_MODES=EXTERNAL`; luật `creatorCannotDecide` có 0 dòng | Chờ BA (P1 ghi M) |
| A17 | quy-uoc:169-170,185; the-kiem-ke:162 | Thẻ kiểm kê: khối ký "Trưởng ban kiểm kê" đổi thành "Tổ trưởng" (78 R13) | BE `StockCardApprovalAdapter.java:37,50,54`, `stock-card-approval-v1.bpmn20.xml:4,34`; FE `stock-card.const.ts:89`, `stock-card-signer-plan-dialog.component.ts:22`; mẫu docx. DEV không có `SYNC_POSITION` phù hợp (G5); có 23 dòng `DOC_SIGNATURE` cũ | Nguy cơ regression (xem ⑤) |
| **Ngày ký** |||||
| A18 | quy-uoc:86 | BKCH: Ngày phê duyệt khi ký ngoài phải ≥ Ngày lập và ≤ hôm nay (78 R05) | DEV doc 400 `SIGN_DATE` có COMPARE GTE và MAX TODAY (G2) | Đã khớp code |
| A19 | bkch:75,161 | BKCH: ô Ngày ký bảng kê bị khóa, không bắt buộc, tự điền khi cấp cuối duyệt (78 R05) | DB doc 400 `SIGN_DATE`: WIDGET=DATE, `READONLY_WHEN` NULL. BE `DocSignDateSync.java:40-56` [Unverified] | Chưa triển khai (xem ②) |
| A20 | quy-uoc:86 | LNK: "giữ như hiện tại, **không thêm** cận trên hôm nay" (78 R06) | DEV doc 386 `SIGN_DATE` đang **có** MAX TODAY; `DocHeaderServiceImpl.java:1665-1667` chặn ngày tương lai | Nguy cơ regression (Q2) |
| **Cây ĐCNB · văn bản · Số QĐ** |||||
| A21 | tong-quan:120,136,139,257,325,390,399,403,466,486 | ĐCNB LT·Muối: văn bản mở nhánh là QĐ giao NV cho điểm kho. QĐ ĐCNB Chi cục là văn bản phụ, hoặc là gốc cây khi trong 1 Chi cục (Nhánh 1b) (76 R02, 79 R01) | DB: `AP_DOMAIN` `NHAP_LTM_DCNB` (OPENING/SUPPLEMENT) còn kiểu cũ (G1). BE `DocBranchKinds.java:43-44,240-242`. FE `process-tree.util.ts:163-181`, `import-tree-branch-nodes.ts:32-36,285-309`. Ảnh hưởng nhánh đang chạy | Nguy cơ regression |
| A22 | tong-quan:546-563; lnk:27; pnk:82-83; bkpnk:20; bkch:68; bbdc:92; bbgn:80; klcvht:81; bcqk:24 | Số QĐ / Ngày ký QĐ / Năm KH / Số QĐ cấp thực hiện của ĐCNB LT·Muối lấy theo gốc cây: trong 1 Chi cục lấy QĐ ĐCNB Chi cục, giữa các Chi cục lấy QĐ cấp Cục; không dùng QĐ giao NV (79 R13) | DB: `SOURCE_REF` của `DECISION_NO`/`DECISION_SIGN_DATE` ở doc 386/400/281/403/306/310 và PNK/BKPN chưa có loại "QĐ cấp Cục". FE `import-tree-branch-nodes.ts:286-310`, `import-tree-targets.ts:46-55` | Chờ BA |
| A23 | tong-quan:112,458,546,557; pnk:35; bkch:25 | Nhánh kiểm kê: tách thuật ngữ "văn bản mở phần nhập hàng" (= QĐ xử lý chênh lệch); ⊕ đặt tại node QĐ xử lý; Số QĐ và Số HĐ theo QĐ xử lý (76 R03) | DEV đã có `IMPORT_GOODS_OPENING_KIND`; `DocBranchKinds.java:60-65,244-247`; `DocExecutionStatusService.java:1038-1041`; FE `import-tree-branch-extras.ts:62-72,117-140`. `SOURCE_REF` của PNK chưa đọc hết (P2, câu A2) | Đã khớp code |
| A24 | qdnh:22,201,215 | Nhánh kiểm kê: Lý do không nhập đủ gắn với dòng QĐ xử lý, không gắn QĐ kiểm kê (76 R03) | BE chưa thấy chỗ gắn [Unverified]. FE mới chỉ có comment ở `dynamic-document-workspace.component.ts:8786` | Chưa triển khai |
| A25 | tong-quan:137,228,413,559; bc-kk-de-xuat:13; bcqk:24; qdnh:201 | Ca chỉ hàng thừa: Kết thúc xong vẫn có BCKQ; Số QĐ và Năm KH lấy theo QĐ kiểm kê (76 R01) | `DocExecutionStatusService.java:709-726`; `DocPlanYearResolver.java:63-64,103-112`; FE `import-tree-branch-nodes.ts:157-169`. Còn comment "chờ BA C1" ở `import-tree-branch-extras.ts:91` | Đã khớp code |
| A26 | tong-quan:399-403; qlvb:31 | Badge của QĐ xử lý chênh lệch: *Đang thực hiện* khi bấm ⊕ tại chính node đó; *Hoàn thành* khi Kết thúc (76 R04) | BE `DocExecutionStatusService.java:998-1030` có ghi `EXEC_STARTED_BRANCHES`, nhưng chưa xác nhận badge đọc cờ này | Chưa triển khai [Unverified] (P1b ghi C phần BE; xem ⑨) |
| A27 | tong-quan:418-419; pnk:186; nhvk:3,12,122; qdnh:205 | Serial chỉ chặn (Gửi duyệt PNK, G-06, Kết thúc) với mặt hàng có tích *Quản lý theo số serial*; mặt hàng không tích hiện "Không áp dụng" (78 R02) | BE `DocImportSerialRules.java:208-245`, `DocExecutionStatusService.java:550-577`, `DocSerialProgress.java:50-52`; dùng lại `StockPostingRepository.java:1031`. FE `document-list.component.ts:199-206,2432-2448`, `process-tree.const.ts:48-52`, `import-tree-doc-nodes.ts:141-142,302-304` | Nguy cơ regression |
| A28 | tong-quan:477,484; bb-kk:71; the-kiem-ke:102-103 | Hàng thừa kiểm kê nằm ngoài phạm vi, không ghi tăng tồn (78 R15) | `StockStocktakeAdjustment.java:79-87` | Đã khớp code |
| A29 | nhvk:14 (yêu cầu có từ trước baseline) | NHVK: nhánh chỉ có 1 PNK thì mở thẳng phiếu đó | FE chưa có (PM-2064) | Chưa triển khai |
| **PNK** |||||
| A30 | pnk:87,102,210-213 | Mẫu in PNK theo C20a-HD: Đơn vị / Mã QHNS / Bộ phận; "Mẫu số C20a-HD"; Địa chỉ người giao; GUQ/CCCD chỉ in khi có; Lệnh nhập kho; tên cột mới và hàng A–4; câu "04 bản" | BE: `pnk-261211.docx` lệch nhiều vùng; DB `TEMPLATE_PATH` | Chưa triển khai |
| A31 | pnk:211 | Tích lượng in theo đơn vị tấn | docx đang in kg (commit `76a5d76e0`, PM-2023) | Chờ BA |
| A32 | pnk:214 | Khối ký: 1 hàng 5 ô, bỏ dòng chú thích | docx đang 2 hàng; ảnh hưởng vị trí ô chữ ký số | Nguy cơ regression |
| A33 | pnk:92 | Bỏ ô Nợ/Có: không nhập, không in | DB PNK `DEBIT_ACCOUNT`/`CREDIT_ACCOUNT` STATUS=1, kèm luật REGEX. FE render theo cấu hình | Nguy cơ regression (xem ④) |
| **BKCH · BBĐC · BBGN** |||||
| A34 | bkch:76 | BKCH: ô Điểm kho lọc theo hợp đồng chọn ở ô 4 (78 R08) | DB doc 400 `WAREHOUSE_ID` chưa nối `SYNC_CONTRACT` (làm theo mẫu PNK doc 401) | Chưa triển khai |
| A35 | bbdc:155-156 | BBĐC: đơn giá trung bình gia quyền áp cho **mọi** hình thức, làm tròn đến đồng; Thành tiền = tổng thành tiền các phiếu (78 R04) | DB doc 281 `UNIT_PRICE` chỉ tính cho ĐCNB/DCGCC, không ROUND; `AMOUNT` | Nguy cơ regression (B-Q1 → Q11) |
| A36 | bbgn:97-98,216 | BBGN lưới nhiều ĐVT: mỗi ĐVT một dòng tổng, cả form lẫn bản in (78 R01) | DB doc 403 `UOM` trả NULL khi nhiều ĐVT; `TOTAL_QTY` chỉ 1 số. FE `gridTotalsByUnit` [Unverified]. Mẫu in | Nguy cơ regression |
| A37 | bbgn:140,146-147 | BBGN: họ tên đại diện bên giao (NCC) tự điền theo hợp đồng, cho sửa (78 R03) | DB doc 403 `DELIVERER_NAME` có `DEFAULT_EXPR` NULL | Chưa triển khai |
| A38 | bbgn:38; qdnh:46; qlvb:67 | Công văn nhập hàng cấp Cục không có trường Thời gian hoàn thành nhập kho, nên Thời hạn NH ở BBGN để trống (76 R09) | DB doc 385 `DEADLINE_DATE` VISIBLE_WHEN; doc 403 nguồn S7; G8 | Đã khớp code |
| **Kiểm kê** |||||
| A39 | quy-uoc:239,250; bb-kk:58,151 | BBKK: cho chọn vị trí từ cấp Nhà kho trở xuống, Lô không bắt buộc (76 R06) | DB field 12475 `SELECTABLE` chỉ cho `WH_LEVEL='LOT'`; `DocStocktakeUniqueGuard.java:40-41` | Nguy cơ regression (P1 ghi M; xem ⑦) |
| A40 | bb-kk:58,69; qlvb:238; qdnh:164 | BBKK chỉ nạp hàng có trong bảng QĐ kiểm kê, theo cặp (điểm kho × tên hàng) (76 R07, 79 R02) | P3: lưới 1196 `SOURCE_REF` không nối `PERIODIC_STOCKTAKE`. P1: `STOCKTAKE_ITEM_KEY` 23797 không lọc theo QĐ (S9). BE `DocStocktakeRules.java:178-195` | Chưa triển khai (xem ⑧) |
| A41 | bb-kk:69,151 | Dòng hàng thừa: lô đang có hàng thì chỉ thêm đúng mặt hàng đó; lô trống chọn từ Danh mục chi tiết hàng (76 R08, 79 R03) | DB 23797: nhánh "dòng thêm" trả mọi GOODS lá. BE `DocHeaderGuards.java:337` | Chưa triển khai |
| A42 | bb-kk:78 | Bảng rỗng không cho Lưu, báo "Chưa có hàng để kiểm kê" | Đã chặn (`DocFieldValidationService.java:263-275`), nhưng câu báo chưa có trên DEV. Script `update-nhap-hang-261126b-bbkk-cau-bao-bang-rong.sql` chưa chạy | Chưa triển khai |
| A43 | qlvb:184,246; qdnh:49 | Loại kiểm kê lệch với việc có/không có căn cứ QĐ Cục: chỉ cảnh báo, không chặn lưu (76 R05) | DB doc 385 `STOCKTAKE_KIND` chỉ có REQUIRED ERROR, chưa có luật WARN | Chưa triển khai |
| **Thẻ kho · Thẻ kiểm kê · Thẻ lô** |||||
| A44 | quy-uoc:74,132; the-kho:95,114,135,160; the-kiem-ke:69,152 | Mã QHNS nhập tay, không bắt buộc, in theo giá trị đã nhập (Thẻ kho và Thẻ KK) (78 R10, 79 R09/R12) | DB `STOCK_CARD` chưa có cột. BE `BinCardServiceImpl.java:250-257`, `StockCardServiceImpl.java:186-189` (hiện tự suy từ Chi cục, `WarehouseTreeHelper.java:274-283`). FE thêm ô nhập | Nguy cơ regression |
| A45 | quy-uoc:140-142; the-kho:115; the-kiem-ke:191 | Thời điểm sinh số: Thẻ kho (TK) khi Tổng hợp thẻ; Thẻ KK (TKK) khi Lưu. Trình ký ngoài Thẻ KK dùng số TKK | `BinCardSummarizer.java:74,303,310`; `StockCardServiceImpl.java:86,151,391-395` | Đã khớp code |
| A46 | quy-uoc:140; the-kho:115; the-kiem-ke:191 | Định dạng số TK/TKK theo "Danh sách chứng từ" | DEV `CT-THE-KK` có `NUMBERING_RULE` NULL; `CT-THE-NK` = `{MaChungTu}/{So}/{ChiCuc}`; số thật ghép tiền tố cứng ở `BinCardSummarizer.java:73-81` | Chờ BA (xem ③) |
| A47 | the-kho:115,173 | Thẻ kho: hiện ô Số thẻ (chỉ đọc); popup trình ký ngoài dùng số thẻ làm Số văn bản, không dùng số phiếu (78 R11) | FE `bin-card-detail.component.ts:548`, `bin-card.facade.ts:242,296,373,397`; BE `BinCardServiceImpl.java:343-348`. DEV có 16 thẻ `EXT_APPROVAL_NO=VOUCHER_NO` | Nguy cơ regression |
| A48 | the-kho:135; the-kiem-ke:152 | Ô Đơn vị trên bản in = Chi cục của Điểm kho của thẻ (79 R08) | `BinCardDtoFiller.java:117`; `StockCardServiceImpl.java:914` | Đã khớp code |
| A49 | the-kho:136 | Số tờ do hệ thống tự đánh khi in (78 R10) | BE `BinCardPrintData.java:109-110` và 2 dialog FE đang ghi cứng "01" | Chờ BA |
| A50 | the-kho:137 | Quy cách phẩm chất = câu cố định theo hợp đồng | `BinCardPrintData.java:114-115` | Đã khớp code |
| A51 | the-kho:141-143 | Dòng Kiểm kê cuối kỳ = số tồn thực tế của Thẻ KK Đã duyệt, khớp theo đơn giá (78 R14) | `StockLedgerRepository.java:245-259` | Đã khớp code |
| A52 | the-kiem-ke:84 | Thẻ KK: thêm Ghi chú nhập tay từng dòng, có in, giữ lại khi nạp lại (78 R09) | FE chưa có ô; BE `StockLedgerDto` chưa có field; bản in ghi rỗng (`StockCardDocumentService.java:255`). DB đã có `STOCK_LEDGER.DESCRIPTION` | Chờ BA |
| A53 | the-lo-hang:32 | Thẻ lô nhánh CLKK: Số văn bản mở nhánh = số QĐ xử lý chênh lệch (78 R12) | BE `LotCardRepository.java:37-53`. DB `DECISION_NO` của `BBNDK_CL`/`BBKTNK_CL` không có `:METHOD`. Có 19 BB cũ | Nguy cơ regression |
| A54 | the-lo-hang:33,38 | Thẻ lô ĐCNB LT·Muối và CLKK: Thủ kho = mọi user chức vụ Thủ kho có `CAN_VIEW`, nối bằng "," (78 R12, 79 R11) | BE `LotCardKeeperResolver.java:58-85,102-107` (đang cố ý không nối, theo RCA-053) | Nguy cơ regression |
| A55 | the-lo-hang:48 | Thẻ lô: chú thích "Loại {mặt hàng}: {mô tả}" lấy từ Mô tả chi tiết; mô tả trống thì chỉ in "Loại {mặt hàng}" (vòng 80) | BE `LotCardAssembler.java:236` đang lấy tên hàng khi trống; FE `lot-card-print-dialog.component.html:33` ghi cứng dấu `:` | Chưa triển khai |
| **Danh mục · QLVB · QĐ xuất** |||||
| A56 | tong-quan:28; qlvb:111,127; bb-kk:69 | Đổi tên thành "Danh mục hàng" và "Danh mục chi tiết hàng" | DB `MENU_ITEM` vẫn tên cũ (G6); doc 339 `GOODS_ID` vẫn nhãn cũ; `vi.json:1231,3749,3761`; `GoodsServiceImpl.java:681` | Chưa triển khai |
| A57 | qlvb:22 | Lọc nâng cao thêm Loại văn bản và Trạng thái thực hiện (76 R12) | FE `document-management-list.component.html:26-120`, `document-management.dto.ts:44-57`; BE `DocumentManagementFilterRequest.java` | Chưa triển khai |
| A58 | qlvb:38-44 | Cột Thao tác theo quy ước chung: Xem · Sửa · Xóa và nút ⋮ (77 R09) | FE `list.component.html:190-194`, `list.component.ts:125-132` | Đã khớp code |
| A59 | qlvb:41-44 | Dòng ke-hoach: 2 icon trực tiếp Xem và Tải file, không dùng ⋮ (79 R06). Ghim cột bên phải [Unverified] | FE `list.component.ts:295` trả noMenu, chưa có icon Tải file | Chưa triển khai |
| A60 | qlvb:59,189 | Công văn và Tờ trình xuất cấp Chi cục không bắt buộc Số văn bản căn cứ (76 R11) | DB doc 339 `PARENT_DECISION_NO` (S6) | Đã khớp code |
| A61 | qlvb:59 | QĐ cấp Chi cục mọi hình thức xuất phải bắt buộc căn cứ QĐ Cục xuất | DB doc 339: luật REQUIRED mới chỉ áp ca ĐCNB (S6) | Chưa triển khai |
| A62 | qlvb:64,162 | Đơn vị tiếp nhận hàng DTQG: ô chọn có tìm kiếm và mục Khác; bắt buộc ở chiều Xuất | DB DEV đã có (field 32361, 35368; S8). FE chưa kiểm | Đã khớp code |
| A63 | qlvb:101,111-127,162,196-203 | QĐ xuất: thời hạn đặt theo từng dòng (Chi cục, từ ngày/đến ngày bắt buộc, 4 câu báo); văn bản lưu min/max; bản in đủ cột | BE `DocAggregateDefaults.java`, `DocRequiredGridValidator`; DB doc 339 (S3) | Đã khớp code |
| A64 | qlvb:68,154-155 | Văn bản Cấp Thủ tướng được tích hợp từ phân hệ Quản lý kế hoạch, dùng làm căn cứ (76 R10) | Chưa có code. Docs tự ghi [Unverified] và giao SA | Chờ BA (SA) |
| A65 | qlvb:61,176 | Cờ Xem ở Phân quyền kho quyết định phạm vi đơn vị; quyền lập/sửa theo phân quyền chức năng (77 R08) | BE `DocumentManagementAccess.java:75-166` | Đã khớp code |
| A66 | qlvb:275 | Sửa/Xong áp cho cả QĐ và Công văn chiều Xuất; Gửi duyệt thì gửi sang QLVB | `QlvbSignService.java`; chưa xác minh với Công văn xuất | Nguy cơ regression [Unverified] |

**Hunk chỉ đổi chữ (không tính vào bảng A):**
- Phần 1:
  - quy-uoc: 0 · phan-quyen: 0 (riêng H3 ghi C/K: mã prototype `canAct`) · tong-quan: 0 · qlvb: 0.
  - Q&A vòng 51: 1 · vòng 76: 1 (hunk 2) · vòng 77/78/79: 0.
- Phần 2:
  - bkch: 1 (:161) · lnk, bcqk, bbdc, bbgn, klcvht, qdnh: 0.
  - pnk, nhvk, bkpnk: 0. Lưu ý: P2 không ghi tổng số hunk của 3 tệp này.
- Phần 3: bb-kk: 1 (H5) · the-kiem-ke: 2 (T1, T3a) · bc-kk, the-kho, the-lo-hang: 0.
- **Tổng: 6 hunk.**

**Ghi chú mâu thuẫn giữa các phần** (chi tiết ở phần trả về cho LEAD):
- ① Ca hết chân nội bộ:
  - P1 (A-H6, mục D) ghi R04 là R vì `ApprovalEngine.java:659-660` (hết chân thì Đã duyệt), và ghi R02 là M vì chưa thấy câu báo.
  - P2 (II.0, #18) ghi C: chân nội bộ bị chặn ở `DocSignerPlanService.java:443-447`, chỉ lệch câu báo. LEAD đã tự kiểm `:445` và `ApproverResolver.java:101`.
  - Chưa ai chạy thử trên DEV.
- ② BKCH ngày: P1 ghi C cho luật ngày phê duyệt; P2 ghi M cho việc khóa ô. Hai bên nói về hai khía cạnh khác nhau, không đối nghịch.
- ③ Số TKK: P1 coi là việc DB (khai `NUMBERING_RULE`, đã bỏ câu Q4). P3 hỏi BA7 trước khi đổi.
- ④ Nợ/Có và mẫu in PNK: P1b cho rằng commit `a9ff586a8` "đi ngược R07" và BA còn nợ hình mẫu. P2 lấy chính `a9ff586a8` làm mẫu C20a-HD chuẩn.
- ⑤ Tổ trưởng: P1 nói mã `sync_position` do SA chốt, đổi BPMN/adapter. P3 hỏi BA10 và đề xuất chỉ đổi nhãn, giữ mã.
- ⑥ BKCH Giám sát: P1 đề xuất thêm SUPERVISOR vào danh sách bỏ qua. P2 khuyến cáo không thêm cả vai vào NO_ACCOUNT, chỉ bỏ qua khi ô nhập tay.
- ⑦ BBKK cấp Nhà kho: P1 ghi M, không cần BA. P3 ghi REG và hỏi BA1 (chồng phạm vi).
- ⑧ BBKK nạp hàng: P1 sửa ở `STOCKTAKE_ITEM_KEY`, P3 sửa ở lưới 1196. P2 có câu B-Q8; P3 J2 ghi không cần BA.
- ⑨ Badge QĐ xử lý: P1a ghi B/M, P1b ghi C (BE).

## B) Task đề xuất gộp

Ưu tiên:
- **Cao:** code hiện chạy ngược docs trên luồng đang dùng, hoặc chặn nghiệp vụ chính.
- **TB:** M thường, hoặc R chỉ chạm dữ liệu cũ / nhãn / bản in.
- **Thấp:** dọn dẹp, viết test, việc chờ SA.

Cột "Jira" chỉ ghi issue mà nguồn đã nêu. Liên kết lấy từ đợt 11/12 có ghi "(11/12)".

| Mã | Tiêu đề | Lớp | Nguồn | Ưu tiên | Câu BA | Jira bị ảnh hưởng |
|---|---|---|---|---|---|---|
| D1 | Chốt tháng chặn Từ chối và Đổi người ký; chứng từ liên đơn vị chỉ xét Chi cục lập | BE+FE | P1-J1 (+P1b-11) | Cao | — | PM-1990 (11/12, liên quan) |
| D2 | Ẩn Đổi người ký ở bản Đã duyệt khi nhánh Kết thúc (trừ BCKQ); tạo chuông "Được giao quyền Hủy" và không sinh khi nhánh Kết thúc | BE+FE | P1-J2 | TB | — | PM-1990 (11/12, liên quan) |
| D3 | QTK đơn vị đi Đổi chân đi, QTK đến không được; thêm bản ghi tra cứu cho QTK đơn vị đi; cảnh báo và chặn Gửi duyệt khi chân đi thiếu người ký | BE+FE | P1-J3 (+P1b-11) | Cao | Q16 | PM-1990 / T-188 (11/12) |
| D4 | BBĐC/BBGN hình thức khác: bên nhận là cấp Chờ duyệt duy nhất, người lập không ký lúc Gửi duyệt; sửa test cũ | BE (+FE) | P1-J4(a) + P2-T6 | Cao | — | PM-1990, PM-1947, PM-1988 |
| D5 | BKCH: bỏ qua chân Giám sát khi ô nhập tay | BE+FE | P1-J4(b) + P2-T7 | Cao | Q10 | — |
| D6 | Ca hết chân nội bộ (LNK, BKPNK, ĐCNB): chạy thử để xác nhận cổng chặn; thống nhất câu báo | BE+FE | P1-J4(c,d) + P2-T14 | TB | Q5 | — |
| D7 | BBXNKLCVHT: người lập là Bên A tự Gửi duyệt và tự Phê duyệt | BE (+DB) | P1-J4(e) | Thấp | Q13 | PM-1995 |
| D8 | Serial: chỉ chặn mặt hàng có cờ, thêm "Không áp dụng" (Gửi duyệt, G-06, Kết thúc, danh sách, cây) | BE+FE | P1-J10 + P2-T1 | Cao | — | PM-2065, PM-2066, PM-2059, PM-2039 |
| D9 | ĐCNB LT·Muối: QĐ giao NV là văn bản mở nhánh (sửa `AP_DOMAIN NHAP_LTM_DCNB` kèm ROLLBACK, cây FE, Nhánh 1b) | DB+BE+FE | P1-J8 (phần cây) + P1b-9 | Cao | Q3 | — |
| D10 | Số QĐ / Ngày ký / Năm KH / Số QĐ cấp thực hiện theo gốc cây cho 7 chứng từ + PNK/BKPNK + BCKQ; Lý do không nhập đủ gắn với QĐ xử lý | DB+FE | P1-J8 (phần SOURCE_REF) + P2-T5 | TB | Q3, Q4 | — |
| D11 | Mẫu in PNK C20a-HD (gồm khối ký 5 ô, test vị trí ký số; cập nhật `TEMPLATE_PATH`) | BE+DB | P2-T3 | TB | Q6, Q7 | PM-2023, PM-2024 (PM-1944 chưa đối chiếu) |
| D12 | Bỏ ô Nợ/Có ở PNK (STATUS=0 cho 2 trường và 2 luật) | DB | P2-T4 | TB | Q6, Q8 | — |
| D13 | BKCH: Ngày ký bảng kê khóa, tự điền khi cấp cuối duyệt | DB (+BE) | P2-T8 | TB | Q9 | — |
| D14 | BKCH: lọc Điểm kho theo hợp đồng | DB | P2-T9 | TB | — | — |
| D15 | BBĐC: đơn giá trung bình gia quyền cho mọi hình thức, làm tròn | DB | P2-T10 | TB | Q11 | PM-1988 |
| D16 | BBGN: tổng theo từng ĐVT (form và bản in) | FE+BE+DB | P2-T11 | TB | Q12 | — |
| D17 | BBGN: đại diện NCC tự điền theo hợp đồng | DB | P2-T12 | Thấp | — | — |
| D18 | NHVK: nhánh chỉ 1 PNK thì mở thẳng phiếu | FE | P2-T2 | TB | — | PM-2064 |
| D19 | LNK Ngày ký ngoài: giữ hay gỡ MAX TODAY | DB+BE | P1-J12 | TB | Q2 | — |
| D20 | QĐ kiểm kê: Loại kiểm kê lệch chỉ cảnh báo (thêm luật WARN cho doc 385) | DB (+FE) | P1b-6 + P2-T13(1) | TB | Q15 | — |
| D21 | BBKK nạp hàng theo cặp (điểm kho × tên hàng) của QĐ | DB (+BE) | P3-J2 + P2-T13(2) + P1b-10 | TB | Q14 | — |
| D22 | BBKK cho chọn vị trí từ cấp Nhà kho | DB (+BE) | P1-J7 + P3-J1 + P1b-10 | TB | Q18 | — |
| D23 | BBKK: dòng hàng thừa đúng mặt hàng của lô | DB (+BE) | P3-J3 + P1b-10 | TB | Q19 | — |
| D24 | BBKK: chạy script câu báo bảng rỗng + `refresh-cache` | DB | P3-J4 | TB | — | — |
| D25 | Mã QHNS nhập tay cho Thẻ kho và Thẻ KK (migration cột) | DB+BE+FE | P1-J5 + P3-J9 (+P1b-12) | TB | Q23 | — |
| D26 | Thẻ kho: Số văn bản trình ký ngoài = số thẻ; hiện ô Số thẻ | FE+BE | P3-J10 (+P1b-12) | TB | — | — |
| D27 | Thẻ KK: "Trưởng ban kiểm kê" đổi thành "Tổ trưởng" | FE+BE (+DB) | P1-J6(1) + P3-J13 | TB | Q27 | — |
| D28 | Luật sinh số TK/TKK theo `NUMBERING_RULE` | DB+BE | P1-J6(2) + P3-J14 | Thấp | Q24 | — |
| D29 | Thẻ lô CLKK: Số văn bản = QĐ xử lý | DB hoặc BE | P3-J5 | TB | Q21 | — |
| D30 | Thẻ lô: Thủ kho theo Phân quyền kho (ĐCNB LT·Muối, CLKK) | BE | P3-J6 | TB | Q20 | — |
| D31 | Thẻ lô: in "Loại {mặt hàng}" khi Mô tả chi tiết trống | BE+FE | P3-J7 | Thấp | Q22 | — |
| D32 | Thẻ kho: Số tờ tự đánh khi in | BE+FE | P3-J11 | Thấp | Q25 | — |
| D33 | Thẻ KK: cột Ghi chú từng dòng | FE+BE (+DB) | P3-J12 | Thấp | Q26 | — |
| D34 | Đổi tên menu Danh mục; đổi nhãn `GOODS_ID` của doc 339 | DB (+FE) | P1-J11 + P1b-4 (nhãn) | Thấp | Q17 | — |
| D35 | Dọn comment/script "chờ BA C1" và thêm spec FE cho BCKQ hàng thừa | FE+SQL | P1-J13 + P3-J8 | Thấp | — | — |
| D36 | Badge QĐ xử lý CLKK: xác minh và viết test | BE (+FE) | P1-J9 | Thấp | — | — |
| D37 | Test hồi quy theo docs mới: hàng thừa không tăng tồn, Đơn vị in, Quy cách, Kiểm kê cuối kỳ, BBGN có gốc là Công văn Cục | Test | P3-J15 (+P1b-7) | Thấp | — | — |
| D38 | Docs: sửa `quy-uoc-ql-nk.md:205` (việc của BA) | Docs | P1-J14 | Thấp | Q1 | PM-1990 (11/12 D1) |
| D39 | QLVB: thêm bộ lọc Loại văn bản và Trạng thái thực hiện | FE+BE | P1b-1 | TB | — | — |
| D40 | QLVB: icon Tải file trực tiếp cho dòng ke-hoach; kiểm ghim cột | FE | P1b-2 | Thấp | — | — |
| D41 | QĐ xuất doc 339: kiểm FE ô Đơn vị tiếp nhận (tìm kiếm, Khác); chuyển dữ liệu cũ sang "Khác"; kiểm bản in dd/mm/yyyy; áp lên SIT | FE+DB | P1b-3 + P1b-4 | Thấp | — | — |
| D42 | QĐ xuất cấp Chi cục mọi hình thức: bắt buộc Số văn bản căn cứ | DB | P1b-5 | TB | — | — |
| D43 | Tích hợp văn bản Cấp Thủ tướng | BE+FE+DB | P1b-8 | Thấp | Q28 (SA) | — |
| D44 | Xác minh Sửa/Xong ở Công văn xuất dự thảo và việc gửi QLVB | FE | P1b-13 | TB | — | — |
| D45 | LNK: thêm `PLAN_YEAR` (tồn 11/12) | DB | Tồn 11/12 #1 | TB | — | — |
| D46 | Rà thứ tự nút trên form LNK (tồn 11/12) | FE | Tồn 11/12 #2 | Thấp | — | — |

## C) Câu cần BA/SA/PM chốt (đã gộp, bỏ trùng)

**Gửi BA:**

| Mã | Câu hỏi | Căn cứ | Đề xuất dev | Nguồn |
|---|---|---|---|---|
| Q1 | Bản Đã duyệt có cần "Đổi người ký" ở menu ⋮ của **danh sách** không, hay chỉ ở màn chi tiết? | quy-uoc:205 (bảng "Trên danh sách") và :219; code chỉ có ở chi tiết | Chỉ để ở chi tiết; BA sửa chữ ở :205 | P1 F-D1 = 11/12 D1 |
| Q2 | LNK "không thêm cận trên hôm nay": giữ luật MAX TODAY đang có, hay gỡ bỏ? | quy-uoc:86 (78 R06); DEV doc 386 `SIGN_DATE` MAX TODAY; `DocHeaderServiceImpl.java:1665-1667` | Nguồn không nêu đề xuất | P1 Q10 |
| Q3 | ĐCNB LT·Muối trong 1 Chi cục: node Chi cục lấy theo cách nào? Các nhánh đang chạy (mở bằng QĐ ĐCNB) có phải chuyển dữ liệu không? | tong-quan:390 (docs ghi [Unverified]); `AP_DOMAIN` G1 | Nguồn không nêu đề xuất | P1 Q7 |
| Q4 | "QĐ cấp Cục" ở ca giữa các Chi cục là loại văn bản nào trong QLVB (DB chưa có loại này)? Số QĐ / Ngày ký của PNK, BKPNK (nhánh kiểm kê, ĐCNB) lấy từ chứng từ nào? | lnk:27; pnk:35,82-83; bkpnk:20 | Đọc đủ `SOURCE_REF` trước khi sửa | P2 A2 + B-Q5 |
| Q5 | Ca hết chân: giữ câu báo hiện tại hay đổi đúng câu trong docs? Xác nhận luật chỉ áp chân nội bộ, giữ chính sách 04/12 bỏ qua chân ngoài không có tài khoản | lnk:133; bkpnk:74; bbdc:8; `messages_vi.properties:464` | Chỉ đổi chữ, không đổi luật | P2 A3 (+B-Q7) |
| Q6 | Gửi hình mẫu hoặc file docx C20a-HD gốc của bản in PNK (vị trí Mã QHNS, Nợ/Có, địa chỉ) | pnk:210-214; 79 R07 "chờ hình mẫu" | P1: chưa có hình thì chưa làm được | P2 A5 + P1b câu 1 |
| Q7 | Tích lượng in theo tấn (md 11/12) hay kg (PM-2023 đã làm)? | pnk:211 | — | P2 A1 |
| Q8 | Bỏ Nợ/Có: phiếu cũ đã có dữ liệu Nợ/Có thì xem, in, báo cáo thế nào? | pnk:92 | — | P2 A4 |
| Q9 | BKCH ký ngoài: "ngày phê duyệt người dùng nhập" nhập ở màn nào? Ô 9 khi chưa duyệt có đúng là không bắt buộc? | bkch:75 | — | P2 B-Q2 |
| Q10 | BKCH: ô Giám sát nhập tay vẫn đánh dấu bắt buộc trong khi chân bị bỏ qua — có bỏ dấu bắt buộc không? | bkch:79 | — | P2 B-Q3 |
| Q11 | BBĐC: đơn giá làm tròn đến đồng thì SL × đơn giá lệch vài đồng so với tổng thành tiền các phiếu. Chọn cách nào? | bbdc:155-156 | — | P2 B-Q1 |
| Q12 | BBGN: thứ tự các dòng tổng theo ĐVT? Có thêm dòng tổng chung không? Có áp cho bản in không? | bbgn:97-98 | — | P2 B-Q4 |
| Q13 | BBXNKLCVHT: DEV chỉ bật EXTERNAL; 77 R07 chỉ có nghĩa khi bật INTERNAL. Có cần bật để test không? | klcvht:56 | — | P2 B-Q6 |
| Q14 | Lọc theo cặp (điểm kho × tên hàng): dòng QĐ cùng điểm kho nhưng khác tên hàng thì xử lý thế nào? | qdnh:164 | — | P2 B-Q8 |
| Q15 | "Lệch với việc có/không có căn cứ" là điều kiện cụ thể nào? (qlvb:184 đã nêu 2 ví dụ) | qdnh:49; qlvb:184 | — | P2 B-Q9 |
| Q16 | Đơn vị đi không còn QTK thì ai Đổi chân ký của đơn vị đi? (79 R05 chỉ nói QTK đến không được đổi) | phan-quyen:53-58 | — | P1b câu 2 |
| Q17 | Đổi tên menu: có đổi luôn tiêu đề màn, `vi.json:1231,3749,3761` và tên sheet Excel (`GoodsServiceImpl.java:681`) không? | tong-quan:28 | — | P1 Q6 |
| Q18 | BBKK chọn ở cấp Nhà kho/Ngăn: có cho lập thêm BB cho ngăn/lô con trong cùng QĐ không? | bb-kk:58; `DocStocktakeUniqueGuard.java:40-41` | — | P3 BA1 |
| Q19 | Lô trống: dòng hàng thừa chọn mọi mặt hàng lá, hay chỉ trong phạm vi QĐ/loại hàng? Chặn cứng ở BE hay chỉ lọc ô? | bb-kk:69 | — | P3 BA2 |
| Q20 | Thẻ lô: "kho tương ứng" khi lấy Thủ kho là Điểm kho hay nút được gán (Ngăn/Lô)? User gán ở cấp cao hơn có tính không? | the-lo-hang:33,38 | Giữ luật chung cho các nhánh khác (RCA-053) | P3 BA3 |
| Q21 | 19 BB nhập đầy kho nhánh CLKK đã duyệt đang trỏ QĐ kiểm kê: giữ nguyên hay chuyển sang QĐ xử lý? (số do sub-agent đếm) | the-lo-hang:32 | — | P3 BA4 |
| Q22 | Mặt hàng nhiều cấp: lá trống mô tả còn cha có mô tả thì lấy mô tả nào? Trường hợp trống in "Loại {mặt hàng}" không có dấu `:` — xác nhận | the-lo-hang:48 | — | P3 BA5 |
| Q23 | Mã QHNS: 1.349 thẻ cũ in lại thì để trống hay lấy QHNS Chi cục? In sổ lấy QHNS của thẻ nào? Độ dài trường? | the-kho:114 | `VARCHAR2(20)`, cho phép null | P3 BA6 |
| Q24 | Số thẻ TK/TKK: giữ định dạng hiện hành (`TK-2026/994`) hay theo `NUMBERING_RULE`? Có đồng bộ thẻ cũ không? | the-kho:115; the-kiem-ke:191 | P1: khai rule cho `CT-THE-KK` (xem ③) | P3 BA7 (+P1 J6) |
| Q25 | Số tờ: 1 thẻ = 1 tờ hay theo số trang in? Có áp cho In sổ không? | the-kho:136 | — | P3 BA8 |
| Q26 | Ghi chú dòng Thẻ KK: độ dài tối đa? Chỉ sửa được ở Dự thảo? | the-kiem-ke:84 | — | P3 BA9 |
| Q27 | Mã `sync_position`/`SIGN_ROLE` của "Tổ trưởng"? 23 chữ ký cũ hiển thị nhãn nào? (gửi BA + SA) | quy-uoc:185,188; G5 | P3: chỉ đổi nhãn, giữ mã | P3 BA10 + P1 mục SA |
| Q29 | PM-2013: hậu tố mã hàng sau tên (`NH_LNK_GOODS_SYMBOL_SUFFIX`); các ô Ký hiệu nhập tay ở BBLM / BBBGM | tong-hop-261211:52 | — | Tồn 11/12 |

**Gửi SA:**

| Mã | Câu hỏi | Căn cứ | Đề xuất dev | Nguồn |
|---|---|---|---|---|
| Q28 | Đặc tả tích hợp văn bản Cấp Thủ tướng từ phân hệ Quản lý kế hoạch | qlvb:68,154-155 (docs ghi [Unverified]) | Có đặc tả rồi mới code | P1b mục SA |


## D) Tồn từ đợt 11/12

| # | Nội dung | Trạng thái 14/12 | Căn cứ |
|---|---|---|---|
| 1 | LNK thiếu trường Năm kế hoạch (`PLAN_YEAR`) | **Chưa đóng.** DEV vẫn chưa có (LEAD chạy SELECT 14/12) → D45 | ra-soat-docs-261211.md:9 |
| 2 | Thứ tự nút LNK: Xóa → Xem văn bản → Gửi duyệt → Chỉnh sửa | **Chưa đóng.** Chưa rà → D46 | ra-soat-docs-261211.md:10 |
| 3 | Phạm vi cây kho: bỏ vế "thuộc mọi Chi cục của user" | **Đóng.** Code lọc theo `CAN_VIEW` (luật 102), không lọc theo Chi cục. Phần inspector áp luật lên `location-scope` vẫn [Unverified] | ra-soat-docs-261211.md:11; P1 H1, G7 |
| 4 | D1: Đổi người ký bản Đã duyệt ở danh sách | **Chưa đóng.** Docs :205 chưa sửa, BA chưa trả lời → Q1, D38 | cau-hoi-BA-vong-76-78-261211.md:66; P1 H2 |
| 5 | D2: dữ liệu cũ PM-1602 (phiếu 37391, 37511) | **Đóng.** Anh đã chốt để nguyên | tong-hop-261211.md:51; cau-hoi:67 |
| 6 | PM-2013: hậu tố mã hàng; ô Ký hiệu nhập tay ở BBLM/BBBGM | **Chưa đóng.** Cả 3 báo cáo 14/12 không nhắc → Q29 | tong-hop-261211.md:52 |
| 7 | 36 câu BA vòng 76–78 | **Đã có trả lời** (vòng 76–79 trong docs), phát sinh việc ở mục A/B. Riêng 79 R07 (hình mẫu bản in PNK) còn chờ → Q6 | ra-soat-docs-261211.md:25-33; P1b dòng 13–17 |
| 8 | PM-2004, PM-1988 chưa lên DEV (cần build FE) | **Chưa xác minh.** 3 báo cáo 14/12 không nêu | tong-hop-261211.md:18-19,46 |
| 9 | Bản sửa FE `defaultChoice` đổi hành vi tự chọn ở BBBGHSO, DSDTQG | **Chưa xác minh.** 3 báo cáo 14/12 không nêu | tong-hop-261211.md:47 |
| 10 | Nút "KNCL sau khi nhập kho" hiện 2 lần (ngoài phạm vi) | **Chưa xác minh.** 3 báo cáo 14/12 không nêu | tong-hop-261211.md:53 |
| 11 | SIT chưa chạy script nào | **Chưa đóng.** SIT vẫn timeout (`NJS-510`), chưa kiểm | tong-hop-261211.md:42; P1 dòng 6 |

## E) Số đếm

- **Thay đổi nghiệp vụ (bảng A): 66.**

  | Tình trạng | Số thay đổi | Mã |
  |---|---|---|
  | Đã khớp code | 19 | A3, A9, A10, A12, A13, A18, A23, A25, A28, A38, A45, A48, A50, A51, A58, A60, A62, A63, A65 |
  | Chưa triển khai | 21 | A1, A4, A5, A7, A8, A19, A24, A26, A29, A30, A34, A37, A40, A41, A42, A43, A55, A56, A57, A59, A61 |
  | Nguy cơ regression | 18 | A2, A6, A11, A15, A17, A20, A21, A27, A32, A33, A35, A36, A39, A44, A47, A53, A54, A66 |
  | Chờ BA | 8 | A14, A16, A22, A31, A46, A49, A52, A64 |

- **Hunk chỉ đổi chữ:** 6 (không tính vào 66).
- **Task gộp: 46.** Cao 6 (D1, D3, D4, D5, D8, D9) · TB 25 · Thấp 15.
- **Câu cần chốt: 29.** Gửi BA 28 (trong đó Q27 gửi cả BA và SA; Q13 hỏi việc bật cấu hình để test; Q29 là tồn từ 11/12) · gửi SA 1 (Q28).
- **Tồn 11/12: 11 mục.**
  - Đóng 2: #3, #5.
  - Đã có trả lời nhưng còn 1 câu chờ (79 R07): #7.
  - Chưa đóng 5: #1, #2, #4, #6, #11.
  - Chưa xác minh 3: #8, #9, #10.

## F) Bổ sung docs ae442e800 (T-266, chiều 14/12)

- **Mốc:** `cc8d6320a` → `ae442e800` (fetch 14:08). Trong khoảng này `docs/nhap-hang` chỉ đổi do **`fd64960b5`** (vòng 81). Kịch bản kiểm thử: `690d48fcf`, `cfcf31ba2`, `b800afa93`.
- **Mốc chính thức (T-271/T-273):** `ae442e800` → `29cbc535a` (origin/main, 8 commit). Trong đó **`8128a12f1`** (14:27, *áp dụng chốt vòng 82*) chạm 16 tệp nhập hàng. Các dòng có ghi "(v82)" là theo commit này. Commit này nằm sau `ae442e800`; nếu chỉ lấy mốc `ae442e800` thì A31 vẫn Chờ BA, còn A67, A68 chưa phát sinh. (LEAD kiểm `git merge-base --is-ancestor 8128a12f1 ae442e800` → 1.)
- **Nguồn:** `F-bo-sung-ae442e800-nhap.md` (N1–N12) · `F-bo-sung-ae442e800-kich-ban.md` (kịch bản kiểm thử).
- **LEAD tự kiểm lại:** SELECT DEV `DOC_ATTR` × `DOC_HEADER` (`DEBIT_ACCOUNT`/`CREDIT_ACCOUNT` khác null, `STATUS=1`): PNK 446 · PXK 1227 · PHH 54. FE `import-tree-doc-nodes.ts:302,316,332` vẫn còn badge gộp.

### F.1 Thay đổi nghiệp vụ mới (đánh số tiếp A67–A72)

| Mã | Docs (tệp:dòng) | Thay đổi | Code / DEV | Tình trạng |
|---|---|---|---|---|
| A67 (N2, v82) | tong-quan:569; lnk:85,98,102,108,111; bkch:61,76,85; bbdc:108,131,142; bbgn:87; klcvht:93; pnk:93,105,112,121,124,198; tbnh:33 | ĐCNB lấy điểm kho, tên hàng và trần SL theo bảng của **QĐ giao NV**, áp dụng cho cả hai ca (trong 1 Chi cục và giữa các Chi cục) | DEV doc 401 `TRANSFER_QUOTA_QTY`: nhãn vẫn là "SL dòng Đến…". SQL ưu tiên P1 số QĐ mở nhánh → P2 `WH_ASSIGN` → P3 dòng `DI` của `INTERNAL_TRANSFER`. Nhánh còn mở bằng QĐ ĐCNB thì lệch. Lọc Điểm kho LNK/BKCH/BBĐC/BBGN/KLCVHT: [Unverified] | **Nguy cơ regression** (gộp A21, D9) |
| A68 (N3, v82) | nhvk:120,127-128 | Node *Nhập hàng vào kho* **không mang badge gộp**. Xem trạng thái theo từng PNK | FE `import-tree-doc-nodes.ts:302-345` vẫn còn badge gộp (Hoàn thành / Đang nhập) | **Nguy cơ regression** (code đang làm ngược docs; gộp D8) |
| A69 (N4, v82 R04) | pnk:210 | Bản in PNK C20a-HD chỉ in **tên điểm kho** ở *Bộ phận* và *Địa điểm*. Trong mốc `ae442e800` đoạn này còn [Inference]; vòng 82 BA đã chốt | Mẫu DEV `PNK-261211.docx` chỉ có `${LOCATION_TRAIL}`, không có Bộ phận / Mã QHNS / C20a-HD | **Chưa triển khai** (gộp D11) |
| A70 (N11) | prototype `Lap-thong-bao-nhap-hang/index.html:149-161`; md tbnh không có | Prototype TBNH có thêm *Số hợp đồng* và *Ngày ký HĐ* | DEV chưa xác định được mã loại TB [Unverified] | **Chờ BA** (B9) |
| A71 (N12) | prototype `shared/the-lo-hang-common.js:51-68`; the-lo-hang:24 | Prototype Thẻ lô tách cột *Ngăn* / *Lô*, đổi tiêu đề *Số QĐ* → *Số văn bản*; md giữ như cũ | — | **Chờ BA** (B10) |
| A72 (N6, v82 T02) | the-kho:181 | Ô *Danh mục kho* chỉ dùng ở Lọc nâng cao. Ở chi tiết Thẻ kho ô này Readonly | FE `bin-card-detail.component.html:77`: `cmm-treeselect inputId="locationId"` có `[disabled]="true"`; Loại phiếu/Số phiếu/Đơn giá… cũng `disabled` (:98-129). Lọc nâng cao ở `bin-card-list` [Unverified: chưa mở] | **Đã khớp code** (T-273) |

- **Chỉ đổi chữ (+2 hunk):** N1 (v82 R01): "người ký được giao, quyền do phân hệ Quản trị cấp", ở 11 md; gắn A7/A9. N9: sửa link the-lo-hang:48.
- **Không đổi nghiệp vụ:** N7 (giữ A27 điều kiện Kết thúc theo serial), N8 (the-lo-hang:33, giữ A54), N10 (nhật ký rà soát vòng 79/82).
- **Kịch bản kiểm thử** (`690d48fcf`, docx Phụ lục II.7 nhập hàng): phần web **không đổi** (chỉ sửa 1 tiêu đề). Thêm mục I.2 *phiên bản APP* (mã 184–280+). Trong `code/` không có app mobile. Có liên quan: 200.1/203 ↔ A12/A13 (chỉ có ca happy path), 272–280 ↔ A11. Nhóm 211–271 và `Scenario_QLHDT.xlsx` **chưa đối chiếu từng bước**.

### F.2 Mục cũ bị ảnh hưởng

| Mục | Trạng thái mới | Căn cứ |
|---|---|---|
| **Q7** / B3 / **A31** | **Đóng: BA đã trả lời (kg)**. A31 chuyển sang *Đã khớp code* | v82 T01, pnk:210-211; `PNK-261211.docx` in "kg" |
| **Q6** (D tồn #7, 79 R07) | **BA đã trả lời phần hình mẫu**. Còn thiếu tệp docx gốc để dev dựng mẫu | pnk:210 "theo mẫu BA gửi 11/12/2026" |
| **Q8** | **Vẫn mở**. Thêm số liệu: DEV có 446 PNK còn Nợ/Có → B11 | pnk:92; SELECT ở trên |
| A30 / D11 | Giữ *Chưa triển khai*, thêm phần in tên điểm kho (A69) | v82 R04 |
| A21 / D9 / Q3 | **Đổi, thu hẹp**: nguồn điểm kho và trần SL của cả hai ca đều là QĐ giao NV (A67). Q3 vẫn mở phần node Chi cục và dữ liệu nhánh đang chạy | v82 R02 |
| A27 / D8 | **Đổi**: thêm A68 (bỏ badge gộp) | v82 R03 |
| A33 / D12 | Không đổi; gắn số 446 PNK | — |
| A7 / A9 | Chỉ ghi chú cách gọi (N1) | v82 R01 |
| Các mục A/D/Q còn lại | Không bị ảnh hưởng | Không có hunk chạm |

### F.3 Task mới (chỉ đề xuất)

- **D47** FE bỏ badge gộp node NHVK (A68). Làm cùng D8. Ưu tiên TB.
- **D48** ĐCNB: lấy trần SL luôn từ `WH_ASSIGN` của QĐ giao NV, sửa nhãn `TRANSFER_QUOTA_QTY` và SQL P3 (A67). Làm cùng D9. Ưu tiên **Cao**.
- D11 thêm phần in tên điểm kho (A69).

### F.4 Số đếm sau bổ sung

- **Bảng A: 72** (66 + A67–A72).

  | Tình trạng | Số | Thay đổi |
  |---|---|---|
  | Đã khớp code | 21 | +A31, +A72 |
  | Chưa triển khai | 22 | +A69 |
  | Nguy cơ regression | 20 | +A67, A68 |
  | Chờ BA | 9 | −A31, +A70, A71 |
  | Chưa đối chiếu | 0 | A72 chuyển sang Đã khớp (F.5) |

- **Hunk chỉ đổi chữ:** 8.
- **Task gộp:** 48. Cao 7 (thêm D48) · TB 26 (thêm D47) · Thấp 15.
- **Câu hỏi:** Q1–Q29 còn mở 28 (Q7 đã đóng; Q6 mới trả lời một phần). Phát sinh B1–B12 còn mở 11 (B3 đã đóng). Xem `cau-hoi-BA-cho-QA-docs.md`.

### F.5 Bổ sung ae442e800→29cbc535a (T-271 / T-273, 14/12)

**Lệnh đã chạy (chỉ đọc):** `git -C docs/business log ae442e800..29cbc535a` (8 commit) · `diff --stat ae442e800 29cbc535a` (25 tệp) · `diff 8128a12f1~1 8128a12f1 -U0 --word-diff=plain -- docs/nhap-hang docs/ra-soat-toan-bo-md-quy-trinh-nhap-hang.md` · `diff ae442e800 29cbc535a -U0 --word-diff=plain -- '*.md' ':!docs/nhap-hang'` · Grep `code/fe-angular` (stock-card, bin-card) · Grep `code` "Phiếu trình". Không SELECT, không sửa code/docs/business.

**1) Commit trong khoảng:** `8128a12f1` (nhập hàng, v82) · `d7bfa3451`, `178cc55ee`, `1e53c25aa`, `d42672cdf` (QLCL) · 3 commit gộp nhánh (`29cbc535a`, `0fc51e22f`, `ea886229c`).

**2) Đối chiếu từng hunk `docs/nhap-hang` (16 tệp) với F.1:** không hunk nào ngoài A67–A72/N1–N12 → **không cần thêm A73**.

| Tệp:dòng (tại `29cbc535a`) | Chốt | Gán vào |
|---|---|---|
| 0-thiet-ke-tong-quan:569 · lnk:85,98,102,108,111 · bkch:61,76,85 · bbdc:108,131,142 · bbgn:87 · klcvht:93 · pnk:93,105,112,121,124,198 · tbnh:33 | R02: điểm kho/trần SL theo bảng QĐ giao NV, cả hai ca | A67 |
| nhvk:120,127 | R03: không badge gộp node NHVK | A68 |
| pnk:210 (Bộ phận/Địa điểm chỉ tên điểm kho) | R04 | A69 |
| pnk:93, pnk:210 (tấn → kg) | T01 | A31 (đóng Q7) |
| the-kho:181 | T02 | A72 |
| the-kho:88 · the-kiem-ke:50 · bao-cao-ket-qua:57 · bbdc:68 · bbgn:59,140 · klcvht:63 · lnk:50 · bkch:46 · pnk:61 · phan-quyen-dieu-chuyen-noi-bo:5 · quy-uoc-ql-nk:170 | R01: "người ký được giao, quyền do Quản trị hệ thống cấp" | N1 — **chỉ đổi chữ** |
| Q&A/ba-review-261214-1151-…vong-82…md · ra-soat-toan-bo-md…nhap-hang.md:1387 | Nhật ký rà soát vòng 82 | N10 — không đổi nghiệp vụ |

[Unverified] Số "hunk chỉ đổi chữ = 8" ở F.4 chưa đếm lại theo cách gom của T-266.

**3) QLCL có vào phạm vi nhập hàng không:** mục A–E **không** chứa QLCL/Phiếu trình (Grep tệp này: chỉ khớp ở F.5). 4 commit QLCL chỉ thêm cột/dòng *Phiếu trình* và đổi cách mở danh sách chọn người xử lý ở màn *Trình báo cáo lãnh đạo*:
- md: `docs/QL-chat-luong/3-Quan-ly-kiem-tra-chat-luong/LUONG_THUC/02-phieu-kiem-tra-chat-luong.md:37,127` · `LUONG_THUC/03-phieu-kiem-nghiem-chat-luong.md:33,123` · `MUOI/02-…:36,163` · `MUOI/03-…:38,183` · `VAT_TU_THIET_BI/03-Bien-ban-kiem-tra-ngoai-quan/…md:44,188` · `04-Bien-ban-lap-dung-van-hanh/…md:47,177`.
- prototype: `modules/nhap-hang-du-tru-quoc-gia/QL-chat-luong/Quan-ly-kiem-tra-chat-luong/index.html`, `script.js` (112 dòng đổi), `style.css` (+9).
- Kết luận: **không ảnh hưởng nhập hàng** (các hunk md không nhắc chứng từ nhập kho). Code hiện chưa có "Phiếu trình" (Grep `code` = 0 khớp) → nếu cần theo dõi thì mở mục QLCL riêng, không gộp A–E [Inference].

**4) A72 (the-kho:181):** màn chi tiết Thẻ kho = `features/storage/bin-card` (`stock-card` là Thẻ kiểm kê). `bin-card-detail.component.html:77`: ô cây vị trí kho `[disabled]="true"` → khớp "Readonly" → **Đã khớp code**. Phần "Lọc nâng cao dùng ô Danh mục kho" ở `bin-card-list` chưa mở [Unverified].

**5) Số đếm (F.4) đã cập nhật:** Bảng A 72 · Đã khớp 21 · Chưa triển khai 22 · Nguy cơ regression 20 · Chờ BA 9 · Chưa đối chiếu 0. Task gộp 48; câu hỏi không đổi.

**Chưa làm (ngoài T-273):** file TASK TỒN ĐỌNG và file QA riêng; chưa đối chiếu code lọc Điểm kho LNK/BKCH/BBĐC/BBGN/KLCVHT (A67) [Unverified].
