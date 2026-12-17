# Báo cáo tổng hợp QLNH — 14/12/2026 (bản cuối ngày, mốc docs `9d74ec441`)

> **Cập nhật T-276 — mốc docs: `9d74ec441`** (`origin/main`; đọc cố định bằng `git show 9d74ec441:<path>`). Phần nhập hàng từ `29cbc535a` tới `9d74ec441` gồm 2 commit: `426ec54ed` (vòng 83) và `bbab43557` (vòng 84 R01 + BA bù mục 5b ở `quan-ly-van-ban.md:196`). Kết quả ở **mục 3b**.
>
> **Bản cuối ngày (T-274).** Mốc docs lúc đó: `origin/main` = **`29cbc535a`** (nhánh docs `sactm-v124`, 14/12 07:31 UTC), tiếp theo `8128a12f1` (v82) và `ae442e800`.
> `git diff --stat 8128a12f1 29cbc535a -- docs/nhap-hang docs/danh-muc` không ra thay đổi nào: các commit sau v82 chỉ thuộc phân hệ khác, ngoài QLNH (9 tệp). Vì vậy **72 mục A, số dòng trích và các kết luận không đổi** so với mốc v82; không cần rà lại.
> Tệp tách riêng cùng thư mục: **`task-ton-dong-261214.md`** (flow các việc còn tồn), **`qa-cau-hoi-261214.md`** (chỉ câu gửi BA, 34 câu) và **`cau-hoi-SA-tester-PM-261214.md`** (câu SA/tester/PM + câu đã đóng).
> Tệp này không sửa code, docs/business hay DB.
> **Task tồn đọng (flow A/B/C/D, T-272):** `plan and other/qlnh-14-12-2026/task-ton-dong-261214.md`
> **QA gửi BA:** `plan and other/qlnh-14-12-2026/qa-cau-hoi-261214.md` · **SA / tester / PM:** `plan and other/qlnh-14-12-2026/cau-hoi-SA-tester-PM-261214.md` (tách 14/12 17:20)
> **Số đếm docs đã chốt ở mốc `29cbc535a`:** 72 mục A (21 khớp · 22 chưa triển khai · 20 regression · 9 chờ BA · 0 chưa đối chiếu; A72 đã khớp code theo F.5); 48 task (7 Cao); Q còn mở 28, B còn mở 11. Căn cứ: `tong-hop-3-phan.md` mục F.5 (T-273, đã duyệt) — `ae442e800..29cbc535a` có 5 commit, chỉ `8128a12f1` (v82) chạm `docs/nhap-hang` (16 tệp, đã tính ở F.1–F.4); 4 commit còn lại (`d7bfa3451`, `178cc55ee`, `1e53c25aa`, `d42672cdf`) thuộc phân hệ khác, ngoài QLNH. LEAD kiểm lại bằng `git log`/`git diff --stat` (25 tệp).

## Phạm vi

**Đợt 1 — Rà Jira + verify DEV.**
- Rà 13 issue giao @thuongtd6 chưa Closed.
- Thêm 2 lỗi tester báo riêng.
- Verify DEV 3 lần trong ngày.
- Chi tiết: `plan and other/qlnh-14-12-2026/ra-soat-jira-dev-261214.md`. Bằng chứng: `plans/verify-261214/`.

**Đợt 2 — Rà thay đổi `docs/business` QLNH.**
- Diff `cc9594f99` → `origin/main`, đối chiếu FE/BE + SELECT DEV. Có đối chiếu với đợt rà 11/12 (`plan and other/qlnh-11-12-2026/`).
- Chi tiết: `plans/ra-soat-docs-261214/phan-1-quy-uoc-van-ban.md`, `phan-2-chung-tu-nhap.md`, `phan-3-kiem-ke-luu-kho.md`.
- Bản gộp bỏ trùng: `plans/ra-soat-docs-261214/tong-hop-3-phan.md`.
- **Bổ sung chiều 14/12 (T-266):** diff `cc8d6320a` → `ae442e800`, ghi ở `tong-hop-3-phan.md` mục F. Nguồn: `F-bo-sung-ae442e800-nhap.md` (N1–N12) và `F-bo-sung-ae442e800-kich-ban.md`.

**Đợt 3 — Chiều 14/12 (đã xong, tổng hợp ở đây):**
- T-258: chạy thử A12 trên DEV → `plans/verify-261214/A12-het-chan/ket-luan-T258.md`.
- T-262 / T-264 / T-265: rà PM-2518, PM-2519 → `plans/verify-261214/PM-2518-2519/ket-qua.md`.
- T-263: mapping 18 Jira ↔ docs → `plan and other/qlnh-14-12-2026/mapping-jira-docs-261214.md`.
- T-266, T-269, T-270: diff docs `ae442e800` + v82, kịch bản kiểm thử → `plans/ra-soat-docs-261214/`.

**Căn cứ đối chiếu (đọc lúc 12:20 14/12; docs cập nhật lúc 14:08):**
- Docs: lượt đầu `cc9594f99` → `cc8d6320a`. Lượt bổ sung tới `ae442e800` (fetch 14:08), rồi **`8128a12f1`** (vòng 82, 14:27; ghi "(v82)"). **Mốc chốt báo cáo: `origin/main` = `29cbc535a`** (đã fetch lại lúc làm T-274). `8128a12f1` → `29cbc535a` không đổi `docs/nhap-hang` / `docs/danh-muc`.
- Jira: trạng thái đọc lại cùng lúc.
- Git: mã commit lấy từ nhánh làm việc hiện tại.
- DEV: Playwright + SELECT. Bản FE DEV crawl 08:48; BE suy từ mốc e943c93b8.

**Quy tắc:** chỉ tính "Hoàn thành" khi verify DEV đạt theo yêu cầu của issue.

## 1. Bảng 1 — Công việc đã hoàn thành

| Jira ID/Task | Nội dung | Commit | Kết quả verify | Trạng thái |
|---|---|---|---|---|
| PM-1995 | BBXNKL: Chức vụ Bên A đổi theo Họ tên, lưu đúng xuống DB | Script cấu hình (mã 89da4bc07353, 11/12) + BE c1a9f1452 | DEV lần 2, ba ca đều Đạt. T123 lưu "Phó Chi cục trưởng", T175 lưu "Chi cục trưởng". Gọi API kèm Chức vụ giả thì BE vẫn tính lại đúng. Bản 14093 đã hoàn nguyên | **Hoàn thành** (Jira Closed) |
| PM-2004 | BBXNKLCVHT: tải file giữ đúng đuôi, mở được | FE 4a77aa12 | DEV: .png và .xlsx đúng đuôi, SHA khớp tệp gốc | **Hoàn thành** (Jira Closed). Ca biên .txt thành .pdf nằm ngoài AC |
| PM-2063 | treeRoot trên URL = id QĐ gốc cây | FE 8dbba891 | DEV: mở từ danh sách, từ QĐ con, F5 đều cho treeRoot=37570 | **Hoàn thành** (Resolved) |
| PM-2066 | NHVK không có nút Xóa | FE 84398345 | DEV: chi tiết và danh sách đều không có Xóa | **Hoàn thành** (Resolved) |
| PM-1988 | BBĐC hiện đủ PNK | FE d22685da | DEV: 13106 đủ 13 PNK, 37277 đủ 17, 16338 đủ 8 | **Hoàn thành** (Resolved) |
| PM-2059 | Import kiểu 3: trùng Mã bộ phận thì báo lỗi, không ghi đè | FE 777cab86 | DEV lần 2: file của tester báo "Dòng 6, 7: Mã bộ phận PK-MF-01 bị trùng", lưới giữ nguyên ở cả 2 ca | **Hoàn thành** (Resolved) |
| PM-2065 | Danh sách / file xuất NHVK đúng 7 cột | BE 9e32e0cfb | DEV lần 2: đủ 7 cột, có đủ Đang nhập / Hủy theo phiếu / Hoàn thành | **Hoàn thành** (Resolved) |
| PM-1990 | BBĐC Đã duyệt: nút Đổi người ký chỉ hiện khi người được Hủy bị khóa hoặc rời đơn vị | BE 936c7b4bc, 3e1383a70 | DEV lần 3: 936 (bị khóa) có nút; 36393 (rời đơn vị) có nút; 23441 (còn hiệu lực) không có nút, BE trả 400 | **Hoàn thành** (Resolved) |
| PM-1947 | Việc của tôi hiện giờ giao thực tế | BE a2facd563 | DEV lần 3: đổi người ký 19273 lúc 10:59:12 thì thẻ hiện "vừa được giao" (task tạo 17/11). Đã trả người ký cũ bằng script mã 2ba6d84b699d | **Hoàn thành** (Resolved) |
| PM-2062 | Số NHVK lấy ký hiệu Chi cục theo kho của PNK | BE b2fa9c102 (script cấu hình) | DEV lần 3: NHVK mới ra NHVK/0056/2026/**CC-HN** (trước khi sửa ra CCKVI). Bản test đã xoá mềm | **Hoàn thành** (Resolved chiều 14/12) |
| PM-2023 / PM-2024 (đợt 11/12) | Mẫu in PNK Tích lượng kg; nhãn số có NLS | BE 76a5d76e0 + script DEV (mã a2fe95e8e84c…) | DEV 11/12: PNK 37726 in "10.000.000 kg." | Hoàn thành (Resolved 11/12). Q7 đã đóng: BA chốt **kg** ở vòng 82 T01 (v82), khớp với mẫu đang chạy |
| Lỗi tester 1 | Bấm NHVK rồi bấm PNK: không lấy lại id | FE 521499b8 + 8dbba891 | DEV, 3 kịch bản bằng luong_chicuc3: URL đổi sang /37726…treeRoot=37570, có GET theo id, F5 vẫn đúng | **Không còn tái hiện** |
| Rà docs QLNH | 3 phần (T-238/239/240) + gộp bỏ trùng | — (chỉ đọc) | 66 thay đổi nghiệp vụ đã đối chiếu code + SELECT DEV | **Hoàn thành rà soát** (triển khai: xem Bảng 2 và 3) |

**Thay đổi tài liệu QLNH đã xác nhận đồng bộ với code: 19/66.** Chi tiết là các dòng "Đã khớp code" ở `tong-hop-3-phan.md` mục A, gồm A3, A9, A10, A12, A13, A18, A23, A25, A28, A38, A45, A48, A50, A51, A58, A60, A62, A63, A65.
- A13 mới khớp khi đọc code, chưa chạy thử trên DEV.
- **A12 đã chạy thử trên DEV (T-258): ĐẠT.** Gửi duyệt bị chặn, không chuyển thẳng Đã duyệt: LNK 38024 (Phòng TCKT hết người) và BKPNK 38022 (hết Trưởng điểm kho) đều báo `Bước ký "<bước>" chưa có người giữ vai — không gửi duyệt được.`, chứng từ giữ Dự thảo; BKPNK đối chứng 38021 gửi duyệt 200. Hết chân cấp 2 (Thủ trưởng) của LNK chưa thử. Đối chứng LNK sau ROLLBACK mới kiểm tới hộp Người ký (chưa bấm gửi thật vì DEV lỗi SSO).
- **Sau bổ sung ae442e800 + v82:** **21/72** (thêm A31 do BA chốt kg; A72 khớp code theo F.5 — `bin-card-detail.component.html:77` ô Danh mục kho `disabled`). Số này không đổi ở mốc `29cbc535a`.

## 2. Bảng 2 — Công việc còn tồn đọng

| Jira ID/Task | Nội dung cần xử lý | Nguyên nhân | Mức độ ưu tiên | Hướng xử lý |
|---|---|---|---|---|
| **PM-2064** | Nhánh chỉ có 1 PNK thì tự mở thẳng phiếu (`nhap-hang-vao-kho.md:14`) | FE **16fa1783**: test bằng **dữ liệu thật ĐẠT** trên FE local. Chưa verify trên DEV | Cao | Verify lại trên DEV (1 PNK + F5) |
| Lỗi tester 2 (T-248) | Node "Nhập hàng vào kho" có dữ liệu thì tô đậm | FE **183d40f5** (13:20). Chưa verify trên DEV | TB | Verify trên DEV cùng PM-2064. Lưu ý: docs v82 R03 bỏ badge gộp ở node này (A68/D47); phần tô đậm tên node không bị ảnh hưởng [Inference] |
| **PM-2061** (resolve nhưng AC chưa rõ) | Mô tả: ngày bảo hành dd/mm. **Tiêu đề Jira:** "hoàn thành nhập hàng vào kho vẫn hiển thị button Lưu, nhập từ excel, tải file mẫu" | Phần mô tả đã đạt trên DEV (3 ca). Phần tiêu đề **chưa verify**. Ảnh FE local phiếu Đã duyệt/Hoàn thành cho thấy "Tải file mẫu" vẫn bấm được, Lưu và Nhập Excel bị khóa | Cao | Hỏi tester (Luong Hoang Thi) chốt AC theo tiêu đề hay mô tả. Nếu theo tiêu đề thì kiểm nút "Tải file mẫu" khi Hoàn thành |
| **PM-2039** (fix chưa đủ AC) | File mẫu kiểu 2 thiếu sheet "Bo-phan-theo-loai" | Kiểu 3 đã có sheet (FE 9b868176). Docs `nhap-hang-vao-kho.md:96` chỉ quy định cho kiểu 3 | TB | Chờ BA chốt kiểu 2 có cần sheet hay không |
| **PM-2518** (Jira **Resolved**, không phải "đã sửa") | [DEV - BBKK] Không xem được văn bản (BBKK 38007) | T-262: **không tái hiện** (`/render` và `/render-current-template` của 38007, 37593, 36333 đều 200 PDF). Nguyên nhân gốc **chưa xác định**, cần log `config-engine` / `file-convert` DEV khung 11:28–11:32; [Inference] lỗi tạm thời / môi trường. Không có commit sửa | TB | Phản hồi tester kèm ảnh; nếu gặp lại gửi giờ + traceId. Đề xuất nhỏ (chưa làm): log kèm `docHeaderId` ở `DocTemplateRenderServiceImpl:716`, nút Thử lại ở dialog |
| **PM-2519** (Jira **Resolved**) | [DEV - BBKK] Sửa câu báo khi để trống Tổ kiểm kê | DEV đã báo "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký." (rule `DOC_FIELD_RULE` 14164, trùng nguyên văn `chi-cuc-bb-kk.md:152`; script BE `890f7cb3e`) | TB | BA chốt câu (B4); tester kiểm lại trên DEV |
| Docs mới — **nguy cơ regression** (20 mục) | Ví dụ A2, A6, A11, A15, A20, A21, A27; thêm **A67** (ĐCNB: trần SL theo QĐ giao NV cho cả 2 ca, v82) và **A68** (node NHVK bỏ badge gộp, v82) | Docs mới đi ngược hành vi code hiện tại | Cao (7 task: D1, D3, D4, D5, D8, D9, D48) | Xem Bảng 3 và thứ tự ở mục 5. D3 và D9 chờ BA (Q16, Q3) |
| Docs mới — **chưa triển khai** (22 mục) | Ví dụ A1, A4, A5, A7, A30, A40; thêm **A69** (bản in PNK in tên điểm kho, v82) | Code chưa có | TB/Thấp | 48 task gộp D1–D48 ở `tong-hop-3-phan.md` mục B + F.3. Chưa tạo Jira, chưa triển khai |
| Docs — **chờ BA** (9 mục) + câu hỏi | Q1–Q29 còn mở 28 (Q7 đã đóng; Q6 BA mới trả lời phần hình mẫu, còn thiếu docx gốc; Q8 vẫn mở, DEV có 446 PNK còn Nợ/Có). Phát sinh B1–B12 còn mở 11 (B3 đã đóng) | Docs chưa rõ, mâu thuẫn, hoặc prototype lệch md (A70 TBNH Số HĐ, A71 Thẻ lô cột Ngăn/Lô) | — | Gửi theo `qa-cau-hoi-261214.md` |
| Kịch bản kiểm thử mới (`690d48fcf`) | Phần web của docx nhập hàng không đổi. Thêm I.2 *phiên bản APP* (mã 184–280+) | Code không có app mobile | — | Câu BA B12 (phạm vi app). Nhóm mã 211–271 chưa đối chiếu từng bước |
| Mâu thuẫn giữa 3 báo cáo | Nợ/Có + mẫu C20a-HD; "Tổ trưởng"; BKCH Giám sát; BBKK cấp Nhà kho / nạp hàng; số TKK. **Ca hết chân nội bộ (A12): đã chốt** — T-258 ĐẠT, báo cáo P2 đúng (chặn ở `DocSignerPlanService:443-447`), P1 sai ở R04 | Các nhóm đọc khác nhau | TB | A12 gỡ xong, làm D4/D6 được. Còn Q5 (đổi chữ câu báo theo docs hay giữ). Phần tấn/kg đã gỡ (Q7 đóng) |
| Mapping Jira ↔ docs (T-263) | 18 Jira, 4 điểm kiểm tận mắt. **Một số dòng lỗi thời so với chiều**: PM-2023 còn ghi "Khác, Q7" (Q7 đã đóng kg, v82); PM-2518, PM-2519 còn ghi Open (nay Resolved) | Tệp mapping ghi mốc `ae442e800`, chưa cập nhật | Thấp | Báo cáo này là bản đúng. Không sửa tệp mapping (ngoài phạm vi T-274). Câu Q30–Q35 của mapping đã gộp vào B5–B8 (Q32 = B2, Q34 = B1) |
| Tồn 11/12 | LNK thiếu `PLAN_YEAR` (DEV vẫn thiếu, D45); thứ tự nút LNK (D46); D1 docs `quy-uoc:205` (Q1); PM-2013 hậu tố mã hàng (Q29); `defaultChoice` đổi hành vi BBBGHSO/DSDTQG, nút KNCL hiện 2 lần (chưa xác minh); SIT chưa chạy script nào (SIT timeout) | Chưa có người xử lý | TB/Thấp | Đưa vào lô sau |
| Môi trường / dữ liệu | DEV lỗi SSO "Không truy cập được kho phiên đăng nhập" (400). admin_dtnn đang giữ quyền kho CC-HN (anh chốt giữ; ROLLBACK c4c88a90128f) | Hạ tầng DEV | Cao (chặn verify) | Nhờ người quản DEV kiểm kho phiên |

Commit của phiên song song (anh), ghi để đối chiếu Git, không tính vào bảng: BE `4e4ee1ecd`, FE `c117408a`.

## 3. Bảng 3 — Thay đổi nghiệp vụ từ tài liệu QLNH (gộp theo nhóm)

Bản đầy đủ 72 dòng, mỗi dòng có tệp:dòng docs và code, nằm ở `plans/ra-soat-docs-261214/tong-hop-3-phan.md`: mục A (A1–A66) và mục F (A67–A72, bổ sung `ae442e800` + v82).

| Tài liệu | Thay đổi mới | Ảnh hưởng FE/BE | Tình trạng triển khai |
|---|---|---|---|
| quy-uoc-ql-nk, phan-quyen-ĐCNB, tong-quan (chốt tháng, Đổi người ký, QTK) | Chốt tháng chặn Từ chối và Đổi người ký; liên đơn vị chỉ tính Chi cục lập; ẩn Đổi người ký khi nhánh Kết thúc + chuông "Được giao quyền Hủy"; QTK đơn vị đến không được đổi chân đi; QTK đơn vị đi thấy bản ghi | BE `DocPeriodLockGuard`, `DocSignerAdminService:247-250`, `DocApprovedSignerAdmin`, `DocListVisibilityService`; FE nút / menu | A3, A9, A10 khớp. A1, A4, A5, A7, A8 **chưa triển khai**. A2, A6 **regression** |
| quy-uoc, bbdc, bbgn, bkch, lnk, bkpnk (chuỗi duyệt) | BBĐC/BBGN hình thức khác: bên nhận là cấp Chờ duyệt duy nhất; hết chân nội bộ thì chặn Gửi duyệt; BKCH bỏ qua Giám sát nhập tay; KLCVHT người lập = Bên A được tự duyệt | BPMN `NHAP_LTM_KHAC`, `ApprovalEngine:659`, `DocSignerPlanService:443-447`, test cũ | A12 khớp (**đã chạy thử DEV, T-258 đạt**). A13 khớp (chưa chạy thử). A11, A15 **regression**. A14, A16 **chờ BA** |
| quy-uoc, lnk, bkch (ngày ký) | BKCH ngày phê duyệt ≥ Ngày lập ≤ hôm nay; khóa ô Ngày ký bảng kê; LNK "không thêm" cận trên hôm nay | DB `SIGN_DATE` doc 386 / 400 | A18 khớp. A19 chưa triển khai. A20 **regression** (Q2) |
| tong-quan + 7 chứng từ (cây ĐCNB, Số QĐ) | ĐCNB LT·Muối: QĐ giao NV là văn bản mở nhánh; Số QĐ / Năm KH theo gốc cây; kiểm kê theo QĐ xử lý; Lý do không nhập đủ gắn QĐ xử lý | DB `AP_DOMAIN NHAP_LTM_DCNB`, `SOURCE_REF` nhiều doc; FE cây | A23, A25 khớp. A24, A26 chưa triển khai. A21 **regression**. A22 **chờ BA** |
| **(v82)** tong-quan + lnk, bkch, bbdc, bbgn, klcvht, pnk, tbnh (nguồn điểm kho ĐCNB) | ĐCNB lấy điểm kho, tên hàng và trần SL theo bảng QĐ giao NV, cho cả 2 ca (trong 1 Chi cục / giữa các Chi cục) | DEV doc 401 `TRANSFER_QUOTA_QTY`: đã có nhánh `WH_ASSIGN`, nhưng nhánh mở bằng QĐ ĐCNB vẫn lấy dòng *Đến*, nhãn cũ | A67 **regression** (D48, Cao; gộp D9) |
| tong-quan, pnk, nhvk, qdnh (serial) | Chỉ chặn serial với mặt hàng có cờ quản lý serial; thêm "Không áp dụng"; NHVK 1 PNK thì mở thẳng; **(v82)** node NHVK không có badge gộp | BE `DocImportSerialRules`, `DocExecutionStatusService`; FE danh sách / cây `import-tree-doc-nodes.ts:302-345` | A27, A68 **regression** (D8 Cao, D47). A29 = PM-2064: test dữ liệu thật đạt, chưa verify DEV |
| phieu-nhap-kho (mẫu in C20a-HD) | Bố cục C20a-HD, khối ký 5 ô, bỏ Nợ/Có; Tích lượng **kg** (v82 T01); Bộ phận / Địa điểm chỉ in tên điểm kho (v82 R04) | BE docx `PNK-261211.docx` + `TEMPLATE_PATH`; DB tắt trường | A31 **khớp** (kg). A30, A69 chưa triển khai. A32, A33 **regression** (446 PNK cũ còn Nợ/Có, Q8) |
| Prototype thong-bao-nhap-hang, the-lo-hang (lệch md) | TBNH thêm Số hợp đồng + Ngày ký HĐ; Thẻ lô tách cột Ngăn / Lô, đổi tiêu đề thành "Số văn bản" | — | A70, A71 **chờ BA** (B9, B10) |
| bkch, bbdc, bbgn | BKCH lọc Điểm kho theo HĐ; BBĐC đơn giá BQ gia quyền mọi hình thức; BBGN tổng theo ĐVT; BBGN đại diện NCC tự điền | DB doc 400 / 281 / 403, mẫu in | A38 khớp. A34, A37 chưa triển khai. A35, A36 **regression** |
| chi-cuc-bb-kk, qd-nhap-hang, qlvb (kiểm kê) | BBKK chọn từ cấp Nhà kho; nạp hàng theo (điểm kho × tên hàng); hàng thừa đúng mặt hàng lô; câu báo bảng rỗng; Loại kiểm kê lệch chỉ cảnh báo | DB field 12475 / 23797 / lưới 1196; `DocStocktakeUniqueGuard` | A28 khớp. A40–A43 chưa triển khai. A39 **regression** |
| the-kho, the-kiem-ke, the-lo-hang | Mã QHNS nhập tay; số TK/TKK; Số thẻ làm số trình ký ngoài; Số tờ tự đánh; Ghi chú dòng Thẻ KK; Thẻ lô CLKK theo QĐ xử lý; Thủ kho theo phân quyền; "Loại {mặt hàng}"; "Tổ trưởng" | Migration `STOCK_CARD`, `BinCard*`, `StockCard*`, `LotCard*`, BPMN Thẻ KK | A45, A48, A50, A51 khớp. A55 chưa triển khai. A17, A44, A47, A53, A54 **regression**. A46, A49, A52 **chờ BA**. A72 (v82, Thẻ kho ô Danh mục kho Readonly) **khớp** (F.5) |
| tong-quan, quan-ly-van-ban (danh mục, QLVB, QĐ xuất) | Đổi tên menu Danh mục; lọc QLVB theo Loại / Trạng thái thực hiện; icon Tải file; QĐ Chi cục xuất bắt buộc căn cứ; văn bản Cấp Thủ tướng | DB `MENU_ITEM`, doc 339; FE QLVB | A58, A60, A62, A63, A65 khớp. A56, A57, A59, A61 chưa triển khai. A66 **regression** [Unverified]. A64 **chờ SA** |

## 3b. Vòng 83–84 Nhập hàng (mốc `9d74ec441`, T-276)

Nguồn docs: `426ec54ed` (vòng 83), `bbab43557` (vòng 84). Kết luận code lấy từ T-275 (`plans/ra-soat-docs-261214/vong-83-tac-dong.md`; chỉ đọc code + SELECT DEV). LEAD kiểm lại 3 điểm: DEV `AP_DOMAIN` id 2426 `quota-grid-keys` không có `WH_ASSIGN`; `DocStocktakeUniqueGuard.java:14,21` chỉ chặn Đã duyệt/Chờ duyệt; `chi-cuc-bb-kk.md:69,84,109` đúng câu vòng 83 R03.

| Ý | Luật docs | Kết luận code (T-275) | Sửa ở đâu | Task |
|---|---|---|---|---|
| 83 R01 | Chỉ tiêu đối chiếu khi Kết thúc nhập hàng nhánh ĐCNB = tổng Số lượng theo Tên hàng của bảng QĐ giao NV, cả hai ca (`qd-nhap-hang.md:194`) | **Lệch** — `DocImportQuotaService.shortfalls` (`:152-173`) lấy chỉ tiêu từ QĐ cấp trên (dòng *Đến* của văn bản gốc); nhánh dự phòng cũng rỗng vì `quota-grid-keys` không có `WH_ASSIGN` | BE + config (khóa riêng cho ĐCNB, không sửa khóa dùng chung) | V83-R01 |
| 83 R02 | QĐ giao NV ĐCNB **chặn lưu** khi tổng theo Tên hàng vượt dòng *Đến* của văn bản căn cứ (`quan-ly-van-ban.md:196` mục 5b, BA bù ở `bbab43557`) | **Lệch một phần** — `DocBasisQuantityValidator` (`:44-134`) đã chặn lưu; ca giữa các Chi cục khớp; ca căn cứ QĐ ĐCNB Chi cục còn so từng điểm kho (`checkGroup` `:119-126`), chặt hơn "tổng các dòng Đến" | BE | V83-R02 |
| 83 R03a | BB kiểm kê: **vị trí chồng nhau** cũng là trùng; không tính Từ chối / Đã hủy (`chi-cuc-bb-kk.md:84`) | **Lệch** — `DocStocktakeUniqueGuard` so bằng nhau `WAREHOUSE_ID`, không xét cha/con; chỉ chặn Đã duyệt + Chờ duyệt (Dự thảo lọt). Luật `UNIQUE_SCOPED` trên DEV cũng so bằng nhau | BE (+ đối chiếu luật DB để không báo hai lần) | V83-R03a |
| 83 R03b | Ngăn/Lô ghi **theo từng dòng** ở form, bản in BBKK và 2 Báo cáo kiểm kê (`chi-cuc-bb-kk.md:109`, `chi-cuc-bc-kk-de-xuat.md:70`, `chi-cuc-bc-kk-khong-cl.md:70`) | **Chưa có** — lưới `STOCKTAKE_RESULT` không có cột Ngăn/Lô; nguồn nạp gộp theo hàng × đơn giá trên cả cây con | DB/config + BE + FE | V83-R03 |
| 83 R03c | Dòng hàng thừa **bắt buộc chọn Ngăn/Lô**; luật lô có hàng / lô trống xét theo ngăn/lô của dòng (`chi-cuc-bb-kk.md:69`) | **Chưa có** — không có cột Ngăn/Lô nên chưa bắt buộc được | DB/config + BE + FE (đi cùng R03b) | V83-R03 |
| 83 T01 | Chỉ người ký được gán ở chân đơn vị đi nhận Thông báo / Việc của tôi (`phan-quyen-dieu-chuyen-noi-bo.md:137`) | **Khớp** — Việc của tôi lọc `assignee = username` (`MyWorkServiceImpl.java:125`); thông báo gửi `task.assignee()` (`SignRequestNotifier.java:87,95`) | — | — |
| 84 R01 | Nhánh ĐCNB khi văn bản gốc bị thay: chỉ tiêu và trần số lượng theo **QĐ giao NV hiện hành**; gốc mới bỏ dòng Chi cục thì chỉ tiêu 0, chặn Lệnh/Phiếu (`qd-nhap-hang.md:203`) | Chỉ tiêu: **Lệch** (sửa chung với V83-R01). Gốc bỏ dòng ⇒ 0: **Khớp**. Trần Lệnh/Phiếu khi gốc bị thay: **Khớp**. Trần khi chính QĐ giao NV bị thay: **chưa kiểm chứng**, cần test | BE (chung V83-R01); DB nếu test lỗi | V83-R01, V84-test |
| 84 T01 | Bù mục 5b `quan-ly-van-ban.md:196` bị sót ở 83 R02 | Không phải luật mới — cùng nội dung 83 R02 | — | — |

**LEAD chốt theo md (không gửi câu hỏi BA):**
- **R02:** ca căn cứ QĐ ĐCNB Chi cục so **tổng** Số lượng theo Tên hàng với tổng các dòng *Đến*, bỏ so từng điểm kho — theo mục 5b `quan-ly-van-ban.md:196` ("QĐ điều chuyển nội bộ Chi cục: tổng các dòng *Đến*").
- **R03b:** BB chọn cấp Nhà kho/Ngăn thì **mỗi ngăn/lô một dòng** (một hàng × đơn giá ở nhiều ngăn/lô thì tách dòng) ở form, bản in và 2 BC KK — theo `chi-cuc-bb-kk.md:109` ("mỗi dòng ghi ngăn/lô con tương ứng").

## 4. Đối chiếu, gộp trùng
- **PM-2064 = D18 = A29:** cùng một yêu cầu xuất hiện ở cả 2 đợt, tính 1 lần (ở Bảng 2).
- **D8** (serial theo cờ) gộp P1-J10 + P2-T1. Ảnh hưởng PM-2065, 2066, 2059, 2039, nên khi làm phải chạy lại verify các issue này.
- **D4** (BBĐC/BBGN hình thức khác) gộp P1-J4 + P2-T6. Liên quan PM-1990 / 1947 / 1988, đã Done; sửa D4 có thể làm đổi hành vi đã verify.
- **PM-2023 ↔ Q7:** **đã gỡ**. Vòng 82 T01 BA chốt in kg, khớp PM-2023. Không mở lại PM-2023.
- **D47 ↔ T-248:** T-248 tô đậm tên node NHVK; D47 bỏ badge gộp của cùng node. Hai việc cùng sửa `import-tree-doc-nodes.ts`, nên khi làm D47 phải chạy lại spec T-248.
- **Tồn 11/12 đã đóng:**
  - Cây kho chỉ lọc theo `CAN_VIEW`.
  - D2 dữ liệu PM-1602 (anh chốt để nguyên).
  - PM-2004 và PM-1988 đã verify DEV Đạt (bản gộp docs ghi "chưa xác minh" là thiếu, đã sửa ở đây).

## 5. Kết luận và kế hoạch

**Số liệu:**
- **Mốc docs chốt:** `9d74ec441` (T-276; trước đó `29cbc535a`). Số đếm 72 mục A / 48 task bên dưới là ở mốc `29cbc535a`; vòng 83–84 tính riêng ở mục 3b.
- **Vòng 83–84 (T-275):** 7 ý luật — 1 khớp (83 T01), 4 lệch (83 R01, 83 R02 một phần, 83 R03a, 84 R01 phần chỉ tiêu), 2 chưa có (83 R03b, R03c). Quy ra 4 task code V83-R01, V83-R02, V83-R03a, V83-R03 (B.2 trong `task-ton-dong-261214.md`) + 1 việc test V84-test (A). Không thêm câu hỏi BA (R02, R03b LEAD chốt theo md). QA: mục 5b R02 đóng (BA bù ở `bbab43557`); Q18 đóng vì vòng 83 R03 đã trả lời (`chi-cuc-bb-kk.md:84`) → Q còn mở 27.
- **Đã rà:** 15 Jira (13 ban đầu + PM-2518, PM-2519 mới; mapping T-263 rà 18 Jira, thêm PM-2024, PM-2013, PM-2023), 2 lỗi tester, 72 thay đổi nghiệp vụ (66 + 6 bổ sung ae442e800/v82), 11 mục tồn 11/12.
- **Hoàn thành thực sự** (verify DEV đạt): **10 issue**.
  - PM-1995, 2004, 2063, 2066, 1988, 2059, 2065, 1990, 1947, 2062.
  - PM-2062: anh đồng ý, đã chuyển Jira sang Resolved (Fixed) lúc chiều 14/12.
  - PM-2518: không tái hiện trên DEV (T-262, render 200); anh đồng ý ~15:05, LEAD chuyển Open → Assigned → In Progress → Resolved (Fixed). PM-2519 anh đã Resolved.
  - Cùng với đó: lỗi tester 1 không còn tái hiện, PM-2023 và PM-2024 đã xong từ 11/12.
- **Còn tồn (Jira/tester): 4** (PM-2518/2519 đã Resolved nên không tính; xem `task-ton-dong-261214.md`).
  - PM-2064: test dữ liệu thật ĐẠT trên FE local (16fa1783). Chưa verify DEV.
  - Lỗi tester 2 (T-248): FE 183d40f5. Chưa verify DEV.
  - PM-2061: chưa rõ AC.
  - PM-2039: chờ BA.
- **Commit kèm theo:** BE `890f7cb3e` (script PM-2519, DEV đã có rule 14164) và `4e4ee1ecd`; FE `c117408a`.
- **Docs** (72 mục, mốc `29cbc535a`; nội dung nhập hàng = v82):
  - 21 mục khớp code (gồm A72).
  - 22 chưa triển khai.
  - 20 có nguy cơ regression.
  - 9 chờ BA.
  - 0 chưa đối chiếu.
  - Quy ra 48 task gộp (7 ưu tiên Cao).
  - Câu hỏi (mốc `29cbc535a`): Q1–Q29 còn mở 28, B1–B12 còn mở 11; ở mốc `9d74ec441` Q còn mở 27 (Q18 đóng).
- **Chờ verify DEV / xác nhận:**
  - PM-2064 + T-248: chờ verify DEV.
  - A12: **đã đạt** (T-258). Còn A13 và hết chân cấp 2 LNK chưa chạy thật.
  - PM-2518: chờ log DEV nếu tester báo lại.
  - PM-2061: chờ tester.
  - PM-2039: chờ BA.
  - 27 câu Q và 11 câu B gửi BA/SA (mốc `9d74ec441`).

**Thứ tự ưu tiên đề xuất:**
1. ~~Chạy T-252 (PM-2064 với dữ liệu thật)~~: đã ĐẠT.
2. Verify PM-2064 và node tô đậm trên DEV.
3. ~~Rà PM-2518 / PM-2519 (T-262)~~: xong. Còn lại: xin log DEV 11:28–11:32 cho PM-2518.
4. Chốt AC PM-2061 với tester. (PM-2062 đã Resolved.)
5. Gửi BA 27 câu Q + 11 câu B (tệp `qa-cau-hoi-261214.md`). ~~T-258 chạy thử A12~~: xong, đạt.
6. Lô docs ưu tiên Cao làm được ngay, không chờ BA:
   - D8 serial theo cờ.
   - D1 chốt tháng chặn Từ chối và Đổi người ký.
   - D4 BBĐC/BBGN hình thức khác, sau bước 5.
   - D5 BKCH bỏ qua Giám sát, chờ Q10 về dấu bắt buộc.
   - D3 và D9 chờ BA (Q16, Q3).
   - Mới từ v82: D48 (trần SL ĐCNB theo QĐ giao NV, làm cùng D9) và D47 (bỏ badge gộp NHVK, làm cùng D8).
   - Mới từ vòng 83: V83-R01 (chỉ tiêu ĐCNB, cùng vùng code với D48), V83-R02, V83-R03a (+D22), V83-R03 (Ngăn/Lô theo dòng, độ khó cao).

**Làm tiếp được ngay (trong phạm vi đã giao):**
- T-252 tự chạy tiếp khi DEV đăng nhập lại.
- Bộ câu hỏi BA đã viết (`qa-cau-hoi-261214.md`) để anh gửi.

**Cần anh xác nhận:**
- (b) ~~Chuyển PM-2062 sang Resolved.~~ Đã làm (anh đồng ý).
- (c) Mở lô triển khai docs: chọn D1, D8, D4… và có tạo Jira hay không.
- (d) Rà PM-2518 / PM-2519.
- (e) Ai hỏi tester về AC PM-2061.
