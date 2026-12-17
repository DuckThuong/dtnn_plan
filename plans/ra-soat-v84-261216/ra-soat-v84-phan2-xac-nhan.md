# Rà phản hồi BA vòng 84 — phần 2: 26 câu (27 mục) xác nhận / docs đã cập nhật / BA đã quyết — T-375

Ngày 16/12/2026. Nguồn BA: `docs/business/docs/nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md` (15/12).
Chỉ đọc: không sửa code/docs/business/DB (git status `code/backend`, `code/fe-angular`, `docs/business` sạch lúc gộp). DB = DEV `dtnn_business`, chỉ SELECT; SIT không kiểm.
Nhãn: **[Đã xác minh]** đã đọc đúng dòng / truy vấn DB thật · **[Suy luận]** rút từ code, chưa chạy · **[Chưa xác minh]**.

Tệp này **gộp** 2 báo cáo chi tiết (giữ nguyên để tra cứu bằng chứng từng câu):
- Nhóm A (13 câu: B1, B4, B5, B7, B8, B9, B10, Q1, Q3, Q4, Q6, Q10, Q11): `ra-soat-v84-phan2-nhom-A.md` (T-378) — chi tiết mục 2, task T-A1…T-A12 mục 3.
- Nhóm B (14 câu: Q12, Q14, Q15, Q16, Q17, Q20, Q21, Q22a, Q23, Q24, Q25, Q26, Q27, Q29): `ra-soat-v84-phan2-nhom-B.md` (T-379) — task N1…N13 phần B.

Task cũ: D## / A## = `qlnh-14-12-2026/task-ton-dong-261214.md`; #n = `qlnh-9-12-2026/plan-qlnh-261207.md`.

Kiểm lại khi gộp (trưởng nhóm tự chạy) [Đã xác minh]: `BinCardPrintData.java:110` `SO_TO="01"`; `StockCardDocumentService.java:224` `SO_TRANG="01"`; `LotCardAssembler.java:236` lá trống mô tả ⇒ gán tên mặt hàng; DB `AP_DOMAIN TYPE='SERIAL_PROGRESS'` chỉ 3 mã (DangNhap/HoanThanh/HuyTheoPhieu, thiếu `KhongApDung`).

## (A) Báo cáo rà soát — 27 mục

| # | Câu | Docs (tệp:dòng) | Code / DB chính | Kết luận | Phân loại | Task đề xuất | Task cũ |
|---|---|---|---|---|---|---|---|
| 1 | B1 (PM-2039) | `nhk/nhap-hang-vao-kho.md:96` | `dynamic-document-workspace.component.ts:10329-10348`; `grid-import-child.util.ts:52-70`; DB `S04_SERIAL_PART` VISIBLE_WHEN `SERIAL_TYPE='3'` | **Khớp** | Không cần xử lý (verify) | T-A11 | PM-2039 |
| 2 | B4 | `chi-cuc-bb-kk.md:60,:152` | DB luật 14164 đúng câu chỉ khi lưới trống; 10875–10878 câu khác | **Lệch** | Update (DB) + BA-QA | T-A1 | — |
| 3 | B5 | `quy-uoc-ql-nk.md:151`, `0-thiet-ke-tong-quan.md:612` | Luật 14221/14222 `skipSubmitSigning`; `ApprovalEngine.java:148-150,206-208` | **Khớp** | Verify | T-A11 | T-288/D4 |
| 4 | B7 | `nhk/nhap-hang-vao-kho.md:114,:122` | `DocSerialProgress.java:56`; `AP_DOMAIN SERIAL_PROGRESS` thiếu `KhongApDung` | **Lệch** | Bug (DB seed) | T-A2 | — |
| 5 | B8 (PM-2059) | `nhk/nhap-hang-vao-kho.md:97` | FE `grid-import-child.util.ts:160-189` có; BE `DocGridImportService` không kiểm | **Cần xác nhận** | BA-QA (+Update BE) | T-A3 | — |
| 6 | B9 | `nhk/thong-bao-nhap-hang.md:29-30` | `DOC_TYPE_FIELD` doc_type 570 không có field hợp đồng | **Lệch** | New (DB) | T-A4 | A70 |
| 7 | B10 | `luu-kho/the-lo-hang.md:24` | BE `LotCardDto.java:33-34` đã tách; FE `lot-card-list.const.ts:33` gộp 1 cột | **Lệch** | Update (FE) | T-A5 | A71 |
| 8 | Q1 | `quy-uoc-ql-nk.md:205` | `DocHeaderServiceImpl.java:2754-2758` danh sách chỉ `canChangeSigner`; chi tiết `:2937` có | **Lệch** | Update (BE+FE) | T-A6 | D38, D2/T-308 |
| 9 | Q3 | `0-thiet-ke-tong-quan.md:139` (BA ghi :401) | `DocDecisionTreeService.java:1057-1109,1621-1656`; không có cờ nhánh mới/cũ | **Cần xác nhận** | BA-QA + Verify | T-A7 | D9+D48, A67-rà/T-307 |
| 10 | Q4 | `lenh-nhap-kho.md:27`, `phieu-nhap-kho.md:83`, `bang-ke-phieu-nhap-kho.md:20` | `SOURCE_REF` 34088/32232/34461/31575 thiếu kind QĐ điều chuyển giữa Chi cục | **Lệch** | Update (DB) | T-A8 | D10 |
| 11 | Q6 | `phieu-nhap-kho.md:92,:210-214` | `TEMPLATE_PATH` PNK còn mẫu cũ `pnk-261211.docx` | **Lệch** | Update (DB+mẫu in) | T-A9 | D11, A30, A69 |
| 12 | Q10 | `bang-ke-can-hang.md:79` | `SUPERVISOR_NAME` 32691 không luật; `SUPERVISOR_USER` 32692 REQUIRED chỉ ĐCNB/ĐCGCC + INTERNAL | **Khớp** | Verify | T-A11 | D5 |
| 13 | Q11 | `bien-ban-doi-chieu.md:155-156` | `UNIT_PRICE` 34460 gia quyền chỉ ĐCNB/ĐCGCC, không ROUND; `AMOUNT` 34463 | **Lệch** | Update (DB) | T-A10 | D15 |
| 14 | Q12 | `bien-ban-giao-nhan.md:97` | `gridUnitTotalText()` `dynamic-document-workspace.component.ts:13795-13817`; DB chỉ QDXH có `gridTotalsByUnit`, BBGN không | **Lệch** | Update | N1 | D16 |
| 15 | Q14 | `qd-nhap-hang.md:164`, `chi-cuc-bb-kk.md:69` | `DOC_TYPE_GRID` 1196 SOURCE_REF chưa thấy lọc theo tên hàng QĐ | **Cần xác nhận** | Verify | N13 | — |
| 16 | Q15 | `quan-ly-van-ban.md:184` | QDNH.STOCKTAKE_KIND chỉ REQUIRED (rule 13710); WARN chỉ log `DocFieldValidationService.java:947` | **Lệch** | New | N2 | — |
| 17 | Q16 | `phan-quyen-dieu-chuyen-noi-bo.md:57-58` | `DocSignerAdminService.java:68-79,255-264` cho QTK đi+đến | **Lệch** | Bug/Update | N3 | #4 (T25) |
| 18 | Q17 | `0-thiet-ke-tong-quan.md:33` | `vi.json:1232,:1317,:2382`; sheet `GoodsCategoryServiceImpl.java:432`…; menu `menu_item` [Chưa xác minh] | **Cần xác nhận** | BA-QA | N4 | — |
| 19 | Q20 | `the-lo-hang.md:38` | `LotCardKeeperResolver.java:102-120` không đọc Phân quyền kho, không nối danh sách | **Lệch** | Update | N5 | D30 |
| 20 | Q21 | `the-lo-hang.md:32` | `LotCardRepository.java:42` lấy `DECISION_NO` từ BB, không suy từ mã nhánh | **Lệch** | Update | N6 | D29 |
| 21 | Q22a | `the-lo-hang.md:48` | `LotCardAssembler.java:236` fallback tên mặt hàng | **Lệch** | Update | N7 | D31 |
| 22 | Q23 | `the-kho.md:114,:143` | `STOCK_CARD` không có cột QHNS; `BinCardDto.budgetRelCode` = QHNS Chi cục người đăng nhập | **Lệch** | Update | N8 | D25 |
| 23 | Q24 | `the-kho.md:115,:173`, `the-kiem-ke.md:191` | Hard-code `TK`/`TKK` `BinCardSummarizer.java:74`, `StockCardServiceImpl.java:86`; `CT-THE-KK` NUMBERING_RULE null | **Lệch** | Update | N9 | D28 |
| 24 | Q25 | `the-kho.md:136` | `BinCardPrintData.java:110`, `StockCardDocumentService.java:224` cứng "01" | **Lệch** | Update | N10 | D32 |
| 25 | Q26 | `the-kiem-ke.md:84` | Không ô/cột ghi chú dòng; `StockCardDocumentService.java:255` `R_GHI_CHU=""` | **Lệch** | Update | N11 | D33 |
| 26 | Q27 | `the-kiem-ke.md:162` | Nhãn "Trưởng ban kiểm kê" `stock-card.const.ts:89`, mẫu docx, BPMN | **Lệch** | Update | N12 | D27 |
| 27 | Q29 | BA: giữ hiện tại (QLCL) | `BinCardPrintData.java:113` "Ký hiệu" tự ghép | **Khớp** | Không cần xử lý | — | — |

**Tổng 27 mục:** Khớp **4** (B1, B5, Q10, Q29) · Lệch **19** (B4, B7, B9, B10, Q1, Q4, Q6, Q11, Q12, Q15, Q16, Q20, Q21, Q22a, Q23, Q24, Q25, Q26, Q27) · Cần xác nhận **4** (B8, Q3, Q14, Q17).
Trong số Khớp, B1/B5/Q10 vẫn cần 1 ca verify E2E (gom ở T-A11) vì chưa chạy UI.

### Các mục docs vừa đổi mà brief yêu cầu kiểm riêng
- **Q10**: code khớp (Giám sát hình thức khác không bắt buộc); chưa xác minh BE bỏ REQUIRED ô ẩn ⇒ verify T-A11.
- **Q12**: BBGN chưa bật `gridTotalsByUnit`, bản in chưa nhóm ĐVT ⇒ N1.
- **Q23**: chưa có ô QHNS ≤20; In sổ đang lấy QHNS Chi cục người đăng nhập ⇒ N8 (hỏi BA nguồn Điểm kho/Chi cục).
- **Q25**: số tờ cứng "01" ⇒ N10. **Q26**: chưa có ghi chú dòng ⇒ N11.
- **B4**: câu chuẩn chỉ hiện khi lưới trống ⇒ T-A1. **B7**: thiếu seed `KhongApDung` ⇒ T-A2. **B8**: FE có, BE không ⇒ T-A3. **B9**: thiếu 2 field ⇒ T-A4. **B10**: FE gộp cột ⇒ T-A5.
- **Q17**: docs không nêu danh mục/tên mới/menu ⇒ BA-QA N4.
- **Q20/Q21/Q22a/Q24/Q27/Q3/Q16/Q1**: xem dòng tương ứng ở bảng.
- **B1 = PM-2039 — hệ quả**: không thêm sheet phụ cho kiểu 2; đề xuất cũ "thêm sheet kiểu 2" (task-ton-dong:114) bị bỏ; đóng PM-2039 sau khi tester xác nhận. Rủi ro [Suy luận]: hành vi đúng nhờ `VISIBLE_WHEN` của khối S04 — đổi cấu hình này sẽ làm kiểu 2 có sheet.

## (B) Plan task mới / cần cập nhật

Nội dung đầy đủ từng task (đủ 12 mục; nhóm B ghi theo khung 13 trường QLNH-GAP, bao trùm 12 mục) nằm ở 2 tệp nhóm. Bảng dưới là danh mục hợp nhất.

| Task | Câu | Phân loại | Ưu tiên | Trùng/thay task cũ | Chi tiết |
|---|---|---|---|---|---|
| T-A1 | B4 | Update (DB) + BA-QA | Thấp | — | nhom-A §3 |
| T-A2 | B7 | Bug (DB) | TB | — | nhom-A §3 |
| T-A3 | B8 | BA-QA (+Update BE) | Thấp | PM-2059 | nhom-A §3 |
| T-A4 | B9 | New (DB) | Thấp | A70 (cập nhật) | nhom-A §3 |
| T-A5 | B10 | Update (FE) | Thấp | A71 (cập nhật) | nhom-A §3 |
| T-A6 | Q1 | Update (BE+FE) | TB | D38, D2/T-308 | nhom-A §3 |
| T-A7 | Q3 | BA-QA + Verify | Cao | D9+D48, A67-rà/T-307 | nhom-A §3 |
| T-A8 | Q4 | Update (DB) + Verify | TB | D10 | nhom-A §3 |
| T-A9 | Q6 | Update (DB+mẫu in) | TB | D11, A30, A69 | nhom-A §3 |
| T-A10 | Q11 | Update (DB) | TB | D15 | nhom-A §3 |
| T-A11 | B1+B5+Q10 | Verify | Thấp | PM-2039, T-288/D4, D5 | nhom-A §3 |
| T-A12 | (số dòng docs B5, Q3) | BA-QA | Thấp | — | nhom-A §3 |
| N1 | Q12 | Update | Medium | D16 | nhom-B phần B |
| N2 | Q15 | New | Low | — | nhom-B phần B |
| N3 | Q16 | Bug/Update | High | #4 (T25) | nhom-B phần B |
| N4 | Q17 | BA-QA | Medium | — | nhom-B phần B |
| N5 | Q20 | Update | Medium | D30 | nhom-B phần B |
| N6 | Q21 | Update | Medium | D29 | nhom-B phần B |
| N7 | Q22a | Update | Low | D31 | nhom-B phần B |
| N8 | Q23 | Update | Medium | D25 | nhom-B phần B |
| N9 | Q24 | Update | Medium | D28 | nhom-B phần B |
| N10 | Q25 | Update | Low | D32 | nhom-B phần B |
| N11 | Q26 | Update | Low | D33 | nhom-B phần B |
| N12 | Q27 | Update | Low | D27 | nhom-B phần B |
| N13 | Q14 | Verify | Medium | — | nhom-B phần B |

Thứ tự triển khai đề xuất: DB (T-A2, T-A4, T-A8, T-A10, N1-DML, N8/N11-DDL, N9-DML) → BE (N3, N5, N6, N7, N9, N10, T-A6) → FE (T-A5, T-A6, N7, N8, N11, N12) → verify (T-A11, N13).
Các D25–D33 trước ở nhóm "chờ BA" nay chuyển sang Update (không tạo task trùng).

## Câu hỏi gửi BA / SA (gom)
1. B4: câu "phải có đúng 1 Tổ trưởng và 1 Thư ký" áp cho cả ca thiếu/dư vai hay chỉ ca lưới trống?
2. B8: khoá trùng = (Serial TB + Mã BP) hay Mã BP toàn file? Có chặn cứng ở BE?
3. B9: "hợp đồng của nhánh" lấy từ bảng nào?
4. Q3: ghi câu "chỉ áp nhánh mở mới" vào md (BA dẫn `:401` không đúng); SA chốt tiêu chí nhánh mới.
5. Q17: danh mục nào đổi tên, tên mới, menu có theo tiêu đề không, tên sheet có dấu không?
6. Q22a ↔ Q22b: dấu `:` sau "Loại {mặt hàng}" — `the-lo-hang.md:48` (không `:`) mâu thuẫn Q22b (giữ `:`).
7. Q23: In sổ lấy QHNS Điểm kho hay Chi cục người đăng nhập? Có áp Thẻ KK không?
8. Q24: mã loại chứng từ docs `TK/TKK` ≠ DB `CT-THE-NK/CT-THE-KK`; `CT-THE-KK` chưa có NUMBERING_RULE.
9. Q26: có giới hạn "chỉ sửa ở Dự thảo" không (docs :84 chưa ghi)?
10. Q16/Q20: xác nhận tập chân "đơn vị đi"; "chức vụ Thủ kho" lấy từ `SIGN_ROLE` hay nguồn khác.
11. Số dòng BA dẫn lệch: B5 (`:120`→`:151`, `:611`→`:612`), Q3 (`:401`→`:139`).

## Giới hạn kiểm chứng
- Không chạy UI/E2E; kết luận về hành vi UI là [Suy luận] từ code.
- [Chưa xác minh]: mẫu `BBGN-261209b.docx` (Q12); `menu_item` (Q17); nguồn QĐ xử lý chênh lệch (Q21); vai trò `STOCK_LEDGER.DESCRIPTION` (Q26); mẫu PNK trên MinIO DEV (Q6); file Excel xuất B7; BE bỏ REQUIRED ô ẩn (Q10); FE/BE tính lại Thành tiền BBĐC (Q11); phần UNION ALL SQL BKPNK 31575 (Q4); chỗ áp lọc QĐ khi nạp BBKK (Q14).
- Phần lớn số dòng code do sub-agent đọc; các điểm trưởng nhóm kiểm lại ghi ở đầu tệp, các điểm thành viên tự kiểm ghi "(tự kiểm)" trong tệp nhóm.
