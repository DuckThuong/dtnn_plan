# Task tồn đọng QLNH — cuối ngày 14/12/2026 (mốc docs `9d74ec441`)

> **T-276:** thêm task code từ các ý Lệch / Chưa có của vòng 83–84 (kết quả T-275, `plans/ra-soat-docs-261214/vong-83-tac-dong.md`), mã **V83-…**, ở B.2; việc test vòng 84 mã **V84-test** ở A (dev tự test được). D22 chuyển từ C lên B.2 vì Q18 đã được vòng 83 R03 trả lời. Mốc trước: `29cbc535a`.

> Mục đích: một bảng để anh nắm flow — việc nào còn phải làm, đang kẹt ở đâu, ai/bước nào gỡ. **Không chép việc đã xong** (danh sách đã xong ở `bao-cao-tong-hop-261214.md` Bảng 1).
> Câu hỏi BA/SA/tester/PM chi tiết ở **`qa-cau-hoi-261214.md`** (tệp QA duy nhất) (cột "Chờ gì" chỉ ghi mã câu).
> Gộp trùng giữa: Jira (đọc lại 14/12 bằng `tools/dev-sql-runner/jira-search.js`) · D1–D48 (`plans/ra-soat-docs-261214/tong-hop-3-phan.md` mục B + F.3) · lỗi tester · tồn 11/12 (`tong-hop-3-phan.md` mục D). Mỗi việc chỉ xuất hiện 1 lần; mã trùng ghi trong ngoặc (vd PM-2064 = D18 = A29).
> Theo phản hồi của anh (14/12 15:19): tệp này **không ghi việc thao tác repo**. Việc đã có code chỉ ghi phần nghiệp vụ còn thiếu (vd "chờ tester verify DEV").
> Chỉ đọc docs/code + Jira; không sửa code / docs/business / DB.

Viết tắt nguồn: **BC** = `plan and other/qlnh-14-12-2026/bao-cao-tong-hop-261214.md` · **TH** = `plans/ra-soat-docs-261214/tong-hop-3-phan.md` · **MP** = `plan and other/qlnh-14-12-2026/mapping-jira-docs-261214.md` · **T258** = `plans/verify-261214/A12-het-chan/ket-luan-T258.md` · **V83** = `plans/ra-soat-docs-261214/vong-83-tac-dong.md` (T-275).

## Phần LinhDT101 (dev của anh — anh chốt 14/12 17:11: gộp vào plan chung)

Theo file kế hoạch PB8 (`docs/business/docs/xuat-hang/TAI_LIEU_THIET_KE_GIAO_DIEN/3.DTNN - ToanDuAn_Ke hoach va tien do chi tiet.xlsx`, sửa lần cuối 26/11): LinhDT101 nhận BCKQ, BKPNK, Đồng bộ văn bản QLVB (4 hình thức LT/Muối), Thẻ/Sổ kho, Thẻ kiểm kê, Thẻ lô. Các task thuộc phần này (đã có trong các bảng dưới, không tách riêng):

| Mảng | Task | Đang ở |
|---|---|---|
| QLVB | V83-R02 | Lô 1 — T-282 xong (xem `bao-cao-thuc-thi-lo1-261214.md`) |
| QLVB | D39, D40 | Lô 2 |
| Thẻ kho | D26 (= A47), A72-lọc | Lô 2 |
| BCKQ | D35 | Lô 2 |
| Thẻ kho / TKK | D25 (= A44), D27 (= A17), D28, D32, D33 | (C) chờ BA |
| Thẻ lô | D29 (= A53), D30 (= A54), D31 (= A55), A71 | (C) chờ BA |
| BCKQ / BKPNK | D10; PM-2521 (tester verify) | (C) chờ BA / tester |

## Flow

```
(B) anh quyết (mở lô docs, gửi QA) ─► (A) dev làm / rà ─► verify DEV ─► tester verify ─► Jira Closed
                    ▲                                          ▲
(C) BA / SA / tester trả lời câu hỏi (qa-cau-hoi-261214.md)   (D) môi trường DEV/SIT thông
```
Chỉ tính "Hoàn thành" khi verify DEV đạt theo yêu cầu issue (BC, mục Quy tắc).

## Điểm mới phát hiện khi lập tệp này (chưa có trong BC)

- **PM-2521** (Jira tạo 14/12 13:56, đã **Resolved** 14:19): cây CLKK hiện node "Báo cáo kết quả" khi QĐ xử lý chưa bấm ⊕. Có FE `ac737189` (14:09, "an bao cao ket qua nhanh kiem ke khi qd xu ly chua bat dau"). [Inference] `ac737189` là bản sửa của PM-2521 (khớp theo nội dung commit, chưa kiểm diff).
- **PM-2064** trên Jira đã **Resolved** (sửa 14/12 01:08); phần "1 PNK mở thẳng phiếu" (`16fa1783`) chưa verify trên DEV.
- **PM-2039** trên Jira đang **In Progress**.

## Đã chuyển ra khỏi bảng (cập nhật 15/12/2026, T-289)

Việc lô 1 đã xong — chi tiết commit / test / E2E local / Sonar tĩnh ở **`bao-cao-thuc-thi-lo1-261214.md`** (Bảng 1–2); phần còn thiếu của từng việc ở Bảng 3 của tệp đó:
- (A) **A67-rà** (lệch ca ĐCNB → đầu vào D48, xem dòng D9 + D48 ở C) · **V84-test** (T-281; còn verify Lệnh/Phiếu mới trên DEV — mục E2).
- (B.2) **D8** + **D47** (T-286) · **D1** (T-287) · **D4** (T-288; còn E2E giao diện FE `ecaf4615`) · **V83-R01** (T-281) · **V83-R02** (T-282; script E3 chờ chạy lại) · **V83-R03a + D22** (T-283; còn E2E chiều Nhà kho trước → chặn Lô con) · **V83-R03** (T-284 + T-285; còn E2E BC KK theo dòng BB cấp Nhà kho/Ngăn).
- (D) **Dọn-E2E** — **ĐÃ CHẠY DEV 15/12 17:1x (LEAD, mã `c841d0e9cb26`, 857 + 12 dòng)** (T-336 lập script): thay các mã xoá mềm cũ `fb19d42a7953` / `2df4d4492d61` (14/12) bằng script xoá CỨNG lô 1 + lô 2:
  - Dọn: `plans/verify-261214/sql/data-261215-don-e2e-lo1-lo2.sql` — mã **`c841d0e9cb26`** (32 câu: 30 khối PL/SQL + 1 SELECT kiểm + COMMIT bị bỏ qua). ROLLBACK: `data-261215-don-e2e-lo1-lo2-ROLLBACK.sql` — mã **`9be78675c116`** (868 câu: 857 INSERT…VALUES + 11 khối PL/SQL).
  - Lô 1 (T-338, nguồn `lo1-don.sql` f094d871d0d7 / `lo1-ROLLBACK.sql` c25e6f67e25c, SELECT `lo1-select-ton.sql` 48b401d9c997, đối chiếu `plans/verify-261214/lo1-select-ton.md`): xoá cứng 18 chứng từ (37988, 38008, 38009, 38013, 38016, 38018, 38021, 38022, 38024, 38105, 38110, 38111, 38112, 38120, 38121, 38134, 38145, 38146) + bảng con + 17 văn bản + Flowable 6 PI riêng + DOC_SIGNATURE 26519/26520 + WF_APPROVER 19955 = **857 dòng** (DOC_ATTR 297, DOC_GRID_ATTR 228, DOC_CROSS_REF 18, DOC_HEADER_WAREHOUSE 37, DOC_SIGNATURE 8, WF_APPROVER_ASSIGNMENT 1, DOCUMENT/LINK/FILE 17/17/17, ACT_* 199, DOC_HEADER 18) + 4 UPDATE no-op (PM-1995).
  - Lô 2 (T-339 rút gọn, nguồn `plans/E2E-261215/don-lo2/`): 38131/38133 xoá mềm 2 · STOCK_CARD 2921 về DuThao 1 · DOC_SIGNATURE 26533 · DOCUMENT_LINK 32680/32681 · DOCUMENT_FILE 33591/33592 · DOCUMENT 33570/33571/33574/33575 = **12 dòng**. Phần trùng lô 1 (38134/38145/38146, 26519/26520) đã bỏ khỏi lô 2.
  - Gộp bằng `plans/verify-261214/_scripts/gop-don-e2e-lo1-lo2.js` (sinh lại lô 1 thì phải gộp lại + lấy mã mới). Không đụng: DOC_NO_COUNTER, cấu hình GIỮ, WAREHOUSE_PERMISSION, ACT_* của 38131/38133, tệp MinIO, log Mongo.
  - (Lịch sử 14/12: LEAD đã chạy `fb19d42a7953` (LNK 38024), `2df4d4492d61` (BKPNK 38021/38022) xoá mềm; ROLLBACK `168588403d65`, `9a3d4814a867` — không dùng nữa sau khi script mới chạy.)

Lô 2 (T-345, 15/12): các dòng DONE trong bảng B.2 (D2, D14, D17, D24, D26, D35, D36, D37, D39, D40, D45) và V85 (T-310) đã làm xong — chi tiết commit / test / E2E / Sonar ở `plans/verify-261215/T-315-bang12.md` (Bảng 1–2) và `plans/verify-261215/T-315-bang34-sonar.md` (Bảng 3–4 + Sonar tổng lô 2: 6 commit Java, 1205 dòng thêm, 0/12/0/0 — 12 S1192 trong test; Quality Gate CHƯA KIỂM ĐƯỢC). T-311 đã duyệt 17:3x: D41 Khớp, D42 Hoàn thành (E2E DEV 3/3), D44 Lệch chờ SA/BA. Báo cáo gộp: `bao-cao-thuc-thi-lo2-261215.md`. Còn tồn lô 2: Bảng 3 của tệp đó.

## (A) Làm ngay được — không chờ ai

| Mã | Việc cần làm | Loại | Ưu tiên | Chờ gì | Bước tiếp theo | Nguồn |
|---|---|---|---|---|---|---|
| KB-211 | Đối chiếu từng bước kịch bản kiểm thử nhóm mã 211–271 với web hiện có | Docs (test) | TB | không | Lập bảng mã kịch bản ↔ A-x ↔ hành vi DEV | BC:75, TH:272 |
| D46 | Rà thứ tự nút LNK (Xóa → Xem văn bản → Gửi duyệt → Chỉnh sửa) trên code | FE (chỉ đọc) | Thấp | không | Đọc template form LNK; lệch thì đưa vào lô docs | TH:172, TH:221 |
| T11-9 | Xác minh bản sửa FE `defaultChoice` có đổi hành vi tự chọn ở BBBGHSO, DSDTQG không | FE (chỉ đọc) | Thấp | không | Đọc diff `defaultChoice` + config 2 doc; cần UI thì chuyển D (SSO) | TH:228 |
| T11-10 | Xác minh nút "KNCL sau khi nhập kho" hiện 2 lần (ngoài phạm vi QLNH) | FE (chỉ đọc) | Thấp | không | Đọc code nút; nếu đúng lỗi thì báo anh mở Jira riêng | TH:229 |
| A72-lọc | Mở `bin-card-list` kiểm "Lọc nâng cao dùng ô Danh mục kho" (phần còn [Unverified] của A72) | FE (chỉ đọc) | Thấp | không | Đọc template lọc nâng cao Thẻ kho | TH:335 |
| MP-cũ | Cập nhật các dòng lỗi thời trong tệp mapping (PM-2023 "Khác, Q7"; PM-2518/2519 "Open") | Docs nội bộ | Thấp | không | Sửa MP theo BC, hoặc ghi chú "xem BC" đầu tệp | BC:77 |

**Kết quả rà 16/12 (T-360; T-368, T-369 — chỉ đọc, không sửa code/DB/docs business):**

| Mã | Kết luận | Dẫn chứng | Việc tiếp |
|---|---|---|---|
| KB-211 | **Khớp 42 · Lệch 19 · Lỗi 0** (61 mã 211–271) | `plans/verify-261215/KB-211-doi-chieu.md` (E1–E9): 263–271 thực chất là BBKK; câu báo "Vui lòng nhập: …" ≠ câu mặc định BE (`DocFieldValidationService.java:941-952`); PNK DEV `SIGN_SUBMIT_MODES=EXTERNAL`; Thẻ kho Số phiếu khoá (`bin-card-detail.component.html:107-108`), Diễn giải 10000 ≠ 500 (`bin-card.const.ts:80`) | Lệch đưa BA/SA; chưa chạy từng bước UI, phần riêng app không kiểm được |
| D46 | **Khớp** | DB DEV `DOC_FIELD_RULE` LNK ACTION_POLICY `toolbarOrder=[approve,reject,cancel,delete,preview,submit,edit]`; FE `workspace.component.ts:1712` (viewButtonOrder, CSS order) | Không vào lô docs; chưa xem UI |
| T11-9 | **Khớp** (có đổi hành vi, đúng chủ ý — chỉ khi SQL nguồn trả `DEFAULT_CHOICE`) | `document-default-expr.util.ts:52-61,69-79`; `workspace.component.ts:8945-8947`; BE `DocFieldOptionService.java:909-915`. Ảnh hưởng: BBBGHSO.ATTACH_GOODS_ID, DSDTQG.SERIAL_TYPE; các ô khác giữ hành vi cũ | Cần UI thì chuyển D (SSO) |
| T11-10 | **Lỗi — dữ liệu BPMN**, không phải mã FE | `NHAP_LTM_CLKK_DK.bpmn:781-784` (`grp_KTCL_SAU`) và `:1019-1023` (`grp_KTCL_SAU2`) cùng `treeLabel="KNCL sau khi nhập kho"` (tương tự `NHAP_LTM_CLKK_CUC.bpmn:792,1032` "KTCL…") | Anh quyết mở Jira riêng (ngoài phạm vi QLNH) |
| A72-lọc | **Khớp** the-kho.md §Tìm kiếm (BA chốt vòng 8) | `bin-card-list.component.html:80-86`: lọc dùng ô cây "Đơn vị/vị trí lưu kho" (`cmm-treeselect`, chọn mọi cấp); ô Danh mục kho readonly ở chi tiết `bin-card-detail.component.html:77` | Hết [Unverified] |
| MP-cũ | **Đã cập nhật** | `mapping-jira-docs-261214.md:5` ghi chú 16/12: PM-2023 Q7 đã đóng = kg; PM-2518/2519 Resolved | Xong |

## (B) Chờ anh quyết

### B.1 Quyết định

| Mã | Việc cần làm | Loại | Ưu tiên | Chờ gì | Bước tiếp theo | Nguồn |
|---|---|---|---|---|---|---|
| Gửi-QA | Gửi `qa-cau-hoi-261214.md` cho BA (34 câu, chỉ câu BA); câu SA / tester / PM ở `cau-hoi-SA-tester-PM-261214.md` | Vận hành | Cao | anh gửi | Nhận trả lời thì ghi cột Trả lời; câu đóng chuyển vào mục Câu đã đóng của file SA/tester/PM | BC:168, BC:150 |
| Lô-docs | Mở lô triển khai docs, chọn task và quyết có tạo Jira không | Vận hành | Cao | anh (mục c) | Đề xuất thứ tự: D8+D47 → D1 → D4 → V83-R01, V83-R02, V83-R03a(+D22) → V83-R03 → (D5, D3, D9+D48 sau khi BA trả lời) | BC:166, BC:151-157 |

### B.2 Task docs **không chờ BA** — làm được ngay khi anh mở lô

| Mã | Việc cần làm | Loại | Ưu tiên | Chờ gì | Bước tiếp theo | Nguồn |
|---|---|---|---|---|---|---|
| ✅ **DONE** (T-308 — BE `cd800c83f`, FE `6ce28268`; còn ca BCKQ nhánh Kết thúc đổi thật, xem Bảng 3 lô 2) D2 | Ẩn Đổi người ký ở bản Đã duyệt khi nhánh Kết thúc (trừ BCKQ); chuông "Được giao quyền Hủy" | BE+FE | TB | anh mở lô | — | TH:128 |
| ✅ **DONE** (T-307, 15/12 — script 603a31902 ĐÃ CHẠY DEV 13:43, E2E API 3 ca đạt) D14 | BKCH lọc Điểm kho theo hợp đồng | DB | TB | anh mở lô | Script + ROLLBACK | TH:140 |
| ✅ **DONE** (T-327, 15/12 — script `update-nhap-hang-261214-bbgn-dai-dien-ben-giao-theo-hd(.sql / -ROLLBACK.sql)` đã có từ 14/12 và ĐÃ CHẠY DEV 14/12 15:36; ô 30864 DEV khớp bản mới; chưa chạy SIT/PROD; chạy kèm `...-bbgn-grid-source-suggest.sql`) D17 | BBGN đại diện NCC tự điền theo hợp đồng | DB | Thấp | anh mở lô | Script + ROLLBACK | TH:143 |
| ✅ **DONE** (T-312, 15/12 — luật 14164 đã có trên DEV; E2E DEV 400 'Chưa có hàng để kiểm kê') D24 | BBKK: chạy script câu báo bảng rỗng + `refresh-cache` | DB | TB | anh mở lô | Áp script DEV rồi SIT | TH:150 |
| ✅ **DONE** (T-309 — BE `9da8c717f`, FE `d42340df`) D26 | Thẻ kho: Số văn bản trình ký ngoài = số thẻ; hiện ô Số thẻ | FE+BE | TB | anh mở lô | — | TH:152 |
| ✅ **DONE** (T-312 — BE 3c39dd429, FE 1c6bc7d1) D35 | Dọn comment/script "chờ BA C1"; thêm spec FE BCKQ hàng thừa | FE+SQL | Thấp | anh mở lô | — | TH:161 |
| ✅ **DONE** (T-312 — KHỚP vòng 76 R04; test BE 43c4f8682, FE fdf9a871) D36 | Badge QĐ xử lý CLKK: xác minh và viết test | BE(+FE) | Thấp | anh mở lô | — | TH:162 |
| ✅ **DONE** (T-314 — BE `b297930d7`, FE `f6fd2a34`; ca (d),(e) không tái hiện DEV) D37 | Test hồi quy theo docs mới (hàng thừa không tăng tồn, Đơn vị in, Quy cách, Kiểm kê cuối kỳ, BBGN gốc Công văn Cục) | Test | Thấp | anh mở lô | — | TH:163 |
| ✅ **DONE** (T-313 — BE `2cc81307c`, FE `3a40ade5`) D39 | QLVB: bộ lọc Loại văn bản và Trạng thái thực hiện | FE+BE | TB | anh mở lô | — | TH:165 |
| ✅ **DONE** (T-313 — FE `792d652e`) D40 | QLVB: icon Tải file trực tiếp cho dòng ke-hoach; kiểm ghim cột | FE | Thấp | anh mở lô | — | TH:166 |
| ✅ **DONE** (T-311 — BE `0135042ce`; Khớp; mục E6: không chạy DEV, DEV đã chuyển; mẫu in 339 thiếu cột Thời hạn + Đơn vị tiếp nhận QLVB:123 chờ BA) D41 | QĐ xuất doc 339: ô Đơn vị tiếp nhận (tìm kiếm, Khác); chuyển dữ liệu cũ sang "Khác"; bản in dd/mm/yyyy; áp SIT | FE+DB | Thấp | anh mở lô; phần SIT chờ D-SIT | — | TH:167 |
| ✅ **DONE** (T-311 — BE `a65e4bcc2`; mục E7; E2E DEV 3/3 ĐẠT; chứng từ thử 38173 chờ dọn) D42 | QĐ xuất cấp Chi cục mọi hình thức bắt buộc Số văn bản căn cứ | DB | TB | anh mở lô | — | TH:168 |
| 🟡 **KẾT LUẬN LỆCH, CHỜ SA/BA** (T-311 — popup không có Sửa/Xong; không commit) D44 | Xác minh Sửa/Xong ở Công văn xuất dự thảo và việc gửi QLVB | FE | TB | anh mở lô | — | TH:170 |
| ✅ **DONE** (T-310 — BE `6c51d02bb`, đã chạy DEV) D45 (tồn 11/12 #1) | LNK thêm trường `PLAN_YEAR` (DEV vẫn thiếu) | DB | TB | anh mở lô | Script + ROLLBACK | TH:171, TH:220 |

## (C) Chờ BA / tester / SA

| Mã | Việc cần làm | Loại | Ưu tiên | Chờ gì | Bước tiếp theo | Nguồn |
|---|---|---|---|---|---|---|
| PM-2064 (= D18 = A29) | Nhánh Vật tư chỉ có 1 PNK thì node NHVK mở thẳng phiếu (FE `16fa1783`, test dữ liệu thật ĐẠT trên FE local) — Jira đã Resolved | FE | Cao | tester verify DEV (cần DEV-SSO thông) | Verify 1 PNK + F5 trên DEV; gồm cả T-252 nhánh Vật tư KV3 | BC Bảng 2 dòng PM-2064; Jira PM-2064 |
| PM-2521 | Cây CLKK chưa hiện "Báo cáo kết quả" khi QĐ xử lý chưa bấm ⊕ (FE `ac737189` [Inference]) — Jira đã Resolved | FE | Cao | tester verify DEV | Dev kiểm diff `ac737189` khớp PM-2521; verify nhánh 22/QĐ-CC-KV3 (doc 38020) | Jira PM-2521 |
| T-248 (lỗi tester 2) | Node "Nhập hàng vào kho" tô đậm khi nhánh có dữ liệu NHVK (FE `183d40f5`) | FE | TB | tester verify DEV | Verify cùng PM-2064 | BC Bảng 2 dòng Lỗi tester 2 |
| PM-2061 | Chốt AC (tiêu đề: khóa Lưu/Nhập Excel/Tải file mẫu khi Hoàn thành; hay mô tả: ngày dd/mm) — Jira đã Resolved | FE | Cao | tester B2 (= Q32) | Nếu theo tiêu đề: kiểm/sửa nút "Tải file mẫu" khi NHVK Hoàn thành | BC:68, MP:179 |
| PM-2039 | File mẫu kiểu 2 có cần sheet "Bo-phan-theo-loai" — Jira đang In Progress | FE | TB | BA B1 (= Q34) | Có → thêm sheet cho kiểu 2 (kiểu 3 đã có, FE 9b868176) | BC:69, MP:180 |
| D3 | QTK đơn vị đi Đổi chân đi, QTK đến không được; bản ghi tra cứu cho QTK đi; chặn Gửi duyệt khi chân đi thiếu người | BE+FE | Cao | BA Q16 | Làm sau khi BA trả lời | TH:129 |
| D5 | BKCH bỏ qua chân Giám sát khi ô nhập tay | BE+FE | Cao | BA Q10 | — | TH:131 |
| D9 + D48 (A21, A67) | ĐCNB LT·Muối: QĐ giao NV là văn bản mở nhánh; trần SL luôn từ `WH_ASSIGN`, sửa nhãn `TRANSFER_QUOTA_QTY` và SQL P3 | DB+BE+FE | Cao | BA Q3; đầu vào A67-rà | Làm chung một lô | TH:135, TH:291 |
| D6 | Ca hết chân nội bộ: thống nhất câu báo (cổng chặn đã đạt, T-258) | BE+FE | TB | BA Q5 | Chỉ đổi chữ nếu BA chọn câu docs | TH:132, BC:59 |
| D7 | KLCVHT: người lập là Bên A tự Gửi duyệt và tự Phê duyệt | BE(+DB) | Thấp | BA Q13 | — | TH:133 |
| D10 | Số QĐ / Ngày ký / Năm KH theo gốc cây cho 7 chứng từ + PNK/BKPNK + BCKQ; Lý do không nhập đủ gắn QĐ xử lý | DB+FE | TB | BA Q3, Q4 | — | TH:136 |
| D11 (+A30, A69) | Mẫu in PNK C20a-HD (khối ký 5 ô, in tên điểm kho, `TEMPLATE_PATH`) | BE+DB | TB | BA Q6 (docx gốc) | — | TH:137, TH:265 |
| D12 (A32, A33) | Bỏ ô Nợ/Có ở PNK; xử lý 446 PNK cũ còn dữ liệu | DB | TB | BA Q8 (+B11) | — | TH:138, TH:280 |
| D13 | BKCH Ngày ký bảng kê khóa, tự điền khi cấp cuối duyệt | DB(+BE) | TB | BA Q9 | — | TH:139 |
| D15 | BBĐC đơn giá trung bình gia quyền mọi hình thức, làm tròn | DB | TB | BA Q11 | — | TH:141 |
| D16 | BBGN tổng theo từng ĐVT (form + in) | FE+BE+DB | TB | BA Q12 | — | TH:142 |
| D19 (A20) | LNK Ngày ký ngoài: giữ hay gỡ MAX TODAY | DB+BE | TB | BA Q2 | — | TH:145 |
| D20 | QĐ kiểm kê: Loại kiểm kê lệch chỉ cảnh báo (luật WARN doc 385) | DB(+FE) | TB | BA Q15 | — | TH:146 |
| D21 | BBKK nạp hàng theo cặp (điểm kho × tên hàng) | DB(+BE) | TB | BA Q14 | — | TH:147 |
| D23 | BBKK dòng hàng thừa đúng mặt hàng của lô | DB(+BE) | TB | BA Q19 | — | TH:149 |
| D25 | Mã QHNS nhập tay cho Thẻ kho, Thẻ KK (migration cột) | DB+BE+FE | TB | BA Q23 | — | TH:151 |
| D27 | Thẻ KK "Trưởng ban kiểm kê" → "Tổ trưởng" | FE+BE(+DB) | TB | BA + SA Q27 | — | TH:153 |
| D28 | Luật sinh số TK/TKK theo `NUMBERING_RULE` | DB+BE | Thấp | BA Q24 | — | TH:154 |
| D29 | Thẻ lô CLKK: Số văn bản = QĐ xử lý | DB/BE | TB | BA Q21 | — | TH:155 |
| D30 | Thẻ lô: Thủ kho theo Phân quyền kho | BE | TB | BA Q20 | — | TH:156 |
| D31 | Thẻ lô in "Loại {mặt hàng}" khi mô tả trống | BE+FE | Thấp | BA Q22 | — | TH:157 |
| D32 | Thẻ kho: Số tờ tự đánh khi in | BE+FE | Thấp | BA Q25 | — | TH:158 |
| D33 | Thẻ KK: cột Ghi chú từng dòng | FE+BE(+DB) | Thấp | BA Q26 | — | TH:159 |
| D34 | Đổi tên menu Danh mục; nhãn `GOODS_ID` doc 339 | DB(+FE) | Thấp | BA Q17 | — | TH:160 |
| D38 (tồn 11/12 #4) | Sửa chữ `quy-uoc-ql-nk.md:205` (Đổi người ký ở danh sách) | Docs (BA) | Thấp | BA Q1 | BA sửa md | TH:164, TH:223 |
| D43 | Tích hợp văn bản Cấp Thủ tướng | BE+FE+DB | Thấp | SA Q28 | Có đặc tả rồi mới code | TH:169 |
| PM-2013 (tồn 11/12 #6) | Hậu tố mã hàng sau tên; ô Ký hiệu nhập tay BBLM/BBBGM | BE/DB | Thấp | BA Q29 | — | TH:225 |
| A70 | TBNH thêm Số hợp đồng + Ngày ký HĐ theo prototype | FE+DB | Thấp | BA B9 | — | TH:266 |
| A71 | Thẻ lô tách cột Ngăn / Lô, tiêu đề "Số văn bản" theo prototype | FE+BE | Thấp | BA B10 | — | TH:267 |
| App-I.2 | Xác định phạm vi app mobile của kịch bản mục I.2 (mã 184–280+) | Docs/PM | TB | BA + tester B12 | Nếu có app thì báo PM mở phạm vi riêng | BC:75 |

## (E) Script DB chờ DEV cài bản BE mới rồi mới chạy (anh chốt 14/12 17:38)

> Code BE/FE đã commit trên nhánh nhưng DEV chưa cài bản mới. Script dưới đây **chỉ chạy SAU khi anh báo DEV đã cài bản mới**, rồi verify lại trên DEV. Chạy bằng `tools/dev-sql-runner/run-dev-sql.js <tệp> --execute --confirm=<mã tệp>` (chỉ LEAD, anh OK). File sửa nội dung thì mã tệp đổi → chạy thử lại để lấy mã mới.

| # | Task | Script | Mã tệp | ROLLBACK (mã tệp) | Sau khi chạy | Verify DEV | Vì sao chờ DEV cài bản mới |
|---|---|---|---|---|---|---|---|
| E1 | T-283 D22 (BBKK chọn vị trí từ cấp Nhà kho) | `docs/database/data-261214-bbkk-vi-tri-tu-nha-kho.sql` (UPDATE `DOC_TYPE_FIELD` 12475, doc 406) | `fb66b2ffed6b` | `data-261214-bbkk-vi-tri-tu-nha-kho-ROLLBACK.sql` (`fcd5c5df2055`) | `PUT /category/api/doc-type/refresh-cache`; SELECT cuối MAU_CU=0, MAU_MOI=1 | Lập BB cấp Nhà kho; lập BB ngăn/lô con cùng QĐ phải bị chặn (BE `ea6cdb5e7`, `d86d440d9`) và ngược lại; BB Dự thảo cũng chặn | Mở chọn Nhà kho trước khi có BE chặn trùng thì DEV lập được BB chồng vị trí |
| E1b | T-283 câu báo luật UNIQUE_SCOPED 9279 («Ngăn/Lô này…» → «Vị trí này…») | `docs/database/data-261214-bbkk-luat-trung-vi-tri-cau-bao.sql` (UPDATE `DOC_FIELD_RULE` 9279, chỉ đổi `MSG_KEY`; SELECT đếm khớp DEV = 1 dòng) | `7d801397b95a` | `data-261214-bbkk-luat-trung-vi-tri-cau-bao-ROLLBACK.sql` (`4f0d5658d1de`) | `PUT /category/api/doc-type/refresh-cache`; SELECT cuối CAU_CU=0, CAU_MOI=1 | Lập 2 BB cùng QĐ cùng một Nhà kho → câu «Vị trí này đã có Biên bản kiểm kê khác…» (luật); Nhà kho ↔ ngăn/lô con → câu guard `warehouseTaken`; mỗi lần lưu một câu | Chạy SAU E1 — câu chỉ đúng khi đã chọn được Nhà kho. Luật 9280 (BCKK_KCL) không đổi |
| E2 ✅ **ĐÃ CHẠY DEV 14/12 17:58** (anh chọn chạy ngay; COMMIT, LNK 32601 + PNK 34138 đã sửa nguồn, refresh-cache 200) — mai chỉ cần verify | T-281 V84 (trần Lệnh/Phiếu ĐCNB khi QĐ giao NV bị thay) | `code/backend/config-engine-service/src/main/resources/db/update-nhap-hang-261214-v84-quota-chuoi-thay-the.sql` | `155be88e714c` (commit BE `d92afa025`; khối PL/SQL có COMMIT bên trong) | `update-nhap-hang-261214-v84-quota-chuoi-thay-the-ROLLBACK.sql` (`95796b9fdb64`) | `PUT /category/api/doc-type/refresh-cache`; DBMS_OUTPUT "LNK/PNK: đã sửa nguồn" (lần 2: "không đổi") | Đo trước sửa (DEV 14/12, QĐ 0167 bị 0172 thay, hàng 16, kho 9): `:DECISION_NO='QDNH/0167/2026'` → QUOTA rỗng; sau sửa → 10 (= theo 0172). Lập Lệnh/Phiếu mới trên nhánh QĐ đã bị thay: trần theo bản thay thế | Đi cùng BE chỉ tiêu V83-R01 (`0621ae6b3`) — chỉ tiêu Kết thúc nhập hàng và trần Lệnh/Phiếu phải cùng theo bản thay thế |

| E3 | T-282 V83-R02 (SL theo quyết định của QĐ giao NV ĐCNB = tổng dòng Đến cùng Chi cục) | `code/backend/config-engine-service/src/main/resources/db/update-qdnh-261214-v83-r02-decision-qty-dcnb-chi-cuc.sql` (UPDATE `DOC_TYPE_FIELD` 31711 `WH_ASSIGN.DECISION_QTY`; commit `77dedb325`) | `0217bb90174f` (khối PL/SQL có COMMIT) | `…-ROLLBACK.sql` (`b3116a2064d3`) | `PUT /category/api/doc-type/refresh-cache`; SELECT cuối LEN ≈ 2040, CO_NHANH_DCNB = 1 | QĐ giao NV ĐCNB căn cứ QĐ ĐCNB Chi cục (không căn cứ) có 2 dòng Đến cùng hàng khác điểm kho: phân bổ dồn 1 điểm kho vượt dòng Đến của điểm kho đó nhưng tổng ≤ tổng Đến → lưu được; tổng vượt → chặn (BE `f15c91008`, `2668a75d0`) | Đã chạy tạm 15/12 08:33 để E2E local rồi ROLLBACK 09:03 (DEV hiện bản cũ). Chạy cấu hình mà BE DEV chưa có validator mới thì validator cũ vẫn chặn theo từng điểm kho — hai lớp lệch nhau |

| E4 | T-284 V83-R03 (BBKK cột Ngăn/Lô theo từng dòng; BC KK lấy Ngăn/Lô theo dòng BB) | `code/backend/config-engine-service/src/main/resources/db/data-261215-bbkk-ngan-lo-theo-dong.sql` (DOC_FIELD_KEY ROW_LOT_ID/NAME; lưới BBKK 1196; field 12483, 23797; BCKK 1198/1200; commit `a3e836bb9`, `ccdce293f`) | `18c9b34c9267` (khối PL/SQL có COMMIT) | `…-ROLLBACK.sql` (`caea116b8c87`) | `PUT /category/api/doc-type/refresh-cache`; SELECT cuối 5 mục đạt (CAU_NGUON_MOI 1/1 · COT_ROW_LOT 2/2 · BOOK_QTY_MOI 1/1 · BCKK_MOI 2/2 · ITEM_KEY_MOI 1/1) | Chạy SAU E1 (D22). BB Nhà kho/Ngăn: mỗi hàng × đơn giá × ngăn/lô một dòng, có cột Ngăn/Lô; dòng thêm thiếu Ngăn/Lô / ngoài cây / sai mặt hàng bị chặn (BE `c2ca12d35`, `09335686a`); BB Đã duyệt cấp Nhà kho → BC KK ghi Ngăn/Lô từng dòng | Đã chạy tạm 15/12 10:35 để E2E local rồi ROLLBACK 10:44. Đổi lưới BBKK hiển thị cho mọi người DEV, BE/FE DEV chưa có code chặn + cột |

| E4b | T-285 V83-R03 (Ngăn/Lô đầu form là cha TUỲ CHỌN của 3 cột lưới — BB cấp Nhà kho) | `code/backend/config-engine-service/src/main/resources/db/data-261215-bbkk-ngan-lo-cha-tuy-chon.sql` (DOC_TYPE_FIELD 35400/23797/12483; commit `1e14bb7a6`) | `4194677eb1c4` | `…-ROLLBACK.sql` (`9bc0fd43ac4d`) | refresh-cache; SELECT CHA_TUY_CHON SO=3 DAT=3 | Chạy SAU E4. BB cấp Nhà kho: Ngăn/Lô hiện tên, dòng thêm có danh sách lô + Tên hàng | Thiếu thì BB cấp Nhà kho hiện mã thô / Tên hàng rỗng |
| E5 | T-285 bản in BBKK cột Ngăn/Lô theo `ROW_LOT_NAME` từng dòng | `code/backend/config-engine-service/src/main/resources/db/data-261215-bbkk-in-ngan-lo-theo-dong.sql` (DOC_TEMPLATE_FIELD 12496; commit `6c98a4bb3`) | `d88d844da9d8` | `…-ROLLBACK.sql` (`bc602600febe`) | refresh-cache; SELECT IN_NGAN_LO 1/1 | Xem bản in BB → TT \| Ngăn/Lô, mỗi dòng ghi lô con | Chạy SAU E4 |

> **Trạng thái 15/12 13:50:** E1, E1b, E4, E4b, E5 **đang chạy trên DEV** (tạm cho E2E T-285 từ 11:36/13:23, chưa rollback). **Đề xuất: khi DEV cài bản có các commit này → GIỮ, không rollback; chạy thêm E3.** Nếu cần gỡ trước khi DEV cài bản mới: rollback ngược E5 → E4b → E4 → E1b → E1.

> **Lô 2 — script DEV (T-345, 15/12; cập nhật LEAD 17:30):** E7 ĐÃ CHẠY DEV 17:14; E6 KHÔNG chạy DEV (chỉ cho môi trường chưa chuyển). Script khác: chạy bằng `tools/dev-sql-runner/run-dev-sql.js <tệp> --execute --confirm=<mã tệp>` khi anh OK; file đổi nội dung thì chạy thử lại lấy mã mới.

| # | Task | Script | ROLLBACK | Sau khi chạy | Verify DEV |
|---|---|---|---|---|---|
| E6 ⛔ **KHÔNG CHẠY DEV** (DEV đã chuyển 165 bản ghi từ 11/12, script đụng 0 dòng — chỉ dùng cho môi trường chưa chuyển) | T-311 D41 (Đơn vị tiếp nhận QĐ xuất 339: chuyển chữ tự do cũ sang 'Khác'; bản in dd/MM/yyyy) | `CE/db/data-261215-qdxh-don-vi-tiep-nhan-khac.sql` (commit `0135042ce`; bản sao chưa commit ở `docs/database/`) | `…-ROLLBACK.sql` | `refresh-cache`; chạy thử để lấy mã tệp | Bản ghi cũ hiện 'Khác' + chữ cũ ở ô Khác; bản in ngày dd/mm/yyyy |
| E7 ✅ **ĐÃ CHẠY DEV 15/12 17:14** (LEAD, mã `bc44447b2b4d`, 1 luật, refresh-cache 200; ROLLBACK `50e6ffb074ec`) — E2E 3/3 ĐẠT | T-311 D42 (QĐ xuất cấp Chi cục mọi hình thức bắt buộc Số văn bản căn cứ) | `CE/db/data-261215-qdxh-chi-cuc-bat-buoc-can-cu.sql` (commit `a65e4bcc2`) | `…-ROLLBACK.sql` | `refresh-cache` | QĐ xuất Chi cục Dự thảo bỏ Số QĐ, Lưu ⇒ báo câu D42 |

> `CE/db` = `code/backend/config-engine-service/src/main/resources/db`. Dọn dữ liệu E2E lô 1 + 2: mã `c841d0e9cb26` (mục Đã chuyển ra).

Task sau có script (T-285 bản in `${NGAN_LO}` 12496, T-286 D8, T-288 D4…) sẽ bổ sung vào bảng này khi nộp.

## (D) Vận hành / môi trường

| Mã | Việc cần làm | Loại | Ưu tiên | Chờ gì | Bước tiếp theo | Nguồn |
|---|---|---|---|---|---|---|
| DEV-SSO | DEV lỗi đăng nhập `auth/sso/login` 400 "Không truy cập được kho phiên đăng nhập" | Vận hành: DEV | Cao (chặn mọi verify) | người quản DEV | Nhờ kiểm kho phiên; xong thì chạy lại các dòng "chờ SSO" dưới đây | BC:79 |
| PM-2518-log | Nếu tester báo lại PM-2518 (Jira đã Resolved), xin log `config-engine` + `file-convert` DEV đúng khung giờ tester gửi | Vận hành: log BE | Thấp | tester báo lại (giờ + traceId, câu TS1) + người có quyền log DEV | Xem exception gốc rồi quyết có sửa không | BC:70, MP:208 |
| SIT | SIT chưa kiểm được cấu hình nào (kết nối timeout `NJS-510`, tồn 11/12 #11) | Vận hành: SIT | TB | kết nối SIT | Kiểm lại kết nối SIT rồi đối chiếu cấu hình với DEV | TH:230 |
| A12-tiếp | Gửi duyệt thật LNK đối chứng 38024; thử hết chân cấp 2 LNK (Thủ trưởng); chạy thật A13 (KLCVHT người lập = Bên A tự duyệt) | Vận hành: verify | TB | DEV-SSO | Nếu 38024 vào Chờ duyệt thì Từ chối bằng UI trước khi dọn | BC:59, BC:139, T258:11,35 |
