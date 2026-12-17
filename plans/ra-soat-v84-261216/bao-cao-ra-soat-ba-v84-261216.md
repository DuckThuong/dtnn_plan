# (A) Báo cáo rà soát phản hồi BA vòng 84 — QLNH, 16/12/2026 (T-376)

> Nguồn phản hồi: `docs/business/docs/nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md` (viết tắt **BA-84**, BA 15/12/2026). Câu gốc: `plan and other/qlnh-14-12-2026/qa-cau-hoi-261214.md` (34 câu).
> Đầu vào rà soát (đã duyệt / đã nộp, cùng thư mục):
> - `ra-soat-v84-phan1-sua-code.md` (tổng hợp 8 câu "Dev cần sửa code") + `ra-soat-v84-phan1-nhomA.md` (Q2, Q5, Q9, Q13) + `ra-soat-v84-phan1-nhomB.md` (Q8, Q19, Q22b, B6).
> - `ra-soat-v84-phan2-nhom-A.md` (13 câu: B1, B4, B5, B7, B8, B9, B10, Q1, Q3, Q4, Q6, Q10, Q11) + `ra-soat-v84-phan2-nhom-B.md` (14 câu: Q12, Q14, Q15, Q16, Q17, Q20, Q21, Q22a, Q23, Q24, Q25, Q26, Q27, Q29).
> - `ra-soat-v84-phan2-xac-nhan.md` (T-375, tệp gộp phần 2 của 2 tệp nhóm A/B — 27 mục, có Q22a).
> - Khác biệt phân loại so với tệp phần 2: Q15 tệp phần 2 ghi "New", ở đây xếp **Cần sửa** vì đã có D20 chờ BA (`task-ton-dong-261214.md:127`) và luật có sẵn ở `quan-ly-van-ban.md:184`; Q1 tệp phần 2 ghi "Update", ở đây xếp **Yêu cầu mới** vì docs im lặng về vị trí nút (BA-84:33 "⚠️", chốt ở :96).
> Mốc: backend `66efd7557` (nhánh `thuongtd6/feat/update-qlnh`, gồm `1533e3e31` PM-2547) · FE `109d0bd2` · docs/business `main` `612fe7ce0` · DB DEV `dtnn_business` (chỉ SELECT, 16/12). `git status` 3 repo sạch (kiểm 16/12).
> Nhãn: **[Đã xác minh]** đọc code/DB thật · **[Suy luận]** · **[Chưa xác minh]**. Không có E2E giao diện trong toàn bộ đợt rà này.

## 1. Tiêu chí phân loại (mỗi câu thuộc đúng 1 nhóm)

| Nhóm | Định nghĩa |
|---|---|
| **Đã đáp ứng** | Code/cấu hình hiện tại khớp câu trả lời BA (có bằng chứng tệp:dòng hoặc DB). Chỉ còn verify E2E, không cần sửa code. |
| **Cần sửa** | Docs đã có luật (hoặc BA chốt lại luật đã có) nhưng code/cấu hình lệch. |
| **Yêu cầu mới** | BA chốt hành vi mà docs mốc `9d74ec441` chưa quy định (docs im lặng / BA bổ sung lần này) và code chưa có. |
| **Cần xác nhận** | Chưa đủ thông tin để sửa: BA trả lời chưa nêu đủ dữ liệu, hoặc chưa tìm thấy chỗ trong code để kết luận. |

## 2. Bảng đếm

| Nhóm | Số câu | Mã |
|---|---|---|
| Đã đáp ứng | **7** | B1, B5, Q9, Q10, Q13, Q19, Q29 |
| Cần sửa | **20** | Q2, Q4, Q5, Q6, Q8, Q11, Q12, Q15, Q16, Q20, Q21, Q22, Q23, Q24, Q25, Q26, Q27, B4, B6, B7 |
| Yêu cầu mới | **3** | Q1, B9, B10 |
| Cần xác nhận | **4** | Q3, Q14, Q17, B8 |
| **Tổng** | **34** | (8 câu mục "Ưu tiên" + 26 câu mục "Còn lại" của BA-84) |

Ghi chú: Q22 tính 1 câu (Q22a cần sửa BE; Q22b đã đáp ứng ở FE) → xếp **Cần sửa**. Câu "Cần sửa / Yêu cầu mới" vẫn có thể kèm câu hỏi phụ (xem cột Câu hỏi ở mục 3), nhưng phần chính đã đủ để làm.

## 3. Danh sách 34 câu

| # | Mã | BA-84 (dòng) | BA trả lời (tóm tắt) | Nhóm | Bằng chứng chính | Task (tệp B) | Câu hỏi còn mở | Nguồn rà |
|---|---|---|---|---|---|---|---|---|
| 1 | Q16 | :20, :95 | QTK đơn vị đến KHÔNG đổi chân đơn vị đi; hết QTK đi thì Quản trị HT gán; không nâng quyền Cục | Cần sửa | `DocSignerAdminService.java:68-79,255-264` dùng `branchesOf` = đi+đến; comment `:74,:259` ghi ngược docs | V84-Q16 | Màn Quản trị HT gán quyền có sẵn chưa [Chưa xác minh] | p2B Q16 |
| 2 | Q3 | :21, :97 | Node Chi cục lấy theo QĐ giao NV; chỉ áp nhánh mở mới | Cần xác nhận | `DocDecisionTreeService.java:1057-1109,1621-1656`; không có cờ nhánh mới/cũ; câu "chỉ áp nhánh mở mới" chưa có trong md (BA ghi `tong-quan:401`, nội dung thật ở `:139`) | V84-Q03 | SA: tiêu chí "nhánh mở mới"; BA ghi câu vào md | p2A Q3 |
| 3 | Q10 | :22 | Bỏ bắt buộc ô Giám sát khi chân bị bỏ qua | Đã đáp ứng | DB `SUPERVISOR_NAME` 32691 không luật REQUIRED; `SUPERVISOR_USER` 32692 REQUIRED chỉ khi INTERNAL + ĐCNB/ĐCGCC | — (verify gắn D5) | — | p2A Q10 |
| 4 | B7 | :23 | "Không áp dụng" hiện ở danh sách + file xuất | Cần sửa | `AP_DOMAIN TYPE='SERIAL_PROGRESS'` DEV thiếu `KhongApDung`; BE `DocSerialProgress.java:56` đã có mã | V84-B7 | — | p2A B7 |
| 5 | B5 | :24 | Thêm vế loại trừ BBĐC/BBGN hình thức khác | Đã đáp ứng | Luật 14221/14222 `skipSubmitSigning`; `ApprovalEngine.java:148-150,206-208`; T-288 (D4) | — (verify gắn D4) | — | p2A B5 |
| 6 | B1 | :25 | Kiểu 2 không cần sheet phụ | Đã đáp ứng | `grid-import-child.util.ts:52-70`; `DOC_TYPE_SECTION` 516 `VISIBLE_WHEN SERIAL_TYPE='3'` | — (đóng PM-2039 sau verify) | — | p2A B1 |
| 7 | Q8 | :26, :94 | Nợ/Có theo mẫu in: PNK bỏ cả phiếu cũ; dữ liệu cũ giữ DB | Cần sửa | `DOC_TYPE_FIELD` 34100/34101 STATUS=1; mẫu `PNK-261211.docx` không có Nợ/Có | V84-Q08 | Báo cáo Jasper có cột Nợ/Có không; FE xử lý trường STATUS=0 còn giá trị | nhomB Q8 |
| 8 | Q6 | :27 | Dựng mẫu C20a-HD theo mô tả, không cần docx gốc | Cần sửa | `DOC_TYPE.TEMPLATE_PATH` PNK = `pnk-261211.docx` bố cục cũ | V84-Q06 | — | p2A Q6 |
| 9 | Q1 | :33, :96 | "Đổi người ký" bản Đã duyệt hiện ở cả ⋮ danh sách + chi tiết | Yêu cầu mới | BE `DocHeaderServiceImpl.java:2754-2758` danh sách chỉ `canChangeSigner`; chi tiết `:2937` có | V84-Q01 | — | p2A Q1 |
| 10 | Q2 | :34 | Dev hiểu ngược: LNK gỡ chặn ngày ký tương lai; cận trên = Có giá trị đến hết ngày | Cần sửa | `DocHeaderServiceImpl.java:1695-1702`; `DocTypePolicyServiceImpl.java:204-211` chỉ QLCL; `DocExternalSignDateRules.java:91-96` (PM-2547 `1533e3e31`) giữ chặn LNK; FE `submit-approval-dialog.component.ts:203,263` | **V84-Q02 (ưu tiên cao)** | LNK để trống "Có giá trị đến hết ngày" thì cận trên là gì | nhomA Q2 |
| 11 | Q4 | :35 | "QĐ cấp Cục" = QĐ điều chuyển nội bộ cấp Cục; Số QĐ/Ngày ký theo văn bản gốc cây | Cần sửa | `SOURCE_REF` 34088/32232/34461/31575 thiếu kind "QĐ điều chuyển giữa các Chi cục" | V84-Q04 | — | p2A Q4 |
| 12 | Q5 | :36 | Chỉ đổi chữ "Chưa có người có vai trò ký cấp <tên cấp>" | Cần sửa | `messages_vi.properties:473`; FE `vi.json:7326`; `DocSignerPlanService.java:443-447` | V84-Q05 | `<tên cấp>` = `stepName` hay tên cấp trong docs | nhomA Q5 |
| 13 | Q9 | :37 | Ô 9 không bắt buộc; ngày ký ngoài nhập ở popup | Đã đáp ứng | `DOC_TYPE_FIELD` 32687 `READONLY_WHEN=ALWAYS`; luật 11373/11377; PM-2547 `1533e3e31` | — (verify gắn D13) | — | nhomA Q9 |
| 14 | Q11 | :38 | Thành tiền = tổng thành tiền các phiếu; đơn giá chỉ hiển thị | Cần sửa | `UNIT_PRICE` 34460 gia quyền chỉ ĐCNB/ĐCGCC, không ROUND; `AMOUNT` 34463 = SL×đơn giá | V84-Q11 | — | p2A Q11 |
| 15 | Q12 | :39 | Mỗi ĐVT 1 dòng tổng theo thứ tự xuất hiện, áp bản in | Cần sửa | DB chỉ luật 12785 (QDXH) có `gridTotalsByUnit`, BBGN không có | V84-Q12 | Mã lưới/ô BBGN | p2B Q12 |
| 16 | Q13 | :40 | Giữ ký ngoài; R07 chỉ áp khi bật "trong hệ thống" | Đã đáp ứng | BBXNKL `SIGN_SUBMIT_MODES='EXTERNAL'`; không có `creatorCannotDecide` ⇒ không chặn người lập tự duyệt | V84-Q13 (chỉ test khoá) | `DocSignPermission` có chặn cách khác không [Chưa xác minh] | nhomA Q13 |
| 17 | Q14 | :41 | Chỉ nạp dòng tồn khớp cả cặp (điểm kho × tên hàng) | Cần xác nhận | SQL `DOC_TYPE_GRID` 1196 không thấy lọc theo tên hàng QĐ trong đoạn đọc được | V84-Q14 | Chưa tìm ra chỗ áp lọc QĐ — cần E2E | p2B Q14 |
| 18 | Q15 | :42 | Chỉ cảnh báo đúng 2 ví dụ, không chặn lưu | Cần sửa | QDNH chỉ có luật REQUIRED 13710; WARN chỉ `log.warn` `DocFieldValidationService.java:947` | V84-Q15 | Kênh trả warning chung (SA) | p2B Q15 |
| 19 | Q17 | :43, :98 | Đổi đồng bộ menu + tiêu đề màn + tên sheet | Cần xác nhận | BA chưa nêu danh mục nào / tên mới | V84-Q17 | Danh mục nào, tên mới, có dấu không | p2B Q17 |
| 20 | Q19 | :44 | Lô trống chọn từ Danh mục đầy đủ, ràng buộc loại hàng | Đã đáp ứng | `DOC_TYPE_FIELD` 23797 (sửa 15/12); `DocStocktakeRowLotGuard.java:99-110` | — (E2E gắn D23) | — | nhomB Q19 |
| 21 | Q20 | :45, :99 | Thủ kho gán cấp cao kế thừa xuống Ngăn/Lô theo cây Phân quyền kho | Cần sửa | `LotCardKeeperResolver.java:102-120` dùng `SIGN_ROLE`, không đọc `WAREHOUSE_PERMISSION` | V84-Q20 | "Chức vụ Thủ kho" lấy nguồn nào | p2B Q20 |
| 22 | Q21 | :46, :100 | Thẻ lô CLKK hiện số QĐ xử lý cho mọi lô (kể cả 19 lô cũ) | Cần sửa | `LotCardRepository.java:42` lấy `DECISION_NO` của BB nhập đầy kho | V84-Q21 | Bảng/field nguồn QĐ xử lý theo mã nhánh | p2B Q21 |
| 23 | Q22 | :47, :101 | (a) chỉ xét lá, lá trống để trống; (b) giữ dấu `:` | Cần sửa | (a) `LotCardAssembler.java:235-236` lấy tên hàng khi mô tả trống; (b) FE `lot-card-print-dialog.component.html:33` đã in `:` | V84-Q22 | md `the-lo-hang.md:48` còn câu "không có `:`" mâu thuẫn Q22b | nhomB Q22b; p2B Q22a |
| 24 | Q23 | :48 | QHNS ≤20 ký tự, thẻ cũ trống, In sổ lấy QHNS Điểm kho/Chi cục | Cần sửa | `STOCK_CARD` không có cột QHNS; `BinCardDto.java:144` lấy QHNS Chi cục người đăng nhập | V84-Q23 | In sổ: Điểm kho hay Chi cục | p2B Q23 |
| 25 | Q24 | :49, :102 | Thẻ mới theo Nguyên tắc sinh số; thẻ cũ giữ số | Cần sửa | Hard-code `BinCardSummarizer.java:74,310`, `StockCardServiceImpl.java:86,151,377`; `CT-THE-KK` NUMBERING_RULE null | V84-Q24 | Mã loại `TK/TKK` ↔ `CT-THE-NK/CT-THE-KK` | p2B Q24 |
| 26 | Q25 | :50 | Số tờ theo trang in thực tế, áp In sổ | Cần sửa | `BinCardPrintData.java:110` `SO_TO="01"`; `StockCardDocumentService.java:224` | V84-Q25 | — | p2B Q25 |
| 27 | Q26 | :51 | Ghi chú dòng ≤500, chỉ sửa Dự thảo | Cần sửa | Không có ô/cột; `StockCardDocumentService.java:255` `R_GHI_CHU=""` | V84-Q26 | md `the-kiem-ke.md:84` chưa ghi "chỉ sửa Dự thảo" | p2B Q26 |
| 28 | Q27 | :52, :103 | Thống nhất "TỔ TRƯỞNG" cho mọi thẻ | Cần sửa | `stock-card.const.ts:89`, `stock-card-signer-plan-dialog.component.ts:22`, BPMN `stock-card-approval-v1.bpmn20.xml` | V84-Q27 | — | p2B Q27 |
| 29 | Q29 | :53, :104 | Giữ như hiện tại (thuộc QLCL) | Đã đáp ứng | Thẻ kho "Ký hiệu" tự ghép `BinCardPrintData.java:113`; không có ô nhập hậu tố | — (đóng PM-2013 phía QLNH) | — | p2B Q29 |
| 30 | B4 | :54 | Dùng câu "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký." làm câu chính thức | Cần sửa | Câu này chỉ ở luật 14164 (lưới trống); thiếu/dư vai báo câu khác (luật 10875–10878, `teamRoleDuplicate`) | V84-B4 | Câu áp cho cả thiếu/dư hay chỉ ca trống | p2A B4 |
| 31 | B6 | :55, :105 | "Ngày của việc" (đang chờ duyệt) = Ngày gửi duyệt | Cần sửa | `MyWorkServiceImpl.java:137-162` dùng `assignedAt` (LEAD kiểm lại); `a2facd563` đi hướng ngược | V84-B6 | Nguồn "Ngày gửi duyệt" (DOC_SIGNATURE hay process start) | nhomB B6 |
| 32 | B8 | :56 | Bổ sung luật "Mã bộ phận trùng → báo lỗi" vào md | Cần xác nhận | FE `grid-import-child.util.ts:160-189` khoá Serial TB + Mã BP; BE `DocGridImportService` không kiểm | V84-B8 | Khoá trùng; câu báo chuẩn; có chặn BE không | p2A B8 |
| 33 | B9 | :57 | TBNH thêm Số hợp đồng + Ngày ký HĐ | Yêu cầu mới | `DOC_TYPE_FIELD` doc_type 570 không có field `CONTRACT` | V84-B9 | Nguồn "hợp đồng của nhánh" là bảng nào | p2A B9 |
| 34 | B10 | :58, :106 | Thẻ lô tách 2 cột Ngăn + Lô | Yêu cầu mới | FE `lot-card-list.const.ts:33` 1 cột; BE `LotCardDto.java:33-34` đã tách | V84-B10 | — | p2A B10 |

## 4. Điểm nổi bật

1. **Q2 xung đột code PM-2547** (`1533e3e31`, LEAD ghi: đã ở MR !1270 — [Chưa xác minh] tôi không tra được MR): commit này giữ chặn ngày tương lai cho LNK và có test khoá hành vi BA vừa bác (`DocExternalSignDateRulesTest.java:185`, `DocHeaderExternalApprovalDateTest.java:53`). Đưa lên đầu plan (B), ưu tiên **Cao**. Hướng sửa theo LEAD: dùng điểm kiểm cờ có sẵn `externalApprovalDateFutureAllowed` (`DocHeaderServiceImpl.java:1695-1702`) — bật cho LNK, không viết luồng mới.
2. **Q16 đảo ngược hành vi đã làm** ở plan 09/12 (#4/#18: "QTK đơn vị đến đổi chân đơn vị đi"). Có test khoá hành vi cũ (`DocSignerAdminServiceTest :70,:319`).
3. **B6 đảo ngược** commit `a2facd563` (09/12, mốc "giao").
4. Số dòng BA ghi lệch docs hiện tại: B5 (`quy-uoc:120`→`:151`, `tong-quan:611`→`:612`), Q3 (`tong-quan:401`→ nội dung ở `:139`), B6 (`tong-quan:369`→`:371`).
5. Mâu thuẫn trong docs: `the-lo-hang.md:48` "không có dấu `:`" vs BA Q22b giữ `:`.

## 5. Giới hạn
- Không chạy E2E giao diện; kết luận UI là [Suy luận] từ code. DB chỉ DEV, chỉ SELECT; SIT không kiểm.
- Số liệu/dòng code lấy từ 5 tệp rà đã nêu; tôi tự kiểm lại: `DocHeaderServiceImpl.java:1696,1702`, `DocTypePolicyServiceImpl.java:204-211`, `MyWorkServiceImpl.java:137,143,162` (16/12). Các dòng khác chưa kiểm lại từng dòng.
- Không sửa code, docs/business, DB; không sửa tệp cũ.
