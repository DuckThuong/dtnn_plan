# Báo cáo tổng hợp QLNH — 16/12/2026 (rà phản hồi BA vòng 84 + vòng 86–89, mốc docs `72eb0f0ec`)

> **Cập nhật T-382 — mốc docs: `612fe7ce0`** (`docs/business` `main`). Mốc này đã gồm phản hồi BA vòng 84 ngày 15/12: `docs/business/docs/nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md` (viết tắt **BA-84**), trả lời 34 câu của `plan and other/qlnh-14-12-2026/qa-cau-hoi-261214.md`. Kết quả từng câu ở **mục 3b**.
>
> **Cập nhật T-403 — mốc docs `72eb0f0ec`:** thêm **mục 3d** (vòng 88, 89, quyền thao tác node), 3 việc mới D56–D58, câu SA mới Q87-SA, Q88-SA. Vòng 86, 87 ở mục 3c (T-402).
>
> **Cập nhật 17/12/2026 (LEAD) — mốc docs `3c3404c57` (gồm vòng 90, 91):** thêm **mục 3e** — rà 33 câu QA với docs: 14 đóng theo docs, 5 dev tự quyết, 3 nhờ BA sửa md, **còn 11 câu gửi BA**. D5, D21 đổi từ verify sang Bug dev; D9 + D48, V84-B8 từ (C) lên B.2; D49, D55 đổi phạm vi; việc mới D59–D63. Các dòng mục 2 và 3c/3d bị thay đổi có ghi chú "(xem 3e)". Số đếm "BA 18" ở dòng dưới là số của 16/12.
>
> **Bản làm lại theo format folder `qlnh-14-12-2026` (T-382).** Nội dung lấy từ đợt rà 16/12 (T-374, T-375, T-376, T-377…T-380). Các tệp của đợt rà đó đã chuyển sang **`plans/ra-soat-v84-261216/`** để làm nguồn dẫn chứng. Số dòng code/DB lấy nguyên từ các tệp nguồn; T-382 chỉ làm lại format, không đọc lại code.
> Tệp tách riêng cùng thư mục: **`task-ton-dong-261216.md`** (flow các việc còn tồn, cộng dồn từ `task-ton-dong-261214.md`), **`qa-cau-hoi-261216.md`** (chỉ câu gửi BA, 18 câu) và **`cau-hoi-SA-tester-PM-261216.md`** (câu SA/tester/PM + câu đã đóng).
> Tệp này không sửa code, docs/business hay DB.
> **Task tồn đọng (flow A/B/C/D/E):** `plan and other/qlnh-16-12-2026/task-ton-dong-261216.md`
> **QA gửi BA:** `plan and other/qlnh-16-12-2026/qa-cau-hoi-261216.md` · **SA / tester / PM:** `plan and other/qlnh-16-12-2026/cau-hoi-SA-tester-PM-261216.md`
> **Số đếm đã chốt ở mốc `612fe7ce0`:** 34 câu BA-84 (7 Đã đáp ứng · 20 Cần sửa · 3 Yêu cầu mới · 4 Cần xác nhận). Lập **28 task V84** (3 Cao · 13 TB · 12 Thấp) cho 28 câu; 6 câu còn lại không lập task. Câu hỏi còn mở: **BA 18 · SA 4 · tester 4 · PM 2**. Mốc code: BE `66efd7557` (nhánh `thuongtd6/feat/update-qlnh`, gồm `1533e3e31` PM-2547), FE `109d0bd2`. DB: DEV `dtnn_business`, chỉ SELECT ngày 16/12. SIT không kiểm.

Viết tắt nguồn (thư mục `plans/ra-soat-v84-261216/`): **RS-A** = `bao-cao-ra-soat-ba-v84-261216.md` · **PL** = `plan-qlnh-261216.md` · **TL** = `dev-tra-loi-ba-v84-261216.md` · **TK** = `tong-ket-v84-261216.md` · **P1** = `ra-soat-v84-phan1-sua-code.md` · **1A** = `ra-soat-v84-phan1-nhomA.md` · **1B** = `ra-soat-v84-phan1-nhomB.md` · **2A** = `ra-soat-v84-phan2-nhom-A.md` · **2B** = `ra-soat-v84-phan2-nhom-B.md` · **P2** = `ra-soat-v84-phan2-xac-nhan.md`.
Tên md viết gọn: quy-uoc = `_quy-uoc/quy-uoc-ql-nk.md` · phan-quyen = `_quy-uoc/phan-quyen-dieu-chuyen-noi-bo.md` · tong-quan = `0-thiet-ke-tong-quan.md` · qlvb = `quan-ly-van-ban.md` · qdnh = `quyet-dinh/qd-nhap-hang.md` · bb-kk = `quyet-dinh/chi-cuc-bb-kk.md` · nhvk = `nhap-hang-vao-kho.md` · pnk = `phieu-nhap-kho.md` · bkpnk = `bang-ke-phieu-nhap-kho.md` · lnk = `lenh-nhap-kho.md` · bkch = `bang-ke-can-hang.md` · bbdc = `bien-ban-doi-chieu.md` · bbgn = `bien-ban-giao-nhan.md` · klcvht = `bien-ban-xac-nhan-klcvht.md` · tbnh = `thong-bao-nhap-hang.md` · the-kho / the-kiem-ke / the-lo-hang = `luu-kho/*.md`.

## Phạm vi

**Đợt 1 — Rà phản hồi BA vòng 84 (34 câu).**
- Đối chiếu từng câu BA-84 với docs mốc `612fe7ce0`, code FE/BE và SELECT DB DEV.
- Phần 1 (T-374): 8 câu BA ghi "Dev cần sửa code" → P1, 1A (Q2, Q5, Q9, Q13), 1B (Q8, Q19, Q22b, B6).
- Phần 2 (T-375): 26 câu (27 mục, Q22 tách a/b) → 2A (13 câu), 2B (14 câu), bản gộp P2.
- Tổng hợp (T-376): phân loại RS-A, plan 28 task PL, dev trả lời BA TL, tổng kết TK.

**Đợt 2 — Làm lại format (T-382).**
- Gom lại thành 4 tệp theo khung `qlnh-14-12-2026` và cộng dồn task tồn từ `task-ton-dong-261214.md`.
- Chuyển 10 tệp nguồn sang `plans/ra-soat-v84-261216/`.

**Căn cứ đối chiếu:**
- Docs: `docs/business` `main` `612fe7ce0` (gồm BA-84 và các mục BA đã sửa docs).
- Code: BE `66efd7557` (gồm `1533e3e31` PM-2547), FE `109d0bd2`. `git status` 3 repo sạch lúc rà (theo RS-A).
- DB: DEV `dtnn_business`, chỉ SELECT 16/12. SIT không kiểm.
- Không có E2E giao diện trong toàn bộ đợt rà; mọi kết luận về UI là [Inference] từ code.

**Quy tắc:** chỉ tính "Hoàn thành" khi verify DEV đạt theo yêu cầu của issue.

## 1. Bảng 1 — Công việc đã hoàn thành

| Jira ID/Task | Nội dung | Commit | Kết quả verify | Trạng thái |
|---|---|---|---|---|
| Rà BA-84 (T-374…T-380, T-376) | Đối chiếu 34 câu trả lời BA với docs / code / DB DEV | — (chỉ đọc) | Phân loại đủ 34 câu: 7 Đã đáp ứng · 20 Cần sửa · 3 Yêu cầu mới · 4 Cần xác nhận (RS-A mục 2). Không chạy E2E | **Hoàn thành rà soát** (triển khai: xem Bảng 2 và mục 3b) |
| 7 câu Đã đáp ứng (B1, B5, Q9, Q10, Q13, Q19, Q29) | Code / cấu hình hiện tại khớp câu trả lời BA | B5: T-288 (D4). Q9: `1533e3e31` (PM-2547). Q19: `a3e836bb9`, `ccdce293f`, `1e14bb7a6` (T-284/T-285). Còn lại: không có commit mới | Khớp khi đọc code + SELECT DEV (mục 3b). **Chưa verify DEV** | **Khớp code — chưa tính Hoàn thành** (verify gắn task cũ, xem Bảng 2) |
| KB-211 (T-360) | Đối chiếu kịch bản kiểm thử mã 211–271 với web | — (chỉ đọc) | Khớp 42 · Lệch 19 · Lỗi 0 (61 mã), `plans/verify-261215/KB-211-doi-chieu.md` | **Hoàn thành rà soát** (Lệch chưa gửi BA/SA) |
| D46 (T-368) | Thứ tự nút LNK | — | Khớp: DB DEV `DOC_FIELD_RULE` LNK `toolbarOrder`; FE `workspace.component.ts:1712`. Chưa xem UI | **Hoàn thành rà soát** |
| T11-9 (T-368) | `defaultChoice` ở BBBGHSO, DSDTQG | — | Khớp (đổi hành vi đúng chủ ý): `document-default-expr.util.ts:52-61,69-79`; BE `DocFieldOptionService.java:909-915` | **Hoàn thành rà soát** |
| T11-10 (T-369) | Nút "KNCL sau khi nhập kho" hiện 2 lần | — | Lỗi dữ liệu BPMN: `NHAP_LTM_CLKK_DK.bpmn:781-784` và `:1019-1023` cùng `treeLabel` | **Hoàn thành rà soát** (anh quyết mở Jira riêng) |
| A72-lọc (T-369) | Lọc nâng cao Thẻ kho dùng ô Danh mục kho | — | Khớp: `bin-card-list.component.html:80-86` | **Hoàn thành rà soát** (hết [Unverified]) |
| MP-cũ (T-369) | Dòng lỗi thời trong tệp mapping | — | `mapping-jira-docs-261214.md:5` đã ghi chú 16/12 | **Hoàn thành** |

**Câu BA-84 đã xác nhận khớp với code: 7/34.** Gồm B1, B5, Q9, Q10, Q13, Q19, Q29; chi tiết ở mục 3b.
- Cả 7 câu đều **chưa chạy E2E giao diện**. Verify gắn task cũ: Q9 → D13, Q10 → D5, Q19 → D23, B5 → D4 (FE `ecaf4615`), B1 → PM-2039 (tester tải mẫu).
- Q13 khớp nhưng vẫn lập task nhỏ V84-Q13 (thêm test khoá hành vi).
- Q29 giữ như hiện tại (thuộc QLCL); phía QLNH không có việc.

## 2. Bảng 2 — Công việc còn tồn đọng

| Jira ID/Task | Nội dung cần xử lý | Nguyên nhân | Mức độ ưu tiên | Hướng xử lý |
|---|---|---|---|---|
| **D19 (= V84-Q02)** | LNK ký ngoài: gỡ chặn Ngày phê duyệt sau hôm nay; cận trên là *Có giá trị đến hết ngày*. PNK + BKCH giữ ≤ hôm nay (`quy-uoc:86`, BA-84:34) | Dev hiểu ngược `quy-uoc:86`. **Xung đột với commit `1533e3e31` (PM-2547):** commit này chủ ý giữ chặn ngày tương lai cho LNK (`DocExternalSignDateRules.java:91-96`) và có 2 test khoá hành vi BA vừa bác (`DocExternalSignDateRulesTest.java:185`, `DocHeaderExternalApprovalDateTest.java:53`) | **Cao (đứng đầu)** | Bật cờ `externalApprovalDateFutureAllowed` cho LNK qua ACTION_POLICY `externalApprovalOptions.allowFutureDate`, dùng điểm kiểm có sẵn ở `DocHeaderServiceImpl.java:1695-1702`, không viết luồng mới. Tắt luật 10816, sửa 2 test của PM-2547, giữ `requireUpperBound` cho BKCH (11377) và chặn PNK. Câu hỏi phụ: BA Q2.1, Q2.2; PM Q2-PM |
| **D3 (= V84-Q16)** | QTK đơn vị đến không được đổi chân đơn vị đi (`phan-quyen:57-58`) | `DocSignerAdminService.java:68-79,255-264` dùng `branchesOf` = đi + đến (làm theo SaCTM Q-18.4 ngày 09/12, trước khi BA chốt). Test `DocSignerAdminServiceTest :70,:319` khoá hành vi cũ | Cao | BE tách chân theo đơn vị sở hữu; sửa ngược phần #4/#18 của plan 09/12. Câu phụ BA Q16.1 |
| **D9 + D48 (= V84-Q03)** | ĐCNB LT·Muối: node Chi cục lấy theo QĐ giao NV, chỉ áp nhánh mở mới | Code chưa có luật, không có cờ nhánh mới/cũ (`DocDecisionTreeService.java:1057-1109,1621-1656`). Câu "chỉ áp nhánh mở mới" chưa có trong md | Cao | ~~Chờ BA Q3.1 + SA Q3-SA~~ **17/12 (xem 3e): không còn chờ** — tong-quan:403 đã có câu "chỉ áp nhánh mở mới"; node Chi cục trong 1 Chi cục = Đơn vị ban hành QĐ ĐCNB Chi cục (vòng 80 R02, gồm Q3.2); Q3-SA dev tự quyết ⇒ lên B.2 |
| 13 task TB V84 | D10 (= V84-Q04), D11 (= V84-Q06), D12 (= V84-Q08), D15 (= V84-Q11), D16 (= V84-Q12), V84-B6, V84-B7, D38 (= V84-Q01), D30 (= V84-Q20), D29 (= V84-Q21), D25 (= V84-Q23), D28 (= V84-Q24), D21 (= V84-Q14) | Code/cấu hình lệch câu BA đã chốt (chi tiết mục 3b). B6 đảo hướng commit `a2facd563` (09/12) | TB | Làm khi anh mở lô V84 (`task-ton-dong-261216.md` B.2). D21 (= V84-Q14) dev tự xác minh trước (A) |
| 12 task Thấp V84 | D6 (= V84-Q05), D20 (= V84-Q15), D31 (= V84-Q22), D32 (= V84-Q25), D33 (= V84-Q26), D27 (= V84-Q27), V84-B4, A70 (= V84-B9), A71 (= V84-B10), D7 (= V84-Q13), D34 (= V84-Q17), V84-B8 | Như trên. D34 (= V84-Q17) và V84-B8 còn chờ BA (Q17.1, B8.1) | Thấp | B.2 khi mở lô; V84-Q17 ở (C). **17/12 (xem 3e):** V84-B8 lên B.2 (B8.1 dev tự quyết) |
| Verify 5 câu Đã đáp ứng | D13 (Q9), D5 (Q10), D23 (Q19), D4 (B5, FE `ecaf4615`), PM-2039 (B1) | Mới khớp khi đọc code, chưa E2E giao diện | TB | D5, D13, D23, D4: E2E DEV (A). PM-2039: tester tải mẫu kiểu 2/3 rồi đóng (TS3). **17/12 (xem 3e):** D13 ĐẠT; D5 KHÔNG ĐẠT ⇒ Bug dev (bkch:79); D23 chờ BA Q19.1; D4 chưa kết luận (thiếu dữ liệu DEV) |
| **PM-2064** + Lỗi tester 2 (T-248) | Nhánh 1 PNK mở thẳng phiếu (FE `16fa1783`); node NHVK tô đậm (FE `183d40f5`) | Chưa verify DEV (tồn từ 14/12) | Cao | Tester verify DEV |
| **PM-2521** | Cây CLKK ẩn "Báo cáo kết quả" khi QĐ xử lý chưa bấm ⊕ (FE `ac737189` [Inference]) | Chưa verify DEV (tồn từ 14/12) | Cao | Tester verify nhánh 22/QĐ-CC-KV3 |
| **PM-2061** | Chốt AC theo tiêu đề hay mô tả | Tồn từ 14/12 | Cao | Tester B2 |
| D44 | Sửa/Xong ở Công văn xuất dự thảo | Lô 2 kết luận Lệch (T-311) | TB | Chờ SA/BA (tồn từ 15/12) |
| Script DB chờ DEV cài bản mới | E1, E1b, E3, E4, E4b, E5 (lô 1) | Code đã có trên nhánh, DEV chưa cài bản mới | TB | Giữ nguyên `task-ton-dong-261216.md` mục (E) |
| Câu hỏi còn mở | BA 18 (sinh từ trả lời BA-84) · SA 4 · tester 4 · PM 2 — **17/12: BA 10 (gộp SA, bỏ tester, bỏ câu đã chốt) · PM 2** | Câu hỏi phụ khi rà BA-84 + câu cũ chưa trả lời (Q28, Q27-SA, B2, TS1, TS2, B12) | — | Gửi `qa-cau-hoi-261216.md` (chỉ còn 10 câu docs chưa trả lời; câu đã xử lý ở 3e); PM ở `cau-hoi-SA-tester-PM-261216.md` §3 |
| Môi trường | DEV-SSO, SIT timeout, PM-2518-log, A12-tiếp; bật INTERNAL tạm cho BBXNKL để verify V84-Q13 | Hạ tầng / quyền cấu hình | TB | `task-ton-dong-261216.md` mục (D) |

## 3. Bảng 3 — Thay đổi nghiệp vụ từ tài liệu QLNH (gộp theo nhóm)

Bảng đầy đủ 34 dòng, mỗi dòng có tệp:dòng docs và code/DB, nằm ở **mục 3b** bên dưới. Nguồn chi tiết: RS-A mục 3, P2 mục (A), 1A, 1B.

| Tài liệu | Thay đổi mới | Ảnh hưởng FE/BE | Tình trạng triển khai |
|---|---|---|---|
| quy-uoc, phan-quyen (ký, Đổi người ký) | Q2: LNK không có cận trên "hôm nay". Q16: QTK đơn vị đến không đổi chân đơn vị đi. Q1: "Đổi người ký" bản Đã duyệt ở cả ⋮ danh sách. B5: thêm vế loại trừ BBĐC/BBGN hình thức khác. Q5: đổi chữ câu báo hết người ký | BE `DocHeaderServiceImpl.java:1695-1702,2754-2758`, `DocSignerAdminService.java:68-79`, `DocSignerPlanService.java:443-447`; FE popup ký ngoài, ⋮ danh sách; DB luật 10816 | B5 **khớp**. Q2, Q16, Q5 **lệch** (Q2 xung đột `1533e3e31`). Q1 **chưa có** |
| tong-quan (cây ĐCNB, menu, Việc của tôi) | Q3: node Chi cục theo QĐ giao NV, chỉ nhánh mở mới. Q17: đổi tên Danh mục đồng bộ. B6: Ngày của việc = Ngày gửi duyệt | BE `DocDecisionTreeService`, `MyWorkServiceImpl.java:137-162`; FE `vi.json`; BE tên sheet | B6 **lệch** (đảo `a2facd563`). Q3, Q17 **cần xác nhận** |
| lnk, pnk, bkpnk (Số QĐ, mẫu in PNK) | Q4: QĐ điều chuyển cấp Cục; Số QĐ/Ngày ký theo gốc cây. Q6: dựng mẫu C20a-HD theo mô tả. Q8: PNK bỏ Nợ/Có kể cả phiếu cũ | DB `SOURCE_REF` 34088/32232/34461/31575; `DOC_TYPE.TEMPLATE_PATH`; `DOC_TYPE_FIELD` 34100/34101 | Q4, Q6, Q8 **lệch** (cấu hình DB) |
| bkch (ngày ký, Giám sát) | Q9: ô 9 không bắt buộc, ngày ký ngoài nhập ở popup. Q10: bỏ bắt buộc ô Giám sát khi chân bị bỏ qua | DB 32687, 32691/32692; `DocExternalSignDateRules` (`1533e3e31`) | Q9, Q10 **khớp** (chưa E2E) |
| bbdc, bbgn | Q11: đơn giá gia quyền mọi hình thức + Thành tiền = tổng phiếu. Q12: tổng theo ĐVT form + in | DB 34460/34463; luật `gridTotalsByUnit` (chỉ có ở QDXH 12785) | Q11, Q12 **lệch** |
| klcvht | Q13: giữ ký ngoài; R07 chỉ áp khi bật "trong hệ thống" | DB BBXNKL `SIGN_SUBMIT_MODES='EXTERNAL'` | Q13 **khớp** (thêm test khoá) |
| bb-kk, qdnh, qlvb (kiểm kê) | Q14: nạp theo cặp (điểm kho × tên hàng). Q15: chỉ cảnh báo 2 ca lệch Loại KK. Q19: lô trống chọn Danh mục đầy đủ. B4: câu chính thức Tổ kiểm kê | DB lưới 1196, 23797, luật 14164 / 10875–10878; BE `DocFieldValidationService.java:947` | Q19 **khớp**. B4 **lệch**. Q15 **chưa có**. Q14 **cần xác nhận** |
| the-lo-hang | Q20: Thủ kho theo Phân quyền kho. Q21: số QĐ xử lý cho mọi lô. Q22: lá trống để trống, giữ `:`. B10: tách cột Ngăn / Lô | BE `LotCardKeeperResolver`, `LotCardRepository.java:42`, `LotCardAssembler.java:235-236`; FE `lot-card-list.const.ts:33` | Q20, Q21, Q22a **lệch**; Q22b **khớp**. B10 **chưa có** (FE) |
| the-kho, the-kiem-ke | Q23: QHNS nhập tay ≤20. Q24: sinh số theo Nguyên tắc sinh số. Q25: số tờ theo trang in. Q26: ghi chú dòng ≤500. Q27: "TỔ TRƯỞNG" mọi thẻ | Migration `STOCK_CARD` / `STOCK_LEDGER`; `BinCardSummarizer`, `StockCardServiceImpl`, `BinCardPrintData`, `StockCardDocumentService`; FE `stock-card.const.ts:89` | Q24, Q25, Q27 **lệch**. Q23, Q26 **chưa có** (cần migration) |
| nhvk (serial, import) | B1: kiểu 2 không cần sheet phụ. B7: "Không áp dụng" ở danh sách + file xuất. B8: luật Mã bộ phận trùng | FE `grid-import-child.util.ts`; DB `AP_DOMAIN SERIAL_PROGRESS`; BE `DocGridImportService` | B1 **khớp**. B7 **lệch** (thiếu seed). B8 **cần xác nhận** |
| tbnh | B9: thêm Số hợp đồng + Ngày ký HĐ | DB doc_type 570 | B9 **chưa có** |
| (ngoài QLNH) | Q29: hậu tố mã hàng giữ hiện tại, thuộc QLCL | — | Q29 **khớp** (đóng phía QLNH) |

## 3b. Vòng 84 Nhập hàng — 34 câu BA trả lời (mốc `612fe7ce0`, T-382)

Nguồn BA: BA-84 (số trong cột Ý là dòng BA-84). Kết luận code lấy từ T-374…T-380 (RS-A mục 3, P1, P2, 1A, 1B, 2A, 2B; chỉ đọc code + SELECT DEV). Thứ tự theo BA-84: 8 câu Ưu tiên rồi 26 câu Còn lại. Docs ghi theo số dòng hiện tại ở `612fe7ce0`; chỗ BA trích số dòng cũ thì ghi kèm "BA ghi". LEAD đã tự kiểm lại: `DocHeaderServiceImpl.java:1696,1702`, `DocTypePolicyServiceImpl.java:204-211`, `MyWorkServiceImpl.java:137,143,162`; DB `AP_DOMAIN SERIAL_PROGRESS` chỉ 3 mã; `BinCardPrintData.java:110`, `StockCardDocumentService.java:224`, `LotCardAssembler.java:236`. Các dòng khác chưa kiểm lại từng dòng.

| Ý | Luật docs | Kết luận code (T-376) | Sửa ở đâu | Task |
|---|---|---|---|---|
| Q16 (BA-84:20, 95) | QTK đơn vị đến **không** đổi chân đơn vị đi; hết QTK đi thì Quản trị HT gán; không nâng quyền Cục (`phan-quyen:57-58`, vòng 79 R05) | **Lệch** — `DocSignerAdminService.java:68-79,255-264` dùng `branchesOf` = đi + đến, comment `:74,:259` ghi ngược docs; test `DocSignerAdminServiceTest :70,:319` khoá hành vi cũ. Phần Cục đã khớp (`DocBranchUserScope.canAdminister :95,:109,:131-132`) | BE | D3 (= V84-Q16) |
| Q3 (BA-84:21, 97) | ĐCNB LT·Muối: node Chi cục theo QĐ giao NV; chỉ áp nhánh mở mới (`tong-quan:139`, BA ghi `:401`; câu "chỉ áp nhánh mở mới" chưa có trong md) | **Cần xác nhận** — `DocDecisionTreeService.java:1057-1109,1621-1656`; view `V_NH_LOCATION_SOURCE` không phân biệt loại QĐ; không có cờ nhánh mới/cũ | BE + DB (sau khi BA/SA chốt) | D9 + D48 (= V84-Q03) |
| Q10 (BA-84:22) | BKCH: bỏ bắt buộc ô Giám sát khi chân Giám sát bị bỏ qua (`bkch:79`) | **Khớp** — DB `SUPERVISOR_NAME` 32691 không có luật REQUIRED; `SUPERVISOR_USER` 32692 REQUIRED chỉ khi INTERNAL + ĐCNB/ĐCGCC. [Unverified] BE bỏ qua REQUIRED của ô ẩn | — (verify E2E) | D5 (verify) |
| B7 (BA-84:23) | "Không áp dụng" hiện ở danh sách + file xuất NHVK (`nhvk:114,122`) | **Lệch** — BE `DocSerialProgress.java:56` và FE `document-list.component.ts:203-208` đã có `KhongApDung`; DB DEV `AP_DOMAIN TYPE='SERIAL_PROGRESS'` chỉ 3 mã (thiếu seed) | DB (+BE export nếu sai) | V84-B7 |
| B5 (BA-84:24) | Thêm vế "trừ BBĐC/BBGN hình thức khác" (`quy-uoc:151`, `tong-quan:612`; BA ghi `:120`, `:611`) | **Khớp** — luật 14221/14222 `skipSubmitSigning`; `ApprovalEngine.java:148-150,206-208` (T-288) | — (E2E FE `ecaf4615`) | D4 (verify) |
| B1 (BA-84:25) | NHVK kiểu 2 không cần sheet phụ "Bo-phan-theo-loai" (`nhvk:96`) | **Khớp** — `grid-import-child.util.ts:52-70`; `DOC_TYPE_SECTION` 516 `VISIBLE_WHEN SERIAL_TYPE='3'` | — | PM-2039 (tester đóng) |
| Q8 (BA-84:26, 94) | Nợ/Có theo mẫu in: PNK bỏ kể cả phiếu cũ; dữ liệu cũ giữ trong DB (`pnk:92,210`) | **Lệch** — `DOC_TYPE_FIELD` 34100/34101 STATUS=1, `DOC_TEMPLATE_FIELD` 14233/14234 còn; mẫu `PNK-261211.docx` đã không có Nợ/Có | DB | D12 (= V84-Q08) |
| Q6 (BA-84:27) | Dựng mẫu C20a-HD theo mô tả, không cần docx gốc (`pnk:210-214`) | **Lệch** — `DOC_TYPE.TEMPLATE_PATH` PNK = `…/mauin-pnk-261211/pnk-261211.docx`, bố cục cũ | DB + mẫu in | D11 (= V84-Q06) |
| Q1 (BA-84:33, 96) | "Đổi người ký" bản Đã duyệt hiện ở cả ⋮ danh sách và chi tiết (`quy-uoc:205`) | **Chưa có** — chi tiết có (`DocHeaderServiceImpl.java:2937`); danh sách chỉ `canChangeSigner` cho Chờ duyệt (`:2754-2758`; FE `document-list-change-signer-action.ts:11`) | BE + FE | D38 (= V84-Q01) |
| Q2 (BA-84:34, 81) | LNK không có cận trên "hôm nay": ≥ Ngày lập, ≤ Có giá trị đến hết ngày; PNK + BKCH giữ ≤ hôm nay (`quy-uoc:86`, vòng 78 R06) | **Lệch** — `DocHeaderServiceImpl.java:1695-1702` chặn vì `externalApprovalDateFutureAllowed` chỉ true cho QLCL (`DocTypePolicyServiceImpl.java:204-211`); `DocExternalSignDateRules.java:91-96` (`1533e3e31`, PM-2547) giữ chặn LNK, test `DocExternalSignDateRulesTest.java:185`, `DocHeaderExternalApprovalDateTest.java:53`; FE `submit-approval-dialog.component.ts:203,263`; DB luật 10816 MAX TODAY | DB + BE + FE | D19 (= V84-Q02) |
| Q4 (BA-84:35) | Giữa các Chi cục: QĐ điều chuyển nội bộ cấp Cục; Số QĐ/Ngày ký theo văn bản gốc cây (`lnk:27`, `pnk:82-83`, `bkpnk:20`) | **Lệch** — `SOURCE_REF` ô Số QĐ PNK 34088 / LNK 32232 / BBĐC 34461 / BKPNK 31575 thiếu kind "QĐ điều chuyển giữa các Chi cục" (DEV có 126 bản Đã duyệt) | DB | D10 (= V84-Q04) |
| Q5 (BA-84:36, 82) | Chỉ đổi chữ thành "Chưa có người có vai trò ký cấp <tên cấp>", không đổi luật (`lnk:133`, `bkpnk:74`, `bbdc:8`) | **Lệch** (chữ) — `messages_vi.properties:473` (EN `:460`), FE `vi.json:7326`; luật đúng phạm vi `DocSignerPlanService.java:432-447` | BE + FE | D6 (= V84-Q05) |
| Q9 (BA-84:37) | BKCH ô 9 không bắt buộc; ngày ký ngoài nhập ở popup (`bkch:75`, `quy-uoc:86`) | **Khớp** — `DOC_TYPE_FIELD` 32687 `READONLY_WHEN=ALWAYS`; luật 11373/11377; `DocExternalSignDateRules.java:47-99` (`1533e3e31`) | — (verify E2E) | D13 (verify) |
| Q11 (BA-84:38) | BBĐC: đơn giá gia quyền mọi hình thức, làm tròn; Thành tiền = tổng thành tiền các phiếu (`bbdc:155-156`) | **Lệch** — `UNIT_PRICE` 34460 gia quyền chỉ ĐCNB/ĐCGCC, không ROUND; `AMOUNT` 34463 = SL × đơn giá | DB | D15 (= V84-Q11) |
| Q12 (BA-84:39) | BBGN: mỗi ĐVT 1 dòng tổng theo thứ tự xuất hiện, áp bản in (`bbgn:97-98`) | **Lệch** — FE có `gridUnitTotalText()` (`dynamic-document-workspace.component.ts:13795-13817`); DB chỉ luật 12785 (QDXH) có `gridTotalsByUnit`, BBGN không có; bản in chưa nhóm ĐVT | DB + BE (in) | D16 (= V84-Q12) |
| Q13 (BA-84:40, 84) | KLCVHT giữ ký ngoài; luật 77 R07 chỉ áp khi bật "trong hệ thống" (`klcvht:56`) | **Khớp** — BBXNKL `SIGN_SUBMIT_MODES='EXTERNAL'` (ACTION_POLICY 10448); không bật `creatorCannotDecide`. [Unverified] `DocSignPermission` có chặn cách khác không | BE (test khoá) | D7 (= V84-Q13) |
| Q14 (BA-84:41) | BBKK chỉ nạp dòng tồn khớp cặp (điểm kho × tên hàng) (`qdnh:164`, `bb-kk:69`) | **Cần xác nhận** — SQL `DOC_TYPE_GRID` 1196 chưa thấy lọc theo tên hàng QĐ trong đoạn đã đọc [Unverified] | DB (+BE nếu lệch) | D21 (= V84-Q14) |
| Q15 (BA-84:42) | QĐ kiểm kê: chỉ cảnh báo đúng 2 ví dụ lệch, không chặn lưu (`qlvb:184`) | **Chưa có** — chỉ luật REQUIRED 13710; mức WARN chỉ `log.warn` (`DocFieldValidationService.java:947`); FE không hiện | DB + BE + FE | D20 (= V84-Q15) |
| Q17 (BA-84:43, 98) | Đổi tên Danh mục đồng bộ menu + tiêu đề màn + tên sheet (`tong-quan:33`) | **Cần xác nhận** — BA chưa nêu danh mục / tên mới. Tên hiện ở FE `vi.json:1232,1317,2382`; BE `GoodsCategoryServiceImpl.java:432`, `GoodsServiceImpl.java:681`, `GoodsAttributeServiceImpl.java:720` | FE + BE + DB | D34 (= V84-Q17) |
| Q19 (BA-84:44) | Lô trống chọn từ Danh mục đầy đủ, chỉ ràng buộc loại hàng (`bb-kk:69,151`) | **Khớp** — `DOC_TYPE_FIELD` 23797 (sửa 15/12); `DocStocktakeRowLotGuard.java:99-110`; commit `a3e836bb9`, `ccdce293f`, `1e14bb7a6` | — (verify E2E) | D23 (verify) |
| Q20 (BA-84:45, 99) | Thẻ lô: Thủ kho = user chức vụ Thủ kho ở Phân quyền kho, kế thừa xuống Ngăn/Lô, liệt kê tất cả (`the-lo-hang:38`) | **Lệch** — `LotCardKeeperResolver.java:102-120` dùng `SYNC_POSITION.SIGN_ROLE`, không đọc `WAREHOUSE_PERMISSION`, không nối danh sách | BE | D30 (= V84-Q20) |
| Q21 (BA-84:46, 100) | Thẻ lô CLKK: số QĐ xử lý cho mọi lô, kể cả 19 lô cũ (`the-lo-hang:32`) | **Lệch** — `LotCardRepository.java:42` lấy `DECISION_NO` của BB nhập đầy kho, không suy từ mã nhánh | BE (+DB) | D29 (= V84-Q21) |
| Q22 (BA-84:47, 101) | (a) chỉ xét lá, lá trống để trống; (b) giữ dấu `:` (`the-lo-hang:48` — còn câu "không có `:`" mâu thuẫn (b)) | (a) **Lệch** — `LotCardAssembler.java:235-236` lấy tên hàng khi mô tả trống. (b) **Khớp** — FE `lot-card-print-dialog.component.html:33` | BE | D31 (= V84-Q22) |
| Q23 (BA-84:48) | QHNS nhập tay ≤20, thẻ cũ để trống; In sổ lấy QHNS Điểm kho/Chi cục (`the-kho:114,143`) | **Chưa có** — `STOCK_CARD` không có cột; `BinCardDto.java:144` lấy QHNS Chi cục của người đăng nhập | DB (migration) + BE + FE | D25 (= V84-Q23) |
| Q24 (BA-84:49, 102) | Thẻ mới theo Nguyên tắc sinh số; thẻ cũ giữ số (`the-kho:115,173`; `the-kiem-ke:191`) | **Lệch** — hard-code `BinCardSummarizer.java:74,310`, `StockCardServiceImpl.java:86,151,377`; DB `CT-THE-KK` NUMBERING_RULE null | BE + DB | D28 (= V84-Q24) |
| Q25 (BA-84:50) | Số tờ theo trang in thực tế, áp cả In sổ (`the-kho:136`) | **Lệch** — `BinCardPrintData.java:110` `SO_TO="01"`; `StockCardDocumentService.java:224` `SO_TRANG="01"` | BE | D32 (= V84-Q25) |
| Q26 (BA-84:51) | Thẻ KK ghi chú từng dòng ≤500, chỉ sửa ở Dự thảo (`the-kiem-ke:84` — chưa ghi "chỉ sửa ở Dự thảo") | **Chưa có** — không có ô/cột; `StockCardDocumentService.java:255` `R_GHI_CHU=""` | DB (migration) + BE + FE | D33 (= V84-Q26) |
| Q27 (BA-84:52, 103) | Thống nhất "TỔ TRƯỞNG" cho mọi thẻ, kể cả thẻ đã ký (`the-kiem-ke:162`) | **Lệch** — nhãn cũ ở `stock-card.const.ts:89`, `stock-card-signer-plan-dialog.component.ts:22`, BPMN `stock-card-approval-v1.bpmn20.xml`; giữ mã vai `TKK_TRUONG_BAN_KIEM_KE` | FE + BE + mẫu | D27 (= V84-Q27) |
| Q29 (BA-84:53, 104) | Giữ như hiện tại, thuộc QLCL (BA-84:53; không có dòng md QLNH) | **Khớp** — Thẻ kho "Ký hiệu" tự ghép (`BinCardPrintData.java:113`); không có ô nhập hậu tố | — | PM-2013 (đóng phía QLNH) |
| B4 (BA-84:54) | Câu chính thức "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký." (`bb-kk:60,152`) | **Lệch** — câu chỉ có ở luật 14164 (lưới trống); thiếu/dư vai báo câu luật 10875–10878 hoặc `teamRoleDuplicate` (`messages_vi.properties:408`) | DB | V84-B4 |
| B6 (BA-84:55, 105) | "Ngày của việc" nhóm Việc đang chờ duyệt = Ngày gửi duyệt (`tong-quan:371,374`; BA ghi `:369`) | **Lệch** — `MyWorkServiceImpl.java:137-162` dùng `assignedAt` (sắp xếp `:143`, `actionAt :162`); `MyWorkExcelExporter.java:86`; đây là hướng của `a2facd563` (09/12) | BE | V84-B6 |
| B8 (BA-84:56) | Bổ sung md luật "Mã bộ phận trùng trong file thì báo lỗi, không nhập" (`nhvk:97`) | **Cần xác nhận** — FE `grid-import-child.util.ts:160-189` đã chặn (khoá Serial TB + Mã BP); BE `DocGridImportService` không kiểm | BE (tuỳ BA) | V84-B8 |
| B9 (BA-84:57) | TBNH thêm Số hợp đồng + Ngày ký HĐ (`tbnh:29-30`) | **Chưa có** — `DOC_TYPE_FIELD` doc_type 570 không có field hợp đồng | DB (+FE) | A70 (= V84-B9) |
| B10 (BA-84:58, 106) | Thẻ lô tách 2 cột Ngăn + Lô; nhãn "Số văn bản" (`the-lo-hang:24`) | **Chưa có** (FE) — BE `LotCardDto.java:33-34` đã tách; FE `lot-card-list.const.ts:33` gộp 1 cột; nhãn `vi.json:7273` đã đúng | FE | A71 (= V84-B10) |

Đếm mục 3b: **Khớp 7** (Q10, B5, B1, Q9, Q13, Q19, Q29) · **Lệch / Chưa có 23** (= 20 Cần sửa + 3 Yêu cầu mới của RS-A; Q22 tính 1 câu, xếp Lệch) · **Cần xác nhận 4** (Q3, Q14, Q17, B8) = **34**.

**LEAD chốt theo md / BA-84 (không hỏi lại BA):**
- **Q2:** sửa bằng cờ có sẵn `externalApprovalDateFutureAllowed` (bật cho LNK qua chính sách), không viết luồng mới.
- **Q1:** không cần sửa `quy-uoc:205` (BA chốt hiện ở cả hai nơi); D38 đóng phần docs.
- **Q8:** chỉ áp PNK; PXK/PHH giữ theo mẫu in của chúng (BA-84:94).

## 3c. Vòng 86 + 87 + phản hồi BA-84 bổ sung + tong-quan (mốc docs `612fe7ce0` → `72eb0f0ec`, T-402)

Phạm vi T-402: commit `1140feb50` (vòng 86), `79818d383` (vòng 87), `9c21ea8ef` (tong-quan:213, :601), `766f06a07` (BA-84 mục C1). Vòng 88, 89 do việc khác. Đường dẫn code rút gọn: `WS` = `fe-angular/projects/dtnn/src/app/features/document-dynamic/pages/dynamic-document-workspace/dynamic-document-workspace.component.ts` · `DLG` = `…/document-dynamic/components/document-print-preview-dialog/document-print-preview-dialog.component.ts` · `RENDER` = `backend/config-engine-service/…/configengine/service/impl/DocTemplateRenderServiceImpl.java` · `TREE` = `…/DocDecisionTreeService.java` · `SCOPE` = `…/DocBranchUserScope.java`. Chỉ đọc code + SELECT DEV 16/12, chưa chạy E2E. Phần tôi tự kiểm lại: `DLG:312`, `WS:14312`, `document-list.component.ts:2033`, `my-work-preview.service.ts:100` có `downloadAlways`. Các dòng còn lại lấy từ kết quả đọc code, chưa kiểm lại từng dòng.

| Ý | Luật docs | Kết luận code | Sửa ở đâu | Task |
|---|---|---|---|---|
| V86-R01 (Q&A vòng 86; `bang-ke-can-hang:160`) | Bản in BKCH: *Đơn vị* = Chi cục của nhánh, như PNK và LNK | **Khớp** (DB, chưa in thử) — DEV `DOC_TEMPLATE_FIELD` BKCH `${ORG_UNIT}` = `OPTION_LABEL(PW_BRANCH)` đi ngược cây `WAREHOUSE` từ kho đã chọn lên `WH_LEVEL='BRANCH'`; LNK dùng `OPTION_LABEL(NH_BRANCH_OF_DOC)`; không lấy từ `ORG_UNIT_ID` người tạo. Chưa kiểm PNK, và mẫu docx không nằm trong code | — (verify bản in) | D52 (verify) |
| V86-T01a (`bang-ke-can-hang:26`) | *Ngày ký QĐ* nhánh ĐCNB theo văn bản gốc cây (QĐ điều chuyển nội bộ Chi cục / QĐ cấp Cục) | **Cần xác nhận** — FE `import-tree-branch-nodes.ts:292-313` `assignDecisionNo` ưu tiên QĐ giao NV → công văn mở nhánh → văn bản phụ; không có nhánh riêng cho ĐCNB. DEV `DOC_TYPE_FIELD` BKCH `DECISION_SIGN_DATE` lấy ngày của văn bản có `DOC_NO = :DECISION_NO`; nguồn `DECISION_NO` gồm QĐ giao NV, QĐ điều chuyển nội bộ Chi cục, QĐ kiểm kê, CV cấp Chi cục, không ép gốc cây. 8 dòng mẫu DEV có `DOC_HEADER.DECISION_NO` NULL nên chưa đối chiếu được ngày | DB/FE (sau E2E) | D53 (verify) |
| V86-T01b (`bang-ke-can-hang:70`) | Số hợp đồng nhánh ĐCNB: HĐ vận chuyển gắn số QĐ điều chuyển (gốc cây) vẫn hiện | **Khớp** — DEV `DOC_TYPE_FIELD` BKCH `CONTRACT_NO` đi từ `:DECISION_NO` lên gốc cây (`CONNECT BY PRIOR PNO=DNO`), ĐCNB/ĐCGCC lọc `CONTRACT_TYPE='VAN_CHUYEN'` | — | — |
| V86-R03 / V87-R03 | Đơn vị bản in BKCH = Chi cục của nhánh (BA ghi hỏi 2 lần) | Trùng V86-R01 | — | D52 |
| V87-R01 (`quan-ly-van-ban:283`) | *Tải file (Word)* chỉ ở Dự thảo (popup Chi tiết) và Đã duyệt; Chờ duyệt, Từ chối, Đã hủy chỉ Xem | **Lệch** — `downloadAlways: true` (`WS:14312`; `document-list.component.ts:2033`, `my-work-preview.service.ts:100` với `direction=IMPORT`) làm `DLG:312` `canDownload` bật ở mọi trạng thái. Comment/spec ghi luật cũ "SaCTM Q-17.1 09/12" (`dynamic-document-workspace-preview-mode.spec.ts:49-53`). Nhánh `exportPrintOnlyPreviewData` `WS:14330-14355` cũng hiện Tải file mọi trạng thái | FE | D49 |
| V87-R01 (định dạng) | "Tải file" tải Word (`.docx`) | **Lệch** — nút "Tải file" (`DLG:185-199`, `handleDownload` `DLG:576-580`) tải blob PDF đang xem; docx chỉ có nút phụ "Tải file Word" `DLG:161-171` → `GET /{id}/draft-word` (`DocHeaderController.java:539-546`), chỉ hiện khi Dự thảo + ký ngoài | FE + BE | D49 |
| V87-R02a (`quan-ly-van-ban:285`) | Bản Word tải lên là bản gửi QLVB khi Gửi duyệt | **Khớp** — `RENDER:960-979` `renderAndStore`, `RENDER:1044-1062` `draftWordForSubmit`. Chưa kiểm bước đẩy sang QLVB có dùng đúng bản này | — | — |
| V87-R02b | Xem văn bản hiển thị bản tải lên ở Dự thảo; Chờ duyệt / Từ chối / Đã hủy | **Khớp** (Dự thảo `RENDER:316-322,1013-1041`); Chờ duyệt, Từ chối, Đã hủy [Inference] lấy bản đóng băng sau Gửi duyệt (`RENDER:470-491`), chưa có nhánh tường minh cho Đã hủy | — (verify E2E) | D54 (verify) |
| V87-R02c | Đã duyệt: Xem · In · Tải file dùng bản QLVB trả về, không dùng bản tải lên | **Lệch một phần** — Xem/In khớp: callback ghi `CURRENT_FILE_KEY` (`DocExtSignCallbackService.java:222,260`), `RENDER:480-492` ưu tiên khoá này. Tải file lại tải PDF Xem, chưa có đường tải Word do QLVB trả về cho popup (`/draft-word` chỉ cho Dự thảo `RENDER:1147`) | BE + FE | D50 |
| V87-R02d (`quan-ly-van-ban:284`) | Nút *Tải lên* chỉ ở Dự thảo; khi còn Dự thảo có thể tải lại hoặc **gỡ** | **Lệch** — Tải lên chỉ Dự thảo khớp (BE `requireDraftForWord` `RENDER:1147-1151`); chưa có chức năng gỡ ở FE và BE, chỉ đè bản mới `addDraftWordVersion` `RENDER:1114` | BE + FE | D51 |
| V87-T02 (`qd-nhap-hang:145`, `quy-uoc-ql-nk:366`) | Popup Xem văn bản ở màn cây tiến trình chỉ có nút Đóng, không In / Tải file | **Chưa xác định** — không thấy `process-tree` mở `DocumentPrintPreviewDialog` với cờ "chỉ Đóng"; nếu dùng popup chung thì Tải file + In hiện theo `downloadAlways` / `approved` (`DLG:201-212`), tức Lệch | FE (sau xác minh) | D55 (verify) |
| V87-T03 (BA-84 Q3, Q22) | Ghi chú cập nhật: Q3 node Chi cục ĐCNB = Đơn vị ban hành của QĐ điều chuyển nội bộ Chi cục (`tong-quan:403`); Q22a đã chốt ở vòng 80 R01 (`the-lo-hang:48`) | Docs thuần. Q3: `TREE:1621-1656` `branchOfIssuer` chỉ trả Chi cục ban hành khi lưới có ít nhất 1 điểm kho thuộc Chi cục đó, ngược lại rơi về điểm kho đầu tiên (`TREE:1649-1655`, chỉ cho `selfBranchKinds` `:1641`) → **lệch nhẹ** so với "= Đơn vị ban hành" vô điều kiện. Q22a: code vẫn lệch như 3b (D31) | BE (nếu BA chốt) | D9 + D48 (gồm ca này); hỏi Q3.2 |
| C1 BA-84 + `tong-quan:213, :601` (9c21ea8ef, 766f06a07) | Bấm ⊕ node Chi cục / Bắt đầu / ⊕ node chứng từ / Kết thúc do phân quyền thao tác kho quyết định, không theo nhãn cấp Cục/Chi cục | **Khớp** — `SCOPE:41-42,85,154-156,173-178,292-293` đọc `WAREHOUSE_PERMISSION` (`CAN_VIEW=1`, `STATUS=1`), không đọc `ORG_UNIT`; grant chỉ ở kho Cục không tính (`SCOPE:90-93,131-132`); `TREE:454-486` `applyUserScope` đánh `viewOnly`; FE `import-tree-branch-extras.ts:166-180,235` chỉ theo `viewOnly` do BE trả. Chưa kiểm cờ `IMPORT_BRANCH_RULE` (`BRANCH_ACTION_OWN_UNIT_ONLY`, `BRANCH_VIEW_OWN_UNIT_ONLY`) trên DEV | — (verify DEV nếu anh yêu cầu) | — |
| `quy-uoc-ql-nk:366` (Tải file theo loại) | In · Tải file ở chứng từ Đã duyệt; chứng từ nhập hàng tải PDF, văn bản Căn cứ quản lý hàng tải Word | **Lệch** cùng nguyên nhân V87-R01: `downloadAlways` bật Tải file cả khi chưa Đã duyệt | FE | D49 |

Đếm 3c: **Khớp 5** (V86-T01b, V87-R02a, V87-R02b, C1, V86-R01 phần DB) · **Lệch 6** (V87-R01 ×2, V87-R02c, V87-R02d, V87-T03, `quy-uoc:366`) · **Cần xác nhận / chưa xác định 2** (V86-T01a, V87-T02). Việc mới: D49–D55 (7 mã).
## 3d. Vòng 88 + 89 + quyền thao tác node (mốc docs `612fe7ce0` → `72eb0f0ec`, T-403)

Phạm vi T-403: commit `8e915df78` (vòng 88), `07d44f784` (vòng 89), `766f06a07` (làm rõ quyền thao tác). Vòng 86, 87, `9c21ea8ef` và dòng C1 nằm ở **mục 3c** (T-402); mục này chỉ bổ sung bằng chứng cho C1. Số dòng docs là số dòng ở `72eb0f0ec`. Chỉ đọc code (BE, FE nhánh `thuongtd6/feat/update-qlnh`) và SELECT DB DEV ngày 16/12; không E2E, không kiểm SIT. Phần tôi tự kiểm lại: DB `AP_DOMAIN IMPORT_BRANCH_RULE`, `SOURCE_REF` của 5579/31575/32232/34088/34461 (INSTR kind). Các dòng code còn lại lấy từ kết quả đọc code, chưa kiểm lại từng dòng.

| Ý | Luật docs | Kết luận code | Sửa ở đâu | Task |
|---|---|---|---|---|
| V88-R01 (`8e915df78`; `tong-quan:601`) | Chỉ phạm vi **xem** kế thừa theo cây kho; quyền thao tác áp đúng thiết lập ở Quản trị hệ thống, quyền ở nút Cục **không** tự kế thừa xuống Chi cục | **Khớp** — `DocBranchUserScope.canOperate :154-156` tính Chi cục tổ tiên của kho được cấp quyền (`DocBranchScope.java:172-185`); kho Cục không có tổ tiên `WH_LEVEL=BRANCH` nên bị loại (`DocBranchUserScope.java:61-63`); `canView :158-166` mới kế thừa theo kho cha. Test: `DocBranchUserScopeTest.permissionAtTheCucLevelNeverOperatesOnAChiCuc` (:137), `chiCucOperatorOperatesOwnBranchOnly` (:123), `permissionOnADeeperWarehouseCountsAsBelongingToTheChiCuc` (:129); FE `import-tree.store.phase-c.spec.ts:147-166`. Lưu ý: "quyền thao tác" ở code là cờ `CAN_VIEW` (cờ Tác động đã bỏ 11/12, `DocBranchUserScope.java:90-92`) | — (E2E verify) | D58 (verify); SA Q88-SA |
| V88-R02 (`8e915df78`; `bien-ban-giao-nhan:7`) | BBGN Vật tư cũng không có cột serial / quy cách thiết bị; serial tra ở NHVK | **Khớp (DB, chưa E2E)** — SELECT DEV 16/12 (người duyệt T-401 tự chạy): `DOC_TYPE_FIELD` BBGN nhập (doc_type 403, `STATUS=1`) không có `FIELD_KEY`/nhãn serial; chỉ có `PACKING_SPEC` "Quy cách, đóng gói" và `GOODS_MARKING_SPEC` "Ký hiệu / quy cách hàng" ở vùng đầu form (`GRID_KEY` NULL), không phải cột lưới thiết bị. Chưa mở form BBGN Vật tư để xác nhận | — (E2E) | D57 (verify E2E) |
| C1 (`766f06a07`; BA-84 mục "Làm rõ bổ sung", C1; `tong-quan:213,601`) | Bấm ⊕ / Bắt đầu / Kết thúc do phân quyền quyết định, không theo nhãn cấp | **Khớp** (bổ sung cho dòng C1 ở 3c) — DB DEV `AP_DOMAIN IMPORT_BRANCH_RULE`: `BRANCH_ACTION_OWN_UNIT_ONLY=IMPORT`, `BRANCH_VIEW_OWN_UNIT_ONLY=IMPORT`, `DECISION_ISSUER_OWN_UNIT_ONLY=IMPORT`, cả ba `STATUS=1` (SELECT 16/12). Chặn thao tác chỉ chạy khi luật này bật (`DocBranchUserScope.java:70-72,174,182`); gọi từ `DocHeaderExecutionFlow.java:163,170,202,217` và `DocDecisionBranchGuard.java:145,157`. FE chỉ đọc cờ BE `viewOnly` (`process-tree.dto.ts:287`) | — | D58 (verify) |
| V89-R01 (`07d44f784`; `phieu-nhap-kho:82,83`, `bao-cao-ket-qua:24`, `tong-quan:559,566`) | ĐCNB **Vật tư** như LT · Muối: Số QĐ / Ngày ký QĐ của PNK, LNK và *Số QĐ cấp thực hiện* của Báo cáo kết quả theo **gốc cây** (trong 1 Chi cục → QĐ ĐCNB Chi cục; giữa các Chi cục → QĐ cấp Cục); bỏ ngoại lệ Vật tư theo QĐ giao NV | **Lệch** — DEV `DOC_TYPE_FIELD.SOURCE_REF` ô `DECISION_NO`: PNK 34088, LNK 32232, BBĐC 34461, BKPNK 31575 có cả kind "QĐ điều chuyển nội bộ Chi cục" và "giữa các Chi cục"; **Báo cáo kết quả (doc_type 310) ID 5579 không có "giữa các Chi cục"**. Cả 5 ô còn liệt kê "giao nhiệm vụ" và không rẽ theo loại hàng. FE `import-tree-branch-nodes.ts:292-313` `assignDecisionNo` chọn QĐ giao NV trước. BE `DocDecisionTreeService.java:1062-1065` còn comment "VT ĐCNB trong 1 Chi cục: QĐ ĐCNB Chi cục là gốc, QĐ giao NV mở nhánh" (luật cũ) | DB (5579) + FE (`assignDecisionNo`) + BE (đọc `branchKinds.opening` cho Vật tư ĐCNB) | D56 |
| V89-T01 (`07d44f784`; `lenh-nhap-kho:72`, `phieu-nhap-kho:84`) | Số hợp đồng ở nhánh ĐCNB: HĐ vận chuyển gắn số QĐ điều chuyển (gốc cây) vẫn hiện, bỏ vế "có QĐ giao NV thì" | **Khớp** — SQL hợp đồng LNK 32234 và PNK 34093 lọc `METHOD IN ('NHAP_DCNB','NHAP_DCGCC')`, `CONTRACT_TYPE='VAN_CHUYEN'`, nối chuỗi `DECISION_NO` lên cha; không có điều kiện "có QĐ giao NV" | — | — |
| V89-T02 (`07d44f784`; `phieu-nhap-kho:36`) | PNK *Ngày ký QĐ* nhánh ĐCNB theo gốc cây | **Chưa rõ** — PNK 34090 và LNK 32233 lấy ngày theo `:DECISION_NO`, nên đúng hay sai phụ thuộc ô Số QĐ (V89-R01) | — | D56 (gồm), D53 |

Đếm 3d: **Khớp 4** (V88-R01, C1 bổ sung, V89-T01, V88-R02 phần DB) · **Lệch 1** (V89-R01) · **Chưa rõ 1** (V89-T02). Việc mới: D56–D58.

**Điều chỉnh dòng Q4 ở mục 3b:** báo cáo ngày 16/12 ghi PNK 34088, LNK 32232, BBĐC 34461 thiếu kind "QĐ điều chuyển giữa các Chi cục". SELECT DEV lại: cả ba đã có kind đó. [Inference] chưa rõ do ai đổi và lúc nào; D10 phải SELECT lại trước khi viết script. Phần thiếu thật là ID 5579.

**Điểm lệch với mục 3c cần anh chốt:** dòng V87-R01 ở 3c kết luận Lệch (D49) vì `downloadAlways` bật Tải file ở mọi trạng thái cho chứng từ nhập hàng. Nhưng `quy-uoc-ql-nk:132-136,203-206` ghi Tải file ở cả Dự thảo, Chờ duyệt, Đã duyệt và Đã hủy của chứng từ, còn `quan-ly-van-ban:283` nói riêng về văn bản Căn cứ quản lý hàng. Màn danh sách QLVB còn mục "Xuất PDF" (`document-management-list.component.ts:69,139,330`; `vi.json:7114`). [Inference] D49 có thể đang áp luật của QLVB lên màn chứng từ; cần xem popup nào dùng chung trước khi sửa (Q87-SA). **→ Đã chốt theo docs 17/12 (mục 3e): đúng là áp nhầm; D49 chỉ còn QLVB + màn QĐ/công văn.**

## 3e. Rà lại câu hỏi QA theo docs (mốc `612fe7ce0` → `3c3404c57`, 17/12/2026, LEAD)

Nguồn: BA-84 (đọc hết) + md mốc `3c3404c57` (gồm vòng 90 `ba-review-261216-1615-…`, vòng 91 `ba-review-261216-1644-…`, BA merge sáng 17/12). Chi tiết từng câu: mục 3e.1 (đóng) và 3e.2 (dev tự quyết) bên dưới — đã bỏ khỏi file QA ngày 17/12.

| Nhóm | Số câu | Mã | Hệ quả |
|---|---|---|---|
| Đóng theo docs | 14 | Q2.1 (lnk:77) · Q2.2 (quy-uoc:86) · Q3.1, Q3.2 (tong-quan:403) · Q8.1 (BA-84:26, 94) · Q9.1 (bkch:75) · Q21.1 (the-lo-hang:32) · B4.1 (bb-kk:152) · Q20.2 (tong-quan:139) · Q10-SA (bkch:79) · Q14-SA (BA-84:41) · Q15-SA · Q27-SA · Q87-SA (quy-uoc:132-136, 203-206, 366) | Phát sinh việc: D5, D21 thành Bug; D60 (Q20.2); D62 (Q8.1); Q3.2 gộp D9 + D48; D49, D55 đổi phạm vi |
| Dev tự quyết | 6 | Q20.1 · Q24.1 · B8.1 · B9.1 · Q3-SA · B6.1 | V84-B8, D9 + D48 lên B.2 |
| BA đã chốt, md chưa sửa — **không gửi BA** (anh chốt 17/12 11:34) | 3 | Q22.1 (the-lo-hang:48 đuôi dòng) · Q26.1 (the-kiem-ke:84) · DL1 (số dòng trích lệch) | Dev làm theo BA-84; không chặn |
| Còn gửi BA | 10 | Chặn: Q11-SA (D15) · CAT-SA (Thẻ lô DEV) · Q19.1 (D23) · Q20.3 (D30) · Q88-SA (D58). Không chặn: Q16.1 · Q17.1 · Q5.1 · Q23.1 · Q28 | Câu đã thu hẹp về vế docs chưa nói |

**Docs chỉ ra lệch so với đề xuất cũ của dev (đã xử lý):**
- **Q23.1 vế 2:** the-kiem-ke:69 đã có ô Mã QHNS cho Thẻ KK (đề xuất cũ "không thêm ô" sai). Nhóm 3 xác nhận Thẻ KK đang thiếu ô (BE `StockCardServiceImpl.java:857` ghi đè QHNS Chi cục) ⇒ LEAD OK mở rộng D25 trong T-427, dùng lại cột `STOCK_CARD.BUDGET_REL_CODE`.
- **Q5.1 vế 2:** bbdc:8 + quy-uoc:155 giữ câu riêng ĐCNB "Điểm kho đi chưa có người có vai trò ký X"; code chỉ có `signerNoHolder` chung (`DocSignerPlanService.java:445`) ⇒ D61.
- **Q88-SA:** vòng 88 R01 (tong-quan:601) — Phân quyền kho chỉ cấp phạm vi xem, quyền thao tác theo Quản trị hệ thống; code dùng `CAN_VIEW` ⇒ [Inference] có thể lệch, chờ BA chỉ rõ thiết lập.

**Việc mới từ vòng 90–91 (chưa có trong lô):** D59 (QĐ xử lý Đã duyệt không hủy được; bị thay ⇒ đảo + ghi lại theo mốc duyệt bản thay thế — quy-uoc:123, the-kho:39, the-kiem-ke:99, 123, 143), D63 (rà code các sửa T01–T07 vòng 90, T02–T03 vòng 91). Ghi ở `task-ton-dong-261216.md` mục (A).

### 3e.1. 14 câu đóng theo docs / BA-84 (chuyển ra khỏi file QA 17/12 theo yêu cầu anh)

| Mã | Kết luận | Căn cứ docs | Việc dev phát sinh |
|---|---|---|---|
| Q2.1 | Ô *Có giá trị đến hết ngày* của LNK **bắt buộc** ⇒ không có ca để trống | lnk:77 | Không |
| Q2.2 | Mốc tính tồn = thời điểm cập nhật kết quả vào hệ thống (có giờ, không ghi lùi), không theo Ngày ký | quy-uoc:86 | Không (D19 đã làm đúng) |
| Q3.1 | Câu "chỉ áp cho nhánh mở mới, không chuyển dữ liệu nhánh đang chạy dở (BA chốt 15/12)" đã có trong md | tong-quan:403 | Không |
| Q3.2 | Node Chi cục ĐCNB LT·Muối trong 1 Chi cục = *Đơn vị ban hành* của QĐ điều chuyển nội bộ Chi cục — làm đúng chữ md, không rơi về Chi cục của điểm kho đầu tiên | tong-quan:403 (vòng 80 R02); BA-84:21 (vòng 87 T03) | **Có** — gộp vào D9 + D48 (sửa `branchOfIssuer`) |
| Q8.1 | Nợ/Có theo mẫu in: mẫu PNK C20a-HD không có ⇒ Xem / In / báo cáo đều không hiện, kể cả phiếu cũ | BA-84:26, 94; pnk:92, 210 | **Có (nhỏ)** — dev tự tra báo cáo Jasper nào còn cột Nợ/Có của PNK (D62) |
| Q9.1 | BKCH ký ngoài: mọi ca sai ngày (trước Ngày lập hoặc sau hôm nay) báo **một câu** "Ngày ký phải lớn hơn hoặc bằng Ngày lập." — hệ thống đang khớp docs | bkch:75 | Không |
| Q21.1 | Số văn bản mở nhánh Thẻ lô CLKK = số QĐ xử lý chênh lệch (văn bản mở phần nhập hàng, vòng 71), suy từ mã nhánh, áp mọi lô kể cả bản cũ | the-lo-hang:32; tong-quan:140 | Không (D29 đã làm đúng) |
| B4.1 | "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký" — **vi phạm** (thiếu, dư, trống) đều chặn với cùng câu | bb-kk:152 | Không (B4 đã làm đúng) |
| Q20.2 | ĐCNB gồm **cả ca giữa các Chi cục** ⇒ quy tắc Thủ kho theo Phân quyền kho của ĐCNB LT·Muối áp cả nhánh `NHAP_LTM_DCGCC` | tong-quan:139; the-lo-hang:33, 38 | **Có** — Bug D60 (code T-391 đang giữ quy tắc chung cho DCGCC) |
| Q10-SA | BKCH hình thức khác trình trong hệ thống, ô Giám sát nhập tay ⇒ chân *Giám sát* **bị bỏ qua** như *Người giao*, chuỗi chỉ còn Thủ kho | bkch:79 (vòng 77 R06 + BA chốt 15/12) | **Có** — D5 đổi thành Bug (luồng duyệt chưa bỏ qua chân GIÁM SÁT, 400 ở 38233/38234) |
| Q14-SA | Nghiệp vụ đã chốt: chỉ nạp dòng tồn khớp **cả cặp** (điểm kho × tên hàng). Cách đưa QĐ vào lọc lưới 1196 là việc kỹ thuật của dev | BA-84:41; qdnh:164; bb-kk:69 | **Có** — D21 đổi thành Bug dev (thêm `DOC_TYPE_GRID_PARAM` hoặc BE suy QĐ từ nhánh) |
| Q15-SA | Cảnh báo không chặn lưu đã chốt; API `DocHeaderDto.warning` (BE `487a66c15`, FE `42ae2ef9`) đã vào `main` | BA-84:42; qlvb:184 | Không |
| Q27-SA | BA chốt nhãn "TỔ TRƯỞNG" cho mọi thẻ; mã vai `TKK_TRUONG_BAN_KIEM_KE` là chi tiết nội bộ, giữ nguyên | BA-84:52, 103; the-kiem-ke:162 | Không (D27 trong T-392) |
| Q87-SA | Docs đã tách hai loại, **không dùng chung luật**: **chứng từ nhập hàng** tải **PDF**, Tải file ở ⋮ Dự thảo · Chờ duyệt · Đã duyệt · Đã hủy (quy-uoc:132-136, 203-206), popup Xem văn bản Tải file · In · Đóng; **Căn cứ quản lý hàng + màn QĐ/công văn** dùng bản QLVB trả về, Tải file **Word** chỉ Dự thảo + Đã duyệt (nguồn *ke-hoach*: Tải file PDF · Đóng) | quy-uoc:132-136, 203-206, 366; qdnh:145; qlvb:283-285 (vòng 87 R01, 90 R02, 91 T02-T03) | **Có** — D49 thu về QLVB + màn QĐ (không đụng chứng từ), D55 đổi kỳ vọng (xem task-ton-dong) |

### 3e.2. 5 câu dev tự quyết — docs đã có hướng, chỉ thiếu chi tiết kỹ thuật

| Mã | Hướng dev chọn | Căn cứ docs | Ghi chú |
|---|---|---|---|
| Q20.1 | "User có chức vụ Thủ kho" = vai ký Thủ kho (`sync_position`) của user được gán kho trên màn Phân quyền kho | the-lo-hang:38 | D30 đã làm theo |
| Q24.1 | Mã `TK` / `TKK` của docs ứng với `CT-THE-NK` / `CT-THE-KK` trong DB; quy tắc số là **cấu hình** ở Danh sách chứng từ (không phải câu nghiệp vụ) — dev seed rule `CT-THE-KK` theo mẫu `CT-THE-NK`, admin đổi được | the-kho:115, 173; the-kiem-ke:191; BA-84:49, 102 | D28 trong T-392 |
| B8.1 | Luật "Mã bộ phận trùng trong file → báo lỗi" đã có. Kiểu 3 lặp thiết bị theo từng bộ phận nên "trùng" hiểu theo cặp (Serial thiết bị + Mã bộ phận); giữ câu báo hiện tại; thêm chặn ở BE | nhvk:96-97; BA-84:56 | [Inference] cách hiểu "theo cặp" suy từ cấu trúc file kiểu 3. V84-B8 chuyển lên B.2 |
| B9.1 | Số hợp đồng TBNH: nguồn = hợp đồng của nhánh, không bắt buộc; Ngày ký HĐ tự điền khóa; docs chỉ nêu ở form ⇒ không thêm vào danh sách / bản in | tbnh:29-30 | A70 đã làm theo |
| Q3-SA | "Chỉ áp nhánh mở mới": giá trị node Chi cục tính lúc sinh nhánh; nhánh đang chạy giữ giá trị cũ, không migrate. Ca trong 1 Chi cục giá trị không đổi (BA-84:21) | tong-quan:403; BA-84:21 | [Inference] cần kiểm node Chi cục có được lưu khi sinh nhánh không — làm trong D9 + D48 |
| B6.1 | Chứng từ bị Từ chối rồi gửi lại: "Ngày gửi duyệt" lấy ngày gửi của vòng hiện hành (việc đang chờ là của lần gửi mới) | tong-quan:371; BA-84:55, 105 | V84-B6 làm theo; bỏ khỏi file QA 17/12 |


## 4. Đối chiếu, gộp trùng
- **Mã task giữ mã cũ, kèm mã V84:** mỗi câu BA trả lời cho một task (C) cũ thì giữ mã D/A và ghi kèm (= V84-…). Ví dụ D19 (= V84-Q02), D9 + D48 (= V84-Q03), A70 (= V84-B9). Việc mới không có task cũ: V84-B4, V84-B6, V84-B7, V84-B8.
- **Q2 ↔ PM-2547 (`1533e3e31`):** commit PM-2547 đúng cho BKCH (Q9 khớp) nhưng giữ chặn LNK. Khi làm D19 (= V84-Q02) phải đổi kỳ vọng 2 test của PM-2547 cho LNK và giữ nguyên phần BKCH. Cần báo người làm PM-2547 trước (PM Q2-PM).
- **Q16 ↔ plan 09/12 #4/#18:** BA-84 bác hướng "QTK đơn vị đến đổi chân đơn vị đi" đã làm 09/12, nên D3 (= V84-Q16) là sửa ngược, không làm lại #4.
- **B6 ↔ `a2facd563`:** commit 09/12 chọn mốc "giao cho người đang giữ"; BA chốt Ngày gửi duyệt nên V84-B6 đảo hướng này. Người dùng/tester đã quen hành vi cũ.
- **Jira ↔ câu BA:** B1 = PM-2039 (đóng sau khi tester xác nhận). B8 = PM-2059. B4 = PM-2519. Q29 = PM-2013 (đóng phía QLNH, chuyển QLCL nếu cần).
- **Q22 tách a/b, tính 1 câu:** Q22b khớp ở FE; Q22a lệch ở BE → xếp Lệch. Docs `the-lo-hang:48` còn câu "không có `:`" mâu thuẫn Q22b — dev làm theo BA-84 Q22b, không gửi BA.
- **Hai cách đếm của đợt rà 16/12 (giải thích cho TK):** TK dùng nhóm KT/CN/MỚI/KXL/CHỜ, RS-A dùng Đã đáp ứng/Cần sửa/Yêu cầu mới/Cần xác nhận. "Đã đáp ứng 7" ≠ "KXL 3" vì Đã đáp ứng 7 = KXL 3 (B1, Q13, Q29) + KT 4 (Q9, Q10, Q19, B5 — khớp nhưng còn verify task cũ). Bản này chỉ dùng cách đếm của RS-A.
- **34 câu → task:** 28 câu có task V84 (gồm Q13 thuộc Đã đáp ứng nhưng vẫn lập task test khoá); 6 câu không lập task (B1, B5, Q9, Q10, Q19, Q29).
- **Số dòng BA trích lệch docs hiện tại:** B5 (`quy-uoc:120` → `:151`, `tong-quan:611` → `:612`), Q3 (`tong-quan:401` → nội dung ở `:139`), B6 (`tong-quan:369` → `:371`). Không ảnh hưởng nghiệp vụ, không gửi BA.
- **Task đã DONE ở lô 1/lô 2 không xuất hiện lại:** D1, D2, D4, D8, D14, D17, D22, D24, D26, D35–D37, D39–D42, D45, D47, V83-R01/R02/R03/R03a, V84-test, V85 (PL mục 2.2). V84-B7 chỉ làm phần danh sách/file xuất mà D8 (T-286) để lại; D38 (= V84-Q01) khác phạm vi D2 (T-308).

## 5. Kết luận và kế hoạch

**Số liệu:**
- **Mốc docs chốt:** `612fe7ce0` (gồm BA-84). Mốc trước: `9d74ec441` (14/12).
- **34 câu BA-84:** 7 Đã đáp ứng · 20 Cần sửa · 3 Yêu cầu mới · 4 Cần xác nhận.
- **28 task V84** (thay task (C) cũ, không trùng việc đã DONE):
  - Ưu tiên: 3 Cao (D19 = V84-Q02, D3 = V84-Q16, D9 + D48 = V84-Q03) · 13 TB · 12 Thấp.
  - Phân loại (PL): Bug 4 · Update 16 · New 3 · Verify 2 · BA-QA Confirmation 3.
  - Đặt ở `task-ton-dong-261216.md`: B.2 có 24 task (làm khi anh mở lô) · (A) có 1 task (D21 = V84-Q14, dev tự xác minh) · (C) có 3 task (V84-Q03, V84-Q17, V84-B8 chờ trả lời).
- **6 câu không lập task:** B1, B5, Q9, Q10, Q19, Q29. Còn verify gắn task cũ: D5, D13, D23, D4, PM-2039.
- **Câu hỏi còn mở:** BA 18 (6 Ưu tiên + 12 Còn lại) · SA 4 · tester 4 · PM 2. 34 câu vòng 84 đã đóng (BA-84 đã trả lời).
- **Hoàn thành thực sự (verify DEV đạt) trong 16/12:** 0 issue mới. Đợt này chỉ đọc code/DB, không có commit sửa và không có E2E.
- **Tồn từ 14–15/12 vẫn mở:** PM-2064 + T-248, PM-2521 (tester verify DEV); PM-2061 (chốt AC); D44 (chờ SA/BA); script (E) chờ DEV cài bản mới.

**Thứ tự ưu tiên đề xuất:**
1. **D19 (= V84-Q02)** đầu tiên: bật cờ `externalApprovalDateFutureAllowed` cho LNK, tắt luật 10816, sửa 2 test của PM-2547, giữ BKCH/PNK. Báo người làm PM-2547 trước khi đổi test.
2. D3 (= V84-Q16); D9 + D48 (= V84-Q03) chạy song song phần chờ BA/SA.
3. TB không chờ ai: D10 (= V84-Q04), D11 + D12 (= V84-Q06 + V84-Q08, cùng PNK), D15 (= V84-Q11), D16 (= V84-Q12), V84-B6, V84-B7, D38 (= V84-Q01), D30 (= V84-Q20), D29 (= V84-Q21), D21 (= V84-Q14).
4. TB có câu hỏi phụ: D25 (= V84-Q23), D28 (= V84-Q24).
5. Thấp: D6 (= V84-Q05), D31 (= V84-Q22), D32 (= V84-Q25), D33 (= V84-Q26), D27 (= V84-Q27), A71 (= V84-B10), V84-B4, A70 (= V84-B9), D20 (= V84-Q15), D7 (= V84-Q13).
6. Chờ BA: D34 (= V84-Q17), V84-B8.

**Làm tiếp được ngay (trong phạm vi đã giao):**
- D21 (= V84-Q14): đọc hết SQL lưới 1196 + E2E, không cần BA.
- E2E verify D5, D13, D23, D4 (FE `ecaf4615`) khi DEV đăng nhập được.
- Bộ câu hỏi BA đã viết (`qa-cau-hoi-261216.md`, 18 câu) để anh gửi.

**Cần anh xác nhận:**
- (a) Mở lô V84 và chọn task (đề xuất thứ tự ở trên); có tạo Jira không.
- (b) Gửi `qa-cau-hoi-261216.md` cho BA; gửi câu SA/tester/PM theo `cau-hoi-SA-tester-PM-261216.md`.
- (c) Ai báo người làm PM-2547 về việc đổi 2 test LNK (Q2-PM).
- (d) Mở Jira riêng cho T11-10 (BPMN CLKK, ngoài phạm vi QLNH) hay không.
- **Vòng 86 + 87 (T-402, mục 3c):** 7 việc mới D49–D55 (D49–D51 sửa code · D52–D55 verify) · câu hỏi BA mới Q3.2 → BA 19 · mốc docs 72eb0f0ec.
- **Vòng 88 + 89 + quyền thao tác (T-403, mục 3d):** 3 việc mới D56–D58 (D56 sửa code DB+FE+BE · D57–D58 verify) · câu mới SA Q87-SA, Q88-SA → SA 6 · không có câu BA mới · mốc docs 72eb0f0ec. Số liệu 3d: Khớp 4 · Lệch 1 · Chưa rõ 1 (V88-R02 phần DB đã SELECT khi duyệt).
- **Ảnh hưởng lô 3:** T-387 (D10) thiếu ID 5579 → gộp vào D56; T-390 cùng vùng FE với D49; T-394 chưa gồm các verify mới. Chi tiết ở đầu `task-ton-dong-261216.md`.
- **Mốc docs hiện hành:** `72eb0f0ec` (trước: `612fe7ce0`).

