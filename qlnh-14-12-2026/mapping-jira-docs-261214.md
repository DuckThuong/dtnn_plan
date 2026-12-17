# Mapping Jira ↔ docs QLNH — 14/12/2026 (T-263, gộp phần A T-267 + phần B T-268)

> **Phạm vi:** 18 Jira: PM-1995, 2004, 2063, 2066, 1988, 2059, 2065, 1990, 1947, 2062, 2064, 2061, 2039, 2023, 2024, 2013, 2518, 2519. Kèm 4 điểm phải kiểm tận mắt (a)–(d).
> **Nguồn:** phần A (9 Jira + điểm b) do LINHDT101 kiểm; bản đầy đủ ở `mapping-jira-docs-261214-phan-A.md`. Phần B (9 Jira + điểm a, c, d) do THUONGTD6 kiểm. Người gộp đã tự kiểm lại các trích dẫn then chốt của điểm (b) trên cả hai ref: bbdc:8, :69; quy-uoc:95, :120, :155, :163. Cũng đã kiểm PM-1988 đang Closed và `3e1383a70`, `d22685da` đã ở origin/main.
> **Cập nhật 16/12 theo T-360 (T-368).** ⚠: các dòng dưới đây là bản 14/12 — khi lệch, theo `bao-cao-tong-hop-261214.md` (BC):** PM-2023 không còn "Khác, Q7" — Q7 đã đóng, BA chốt **kg** (v82 T01, `phieu-nhap-kho.md:210-211`; BC dòng "Mapping Jira ↔ docs"); PM-2518 và PM-2519 trên Jira nay đều **Resolved** (không còn "Open"; BC Bảng 2). Phần thân tệp giữ nguyên làm lịch sử.
> **Chỉ đọc:** không sửa code/docs, không ghi DEV, không SIT, không push. Có một lần SELECT trên DEV (`DOC_FIELD_RULE` 14164). Tệp không chứa mật khẩu.

## 0. Mốc và cách kiểm

| Mục | Giá trị |
|---|---|
| Docs `docs/business` | Baseline `cc9594f99` (11/12 01:21 UTC). "Nay" lúc kiểm là `origin/main` = `ae442e800` (14/12 06:31 UTC). Lúc gộp, ref cục bộ `origin/main` đã là `0fc51e22f` (14/12 07:18 UTC). `git diff --stat ae442e800 0fc51e22f -- docs/nhap-hang docs/danh-muc` không ra thay đổi nào (các commit mới chỉ thuộc QLCL), nên trích dẫn và số dòng giữ nguyên. |
| Bản nháp ghi `cc8d6320a` | Đã cũ. Từ `cc8d6320a` đến `ae442e800`, trong `docs/nhap-hang` + `docs/danh-muc` chỉ đổi 3 tệp: `luu-kho/the-lo-hang.md` (4 dòng), `phieu-nhap-kho.md:210` và `danh-muc-hang-dtqg.md` (+1 dòng). Không dòng nào được trích bị đổi. |
| Jira | `node tools/dev-sql-runner/jira-search.js --issue DTNN_2026_PM-xxxx`, đọc ngày 14/12 (mô tả + bình luận). **Chưa mở ảnh đính kèm.** |
| Commit | `git log` và `git branch -r --contains` trong `code/backend`, `code/fe-angular`, trên ref cục bộ, không fetch. Chỉ tính là "đã ở main" khi `origin/main` chứa commit. |
| Trích dẫn | Nguyên văn, lấy bằng `git -C docs/business show <ref>:<path>`; `…` là phần đã cắt. `tệp:dòng` tính theo **origin/main**. Nếu baseline lệch số dòng thì ghi riêng. |
| `[mới]` | Có ở origin/main nhưng baseline `cc9594f99` không có, tức là đổi trong khoảng 11/12 đến 14/12. Brief gọi là "[mới 14/12]". |
| `[Inference]` | Suy luận của người kiểm, chưa có bằng chứng trực tiếp. |

**Viết tắt** (gốc `docs/business/docs/`):
- `klcvht` = `nhap-hang/nhap-hang/quan-ly-nhap-kho/bien-ban-xac-nhan-klcvht.md`
- `bbdc` = `nhap-hang/nhap-hang/quan-ly-nhap-kho/bien-ban-doi-chieu.md`
- `bbgn` = `nhap-hang/nhap-hang/quan-ly-nhap-kho/bien-ban-giao-nhan.md`
- `pnk` = `nhap-hang/nhap-hang/quan-ly-nhap-kho/phieu-nhap-kho.md`
- `nhvk` = `nhap-hang/nhap-hang/quan-ly-nhap-kho/nhap-hang-vao-kho.md`
- `lnk` = `nhap-hang/nhap-hang/lenh-nhap-kho.md`
- `bbkk` = `nhap-hang/nhap-hang/quyet-dinh/chi-cuc-bb-kk.md`
- `quy-uoc` = `nhap-hang/_quy-uoc/quy-uoc-ql-nk.md`
- `phan-quyen` = `nhap-hang/_quy-uoc/phan-quyen-dieu-chuyen-noi-bo.md`
- `tong-quan` = `nhap-hang/0-thiet-ke-tong-quan.md`
- `chung-tu` = `danh-muc/chung-tu.md`
- `dmh` = `danh-muc/danh-muc-hang-dtqg.md`

**Số dòng baseline khác main:**
- `tong-quan`: main :362/:365/:369/:414/:611 tương ứng baseline :351/:354/:358/:403/:601.
- `bbkk`: main :123, :152 tương ứng baseline :122, :151.
- `nhvk`: dòng 1–121 cùng số ở hai bản; hàng "Không áp dụng" chỉ có ở main :122.
- `dmh`: main :140 tương ứng baseline :45.
- `phan-quyen:57` (câu về QTK đơn vị đến) không có ở baseline.
- `pnk`, `quy-uoc`, `bbdc`, `bbgn`: các dòng được trích có cùng số ở hai bản.

**Q-x:** Q1–Q29 là số trong `plans/ra-soat-docs-261214/tong-hop-3-phan.md`. Câu hỏi mới dùng số đề xuất **Q30–Q35**. Các số này **chưa** được ghi vào `tong-hop-3-phan.md`, vì việc này không sửa tệp đó.

## 1. Bảng mapping 18 Jira

Kết luận gồm: **Khớp** / **Khác** / **Mở rộng-thu hẹp** / **Không nhắc**.

| Mã Jira (trạng thái 14/12) | Tiêu đề | Jira yêu cầu | Đã xử lý (commit) | Docs hôm nay (tệp:dòng, trích) | Kết luận | Khác thế nào / việc cần làm / câu hỏi BA |
|---|---|---|---|---|---|---|
| **PM-1995** (Closed) | [BBXNKLCVHT] Bên A – Chức vụ chưa tự đổi theo người đại diện | Chọn Chi cục trưởng thì Chức vụ = "Chi cục trưởng"; chọn Phó thì "Phó Chi cục trưởng" | BE `c1a9f1452` (11/12 16:10, `DocFieldPolicyService` + test) và script `update-nhap-hang-261211-bbxnkl-chuc-vu-ben-a.sql` trong BE `b510ae06a`. DEV: `ra-soat-jira-dev-261214.md` lần 2, 3 ca Đạt | klcvht:102, baseline và main giống hệt: "**Tự điền theo vai của user đã chọn ở Bên A — Họ tên** (*Chi cục trưởng* hoặc *Phó Chi cục trưởng*; BA chốt vòng 53 R06)". [mới] klcvht:56, :61 | **Khớp** | klcvht:56, :61 [mới] chỉ nói người lập trùng Bên A thì tự Gửi duyệt + tự Phê duyệt (vòng 77 R07), không đụng ô Chức vụ. Không phát sinh việc. Liên quan **Q13** |
| **PM-2004** (Closed) | [BBXNKLCVHT] File tải xuống không xem được sau Tải file | Tải file giữ đúng định dạng (.png…), mở được | FE `4a77aa12` (11/12 11:57; theo bình luận Jira, lên DEV 13/12) | klcvht:63 "Xem, Tải file, **Hủy văn bản**"; klcvht:141 "Tên file \| Tên file đã tải lên". Không có "đuôi", "định dạng tệp/file", ".png", ".pdf" trong klcvht | **Không nhắc** | Docs không quy định đuôi tệp. Không phát sinh việc |
| **PM-2063** (Resolved) | [QLNH] Lưu sai treeRoot | URL `treeRoot` = id QĐ gốc cây (37570), không phải id NHVK (37784) | FE `8dbba891` (14/12 00:46). Bình luận Jira: DEV 14/12 Đạt | quy-uoc:479 chỉ có tham số URL của prototype (`flow`, `hinhThuc=khac`, `loaiHang`, `nhanh`), không có `treeRoot`. Grep `treeRoot` trong `docs/nhap-hang`: 0 kết quả | **Không nhắc** | Không phát sinh việc |
| **PM-2066** (Resolved) | [NHVK] Màn chi tiết có nút "Xóa" | Chỉ Xem / Chỉnh sửa (Sửa chỉ khi PNK Dự thảo) | FE `84398345` (13/12 23:26, đã ở main). DEV lần 1: đã hết nút Xóa | nhvk:94-98: bảng nút chỉ có *Tải file mẫu · Nhập từ Excel · Lưu*. nhvk:110 "Phiếu không sửa lại được nên không có thao tác xóa tay ở màn này.". nhvk:116 "**Thao tác:** Xem / Sửa (…**Sửa bị khóa khi Phiếu nhập kho không còn ở trạng thái Dự thảo**…)". Không đổi so với baseline | **Khớp** | Docs không có câu cấm "Xóa" tường minh; "không có Xóa" là suy ra từ bảng nút `[Inference]`. Docs vẫn cho xóa **dòng serial** khi PNK Dự thảo (nhvk:12, :84). Không phát sinh việc. Có rủi ro regression khi làm D8 |
| **PM-1988** (**Closed**) | [BBĐC] Hiển thị đủ PNK ở Bảng chi tiết đối chiếu | Cột "Số chứng từ nhập" hiện đủ, không phải hover | FE `d22685da` (10/12 17:50; `dynamic-document-workspace.component.ts`, `isExpandedGridText` cho `RECONCILE_LINES/IMPORT_VOUCHER_NO` + test) | bbdc:146, baseline và main giống hệt: "\| Số chứng từ nhập \| Tự động (khóa) \| **Chính là số Phiếu nhập kho** liên quan (VD: `01, 02`) \|" | **Khớp** | bbdc:155-156 [mới] nói về đơn giá gia quyền, không liên quan cột này (thuộc **Q11**). Không phát sinh việc |
| **PM-2059** (Resolved) | [NHVK] Import Excel kiểu 3 trùng Mã bộ phận | Mã bộ phận trùng trong file thì báo lỗi, nêu dòng trùng, không import | FE `777cab86` (13/12 23:30, đã ở main). DEV lần 2: "Dòng 6, 7: Mã bộ phận PK-MF-01 bị trùng", lưới giữ nguyên | nhvk:97 "Kiểu 3 **gộp theo Serial thiết bị**; … chỉ gán serial vào bộ phận khớp **Mã bộ phận** trong file. **Thay thế toàn bộ** dữ liệu hiện có". nhvk:106 "**Số serial không được trùng trên toàn hệ thống**…" (nói về trùng serial, không phải Mã bộ phận). Không đổi so với baseline | **Mở rộng-thu hẹp** (code thêm luật, không trái docs) | Docs không có luật về trùng Mã bộ phận. Đề xuất BA bổ sung vào nhvk:97 → **Q35** |
| **PM-2065** (Resolved) | [NHVK] Danh sách / Xuất danh sách thừa cột "Trạng thái thực hiện" | 7 cột; Trạng thái gồm Đang nhập / Hoàn thành / Hủy theo phiếu | BE `9e32e0cfb` (13/12 23:33, đã ở main). DEV lần 2: 7 cột đúng | nhvk:114 "**Cột:** STT · Số phiếu nhập kho · Số QĐ mở nhánh · Kiểu quản lý serial · Số lượng thực nhập · Số lượng đã nhập serial · Trạng thái (Đang nhập / Hoàn thành / Hủy theo phiếu)." (không đổi). **[mới]** nhvk:122 "\| **Không áp dụng** \| Mặt hàng của phiếu không tích *Quản lý theo số serial* … (BA chốt vòng 78 R02, 11/12/2026) \|" | **Khớp** về 7 cột; docs mới **mở rộng** trạng thái | Docs chưa nói cột Trạng thái của danh sách / file xuất có hiện "Không áp dụng" hay không. Phải chốt trước khi làm D8 → **Q33** |
| **PM-1990** (Resolved) | [BBĐC – ĐCNB] BBĐC Đã duyệt vẫn hiện "Đổi người ký" dù người được Hủy (bên giao) chưa bị khóa / chưa rời đơn vị | Ẩn nút khi người được Hủy còn hiệu lực; chỉ hiện khi tài khoản bị khóa hoặc người đó rời đơn vị (Jira dẫn quy-uoc:95) | BE `936c7b4bc` (9/12 18:23) + `3e1383a70` (10/12 11:23, xét rời đơn vị theo kho của bước ký). DEV lần 3: 936 và 36393 có nút; 23441 không có nút, API trả 400 | quy-uoc:95 (cả hai bản): "riêng khi **tài khoản người Phê duyệt gần nhất (người được Hủy) bị khóa / không còn thuộc đơn vị**, **Quản trị kho** được **Đổi người ký** ở bản **Đã duyệt**". [mới] quy-uoc:95 "trừ khi nhánh đã Kết thúc (BA chốt vòng 77 R05…): … ẨN Đổi người ký ở bản *Đã duyệt* (trừ *Báo cáo kết quả*) …; tháng đã chốt cũng chặn Đổi người ký". [mới] quy-uoc:97, phan-quyen:57: QTK đơn vị đến KHÔNG được đổi chân đi. [mới] quy-uoc:219 | **Khớp** với ca Jira; docs mới **Mở rộng-thu hẹp** | Docs mới thêm 3 điều kiện: (1) ẩn khi nhánh Kết thúc; (2) chặn khi tháng đã chốt; (3) QTK đơn vị đến không đổi chân đơn vị đi. Điều (3) trùng đúng ca Jira (QTK Chi cục KV III đổi chân bên giao ĐK6.KV2). Code origin/main: `DocApprovedSignerAdmin.java:79-85,141-150` chỉ dùng `canAdminister`, chưa phân biệt đi/đến; `:133` có `!guards.cancelLocked`; chưa thấy kiểm tháng chốt trong 2 tệp đã đọc. Nối A6, D1–D3, **Q16, Q1, Q30**. Điểm (b): không trái, xem §2(b) |
| **PM-1947** (Resolved) | [VIỆC CỦA TÔI] Lỗi hiển thị thời gian giao việc | Thời gian giao = thời điểm giao thực tế, kể cả sau khi Đổi người ký | BE `a2facd563` (9/12 17:22, `MyWorkServiceImpl` + `TaskAssignmentTimes`). DEV lần 3: 19273, 10:59:12 | tong-quan:369 (giống hệt baseline): "Việc đang chờ duyệt", cột "Ngày của việc (dùng để lọc, xuất Excel)" = "**Ngày gửi duyệt**". [mới] tong-quan:362 "Khi Quản trị kho **Đổi người ký** lúc *Chờ duyệt* (bị chặn nếu tháng đã chốt — BA chốt vòng 77 R05): thông báo của người cũ **hết**, sinh thông báo cho người mới." | **Không nhắc** mốc giao thực tế; tên mốc khác một chút | Docs lọc / xuất theo "Ngày gửi duyệt". BE lọc và sắp xếp theo `assignedAt` (`MyWorkServiceImpl:101,162`); FE chỉ truyền `fromDate/toDate`. Chỗ lệch này có từ trước, không phải do docs hôm nay → **Q31** |
| **PM-2062** (Resolved 14/12 13:14) | [NHVK] Cấu hình mã phiếu NHVK không đúng | Số NHVK lấy ký hiệu Chi cục (CC-KV3), không lấy mã đơn vị người lập | BE `b2fa9c102` (13/12 23:38, script `update-nhvk-so-chi-cuc-pm2062-261213.sql`). DEV lần 3: NHVK 37988 `NHVK/0056/2026/CC-HN` | chung-tu:138 (không đổi): "- `{ChiCuc}` = **mã đơn vị trong Danh mục kho** (vd `CC-HN`); không khai riêng ở màn này." Grep "NHVK/", "Số NHVK" trong nhvk, quy-uoc, tong-quan: 0 kết quả | **Khớp** (theo luật chung) | Docs không có câu riêng cho NHVK. Không phát sinh việc |
| **PM-2064** (Resolved) | [NHVK] URL còn `create?docCode=NHVK`; F5 báo "Nhánh chưa có phiếu nào." | Link theo chứng từ; F5 giữ đúng trang; nhánh có 1 PNK thì mở thẳng phiếu | FE `521499b8` (14/12 00:44, **đã ở main**): link + F5. FE `16fa1783` (14/12 11:08, ca 1 PNK): có trên `origin/thuongtd6/feat/update-qlnh`, **chưa ở main** | nhvk:14 "(nhánh chỉ có 1 phiếu thì mở thẳng phiếu đó — BA chốt vòng 49 R02; đồng bộ vòng 55 T07)". nhvk:22 "nhánh chỉ có 1 PNK thì **mở thẳng** phiếu đó (BA chốt vòng 49)." Không đổi so với baseline | **Khớp** | Jira đã Resolved nhưng ca 1 PNK chưa lên DEV. Việc cần làm: đưa `16fa1783` lên main, deploy rồi verify. Không phải việc của docs |
| **PM-2061** (Resolved) | "hoàn thành nhập hàng vào kho vẫn hiển thị button Lưu, nhập từ excel, tải file mẫu" | Theo mô tả: import ngày bảo hành 11/12/2026 lại hiện 12/11/2026; mong muốn dd/mm/yyyy | BE `56dc31afa` (13/12 23:34, đã ở main): file mẫu để cột ngày ở dạng chữ. DEV lần 2: 3 ca đều đọc đúng dd/mm. **Phần tiêu đề chưa có commit** | nhvk:62, :69 "Bảo hành từ / đến ngày \| Nhập (dd/mm/yyyy)". Phần tiêu đề so với nhvk:18, :22: xem §2(d) | Mô tả **Khớp**; tiêu đề **Khác** | Tiêu đề và mô tả nói hai việc khác nhau. Tiêu đề muốn khóa nút theo trạng thái "Hoàn thành" của NHVK và khóa cả Tải file mẫu, trái nhvk:18, :22 → **Q32** (hỏi tester/BA) |
| **PM-2039** (**In Progress**) | [NHVK] File mẫu thiếu sheet "Bo-phan-theo-loai" | Theo bình luận dev, tệp đính kèm là `Mau_serial_tb.xlsx` (kiểu 2) | FE `9b868176` (13/12 23:30, đã ở main): chỉ sửa kiểu 3, đổi tên sheet phụ. Dev chờ BA chốt kiểu 2 (bình luận 14/12 00:59) | nhvk:96: kiểu 3 "…kèm **sheet phụ "Bo-phan-theo-loai"** liệt kê bộ phận của mặt hàng trên phiếu…"; kiểu 2 chỉ có "Serial thiết bị · Bảo hành từ/đến". Không đổi so với baseline | **Khác** (Jira đòi rộng hơn docs) | Kiểu 2 không có bộ phận (nhvk:64-69), nên sheet phụ không có gì để liệt kê `[Inference]` → **Q34**. Giữ In Progress tới khi BA trả lời |
| **PM-2023** (**Closed** 11/12 18:43) | [PNK] Xem văn bản: tích lượng đang để m² | "Theo tài liệu phải hiện là kg" | BE `76a5d76e0` (11/12 15:20, đã ở main): mẫu `PNK-261211.docx` + script đổi m² → kg. DEV 11/12: PNK 37726 in "10.000.000 kg." | **[mới]** pnk:211 in "(tấn)", baseline in "(kg)". pnk:94 và quy-uoc:36 vẫn dùng kg. Xem §2(a) | **Khác** → *cập nhật 16/12: đã đóng, BA chốt kg (v82 T01, `phieu-nhap-kho.md:210-211`; BC dòng "Mapping Jira" + Bảng 1 A31)* | Docs đổi bản in sang tấn lúc 16:47 (`c562faaed`), 1 giờ 27 phút sau khi BE làm theo kg. Docs đang tự mâu thuẫn → **Q7**, D11. Không mở lại Jira khi BA chưa trả lời |
| **PM-2024** (Closed) | [LNK – PNK] Định dạng số tiền không thống nhất | Đơn giá và Thành tiền cùng dùng dấu chấm phân cách nghìn | BE `76a5d76e0` (11/12 15:20, script `update-nhap-hang-261211-don-gia-dau-cham.sql`) | bbdc:155 (câu này có ở cả hai bản): "**Định dạng nghìn kiểu Việt Nam (VD `11.644`)**". quy-uoc:34 (không đổi): "dấu "." phân cách nghìn, dấu "," phân cách thập phân" (luật cho ô nhập). lnk, pnk không có câu riêng | **Khớp** (theo luật chung) | Phần [mới] ở bbdc:155-156 là luật gia quyền cho mọi hình thức + làm tròn đến đồng, không đổi định dạng. Không phát sinh việc |
| **PM-2013** (Closed) | [LNK – VT] Không lấy được ký hiệu trong LNK, mã số trong PNK | Ký hiệu LNK và Mã số PNK lấy từ `good_code`; rà những chỗ còn dùng `good_symbol` | BE `da1b73145` (11/12 10:16, script form LNK) + `b510ae06a` (11/12 11:56, script mẫu in `NH_GOODS_SYMBOL_TEXT` → `GOODS_CODE`) | lnk:109 "\| Ký hiệu \| Chỉ hiển thị với vật tư \|"; lnk:172; pnk:122 "\| Mã số (C) \| Tự động (khóa) \| Theo hàng hóa đã chọn \|". dmh:140 chỉ đổi nhãn sang "Mã mặt hàng" | **Không nhắc** nguồn dữ liệu (không trái) | Docs không nói Ký hiệu / Mã số lấy từ cột nào. **Q29** vẫn còn mở (tồn từ 11/12) |
| **PM-2518** (~~Open~~ **Resolved** theo BC Bảng 2, cập nhật 16/12) | [BBKK] 38007: Xem văn bản báo "Không tạo được văn bản từ mẫu in…" | Xem văn bản không lỗi | **Chưa có commit sửa.** Đã rà ở T-262 nhưng không tái hiện: `/render` và `/render-current-template` của 38007, 37593, 36333 đều trả 200 PDF (`plans/verify-261214/PM-2518-2519/ket-qua.md`) | bbkk:123 "\| Xem văn bản \| Luôn \| Mở modal mẫu in (chỉ một nút *Xem văn bản*) \|". [mới] bbkk:58 "…cho chọn từ cấp Nhà kho trở xuống…" | **Khớp** | Docs không quy định xử lý khi mẫu in lỗi. Chưa có bằng chứng lỗi do bbkk:58. [Inference] lỗi tạm thời hoặc do môi trường. Việc cần làm: tra log config-engine / file-convert khung 11:28–11:32 ngày 14/12. Không cần hỏi BA |
| **PM-2519** (~~Open~~ **Resolved** theo BC Bảng 2, cập nhật 16/12) | [BBKK] Tổ kiểm kê trống lại báo "Vui lòng thêm ít nhất 1 dòng…" | Sửa câu báo cho đúng logic (Tổ trưởng + Thư ký) | BE `890f7cb3e` (14/12 13:38) có trên `origin/thuongtd6/feat/update-qlnh`, **chưa ở main**. DEV đã có `DOC_FIELD_RULE` 14164 (SELECT 14/12): "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký." | bbkk:60 "**Bắt buộc có đúng 1 *Tổ trưởng* và 1 *Thư ký*** (BA chốt vòng 17)"; bbkk:152 "- Tổ kiểm kê phải có **đúng 1 Tổ trưởng và 1 Thư ký** (BA chốt vòng 17)." | **Khớp** | Câu mới trên DEV trùng nguyên văn bbkk:152. Docs chưa có câu riêng cho ca Tổ trống (**B4**, cau-hoi-BA-cho-QA-docs.md). Việc cần làm: chạy script ở SIT/UAT + refresh-cache, đưa lên main, chuyển tester kiểm |

## 2. Bốn điểm phải kiểm tận mắt (trích baseline `cc9594f99` và main)

### (a) PM-2023: pnk:211 tấn hay kg, pnk:94, quy-uoc:36

| Vị trí | Baseline `cc9594f99` | `origin/main` |
|---|---|---|
| pnk:211 (cuối dòng) | "…riêng phiếu vật tư in thêm dòng *Tích lượng kho sử dụng* **(kg)**." | "…riêng phiếu vật tư in thêm dòng *Tích lượng kho sử dụng* **(tấn)**." |
| pnk:94 (ô 12a) | "\| 12a \| Tích lượng kho sử dụng **(kg)** \| Nhập (số) \| ✔ \| …**Hệ thống KHÔNG quy đổi Số lượng → kg: người dùng tự nhập tay khối lượng (kg) vào ô này khi lập phiếu** (BA xác nhận 30/11/2026)…" | Giống hệt |
| quy-uoc:36 | "- **Tích lượng kho sử dụng (kg) (ô 12a Phiếu nhập kho):** **> 0**; … *(…; **cập nhật 08/12/2026: đổi tiếp tấn → kg (giá trị ×1000) cho khớp đơn vị Số lượng nhập/xuất**)*" | Giống hệt |

- Lịch sử dòng in theo `git log -S`: `f5ca8c5f4` (27/11) đổi m² → tấn; `6955cbbbc` (09/12) đổi tấn → kg; `c562faaed` (11/12 16:47, vòng 79) đổi kg → tấn.
- Q&A vòng 79 và vòng 80 không có chữ "tấn" hay "Tích lượng". Không tìm thấy văn bản BA chốt in theo tấn.
- Prototype `…/Lap-phieu-nhap-kho/script.js:2429` in "tấn"; ô nhập trong cùng prototype dùng kg (`index.html:232`, `script.js:2797`).
- **Kết luận:** docs tự mâu thuẫn: ô nhập và quy ước dùng kg, bản in dùng tấn. Code in kg. **Q7** chưa có trả lời. Nếu BA chốt tấn thì cần nói rõ có quy đổi ÷1000 hay không, vì pnk:94 cấm quy đổi.

### (b) Ca "Đã duyệt ngay rồi người lập được Hủy" bị bỏ: chỉ hình thức khác hay cả ĐCNB? (đối chiếu PM-1990)

**Kết luận: chỉ áp cho *hình thức khác*, khi bên giao là nhà cung cấp bị bỏ qua. ĐCNB không đổi. Không trái PM-1990.**

| Vị trí | Baseline `cc9594f99` | `origin/main` |
|---|---|---|
| bbdc:69 | "…(trình ký ngoài: người đã cập nhật kết quả duyệt ngoài); **chứng từ thành *Đã duyệt* ngay lúc Gửi duyệt (người lập ký cấp cuối): người lập đã ký được Hủy** (xem [Quy ước — Ai được Hủy](…)) (BA chốt vòng 30). **Quản trị kho KHÔNG Hủy thay** …" | "…(trình ký ngoài: người đã cập nhật kết quả duyệt ngoài) (xem [Quy ước — Ai được Hủy](…)) (BA chốt vòng 30). **Quản trị kho KHÔNG Hủy thay** …". Vế "Đã duyệt ngay" đã bị bỏ |
| bbgn:60 | "…(BA chốt vòng 28); chứng từ thành *Đã duyệt* ngay lúc Gửi duyệt (người lập ký cấp cuối): người lập đã ký được Hủy (xem …) (BA chốt vòng 30)…" | "…(BA chốt vòng 28) (xem …) (BA chốt vòng 30)…". Đã bỏ |
| bbgn:199 | "\| Hủy văn bản \| Đã duyệt \| Hủy kèm lý do bắt buộc (người đã bấm Phê duyệt gần nhất; Đã duyệt ngay lúc Gửi duyệt: người lập đã ký — xem Quy ước …) \|" | "\| Hủy văn bản \| Đã duyệt \| Hủy kèm lý do bắt buộc (người đã bấm Phê duyệt gần nhất — xem Quy ước …) \|". Đã bỏ |
| bbdc:8 | "ở *hình thức khác*, chân ký *Đại diện bên giao* là nhà cung cấp/nhà thầu … **được bỏ qua khỏi chuỗi duyệt** — … (nếu không còn chân nào thì **Đã duyệt** ngay). **Điều chuyển nội bộ** không bị ảnh hưởng (bên giao có tài khoản → đủ vòng *Chờ duyệt → Phê duyệt / Từ chối → Đã duyệt*)." | "…**Ở *hình thức khác* trình trong hệ thống, *Đại diện bên nhận* là cấp *Chờ duyệt* duy nhất và phải *Phê duyệt*:** người lập … **không ký lúc Gửi duyệt**, … **không** thành *Đã duyệt* ngay (BA chốt vòng 77 R01, 11/12/2026). **Điều chuyển nội bộ** không bị ảnh hưởng …; **chân bên giao ĐCNB không bao giờ bị bỏ qua — nếu điểm kho đi chưa có người mang vai trò ký thì chặn Gửi duyệt** … (BA chốt vòng 77 R02, 11/12/2026)." |
| bbgn:5 | Cấu trúc giống bbdc:8, có "(nếu không còn chân nào thì **Đã duyệt** ngay)" | Thay bằng "*Bên nhận bàn giao* là cấp *Chờ duyệt* duy nhất … **không** thành *Đã duyệt* ngay (vòng 77 R01)" + "**Điều chuyển nội bộ** không bị ảnh hưởng" |
| bbdc:188 / bbgn:183 (khối ký bản in) | Không có ngoại lệ | Thêm "(…; ngoại lệ hình thức khác, bên giao bị bỏ qua: người lập không ký lúc Gửi duyệt, bên nhận là cấp *Chờ duyệt* duy nhất — BA chốt vòng 77 R01, 11/12/2026)" |
| quy-uoc:155 | Không có đoạn "Ca hết chân" (grep baseline ra 0 kết quả) | [mới] "**Ca hết chân (BA chốt vòng 77 R01, 11/12/2026):** Biên bản đối chiếu / giao nhận *hình thức khác* — bên giao (nhà cung cấp) bị bỏ qua thì *Đại diện bên nhận* là cấp *Chờ duyệt* duy nhất và **phải Phê duyệt** … (Quy tắc "người lập trùng một cấp duyệt thì ký một lần ngay khi Gửi duyệt" — vòng 25/28 — **giữ nguyên**, không áp cho ca hết chân.)" |
| quy-uoc:163 (BBĐC) | ĐCNB: "lập ký số khối bên nhận khi Gửi duyệt → **1 cấp duyệt** (bên giao) → Đã duyệt;" | Câu ĐCNB giữ nguyên, thêm "điểm kho đi chưa có user mang vai trò ký thì chặn Gửi duyệt (vòng 77 R02)". Phần hình thức khác thêm "bên nhận là cấp *Chờ duyệt* duy nhất … không *Đã duyệt* ngay (vòng 77 R01)" |

**Lập luận:**
1. Câu chỉ bị bỏ ở bbdc:69, bbgn:60 và bbgn:199. Các câu thay thế (bbdc:8, bbgn:5, quy-uoc:155, :163) đều giới hạn ở *hình thức khác*.
2. Ở cả hai bản, ĐCNB (ca PM-1990) có 1 cấp duyệt là bên giao, và chứng từ chỉ thành Đã duyệt sau khi bên giao Phê duyệt. Vì vậy ĐCNB không có ca "Đã duyệt ngay". bbdc:8 bản nay ghi rõ "Điều chuyển nội bộ không bị ảnh hưởng".
3. Nhận định "A11/D4 trái trực tiếp PM-1990" **không đúng ở mức luật docs**. D4 vẫn làm đổi hành vi code của BBĐC/BBGN hình thức khác, nhưng đó không phải ca của PM-1990. Phần docs thật sự đụng tới PM-1990 là quy-uoc:95, :97, :219 và phan-quyen:57 (xem dòng PM-1990 ở §1).
4. Còn sót: quy-uoc:120 vẫn giữ nguyên ở cả hai bản câu chung "Chứng từ thành *Đã duyệt* **ngay lúc Gửi duyệt** (người lập ký cấp cuối) thì **người lập đã ký** được Hủy (BA chốt vòng 28)", không có vế loại trừ BBĐC/BBGN hình thức khác. Theo phần A, câu tương tự còn ở tong-quan:611 và các tệp `luu-kho/the-kho.md:89`, `luu-kho/the-kiem-ke.md:51`, `quan-ly-nhap-kho/bang-ke-can-hang.md:47,180`, `bao-cao-ket-qua.md:58`, `quyet-dinh/chi-cuc-bb-kk.md:38,157`, `chi-cuc-bc-kk-de-xuat.md:41,147`, `chi-cuc-bc-kk-khong-cl.md:39,145` → **Q30**. [Inference] Đây là lệch câu chữ, không phải đổi luật.

### (c) Serial theo cờ: tong-quan:414, nhvk:3,12,114,122, pnk:186 (PM-2065/2066/2059/2039)

| Vị trí | Baseline | `origin/main` |
|---|---|---|
| tong-quan (Kết thúc nhập hàng) | :403 "…**Nhập hàng vào kho** còn *Đang nhập* (chưa đủ serial) thì **không cho Kết thúc**; …" | :414 "…**Nhập hàng vào kho** còn *Đang nhập* (mặt hàng có tích *Quản lý theo số serial* mà chưa đủ serial; mặt hàng không tích cờ = *Không áp dụng*, không chặn — BA chốt vòng 78 R02) thì **không cho Kết thúc**; …" |
| nhvk:3 | "> **Áp dụng:** Vật tư (Nhập theo kế hoạch · Điều chuyển nội bộ · Nhập khác). Lương thực · Muối không có màn này." | "…Lương thực · Muối không có màn này. **Chỉ áp cho mặt hàng có tích cờ *Quản lý theo số serial* ở [Danh mục chi tiết hàng](…)**; mặt hàng không tích cờ: node *Nhập hàng vào kho* hiện **\"Không áp dụng\"**, không chặn Gửi duyệt hay Kết thúc (BA chốt vòng 78 R02, 11/12/2026)." |
| nhvk:12 | "Vì vậy **Phiếu nhập kho Vật tư chưa nhập đủ serial thì không cho Gửi duyệt (cả ký ngoài lẫn ký trong hệ thống)** (BA chốt vòng 11; sửa 11/11, vòng 38)…" | "Vì vậy **Phiếu nhập kho Vật tư của mặt hàng có tích *Quản lý theo số serial* mà chưa nhập đủ serial thì không cho Gửi duyệt (…)**; mặt hàng không tích cờ thì không yêu cầu serial, không chặn (BA chốt vòng 78 R02)…" |
| nhvk:114 | "- **Cột:** STT · … · Trạng thái (Đang nhập / Hoàn thành / Hủy theo phiếu)." | Giống hệt |
| nhvk:122 (bảng Trạng thái node) | Không có hàng "Không áp dụng" (:122 là hàng "Hoàn thành") | "\| **Không áp dụng** \| Mặt hàng của phiếu không tích *Quản lý theo số serial* … — không chặn Gửi duyệt / Kết thúc (BA chốt vòng 78 R02, 11/12/2026) \|" |
| pnk:186 | "> **Vật tư — điều kiện Gửi duyệt (BA chốt vòng 11; sửa 11/11):** chưa nhập **đủ serial** … thì **không cho Gửi duyệt / Lưu và gửi duyệt** …" | "…mặt hàng **có tích *Quản lý theo số serial*** … mà chưa nhập **đủ serial** … thì **không cho Gửi duyệt / Lưu và gửi duyệt** …. **Mặt hàng không tích cờ serial: không chặn** (BA chốt vòng 78 R02, 11/12/2026)." |

**Kết luận (c):** luật mới có ở 5 chỗ: chỉ chặn mặt hàng có cờ serial, mặt hàng không có cờ là "Không áp dụng". Bốn Jira 2065, 2066, 2059, 2039 chỉ sửa nút Xóa, số cột, trùng Mã bộ phận và sheet phụ, nên **không trái luật mới**. Rủi ro là regression: khi làm D8 phải verify lại cả bốn Jira. Docs còn chưa rõ một chỗ: nhvk:114 so với nhvk:122 → **Q33**.

### (d) PM-2061: tiêu đề Jira so với nhvk:18, :22

| Vị trí | Baseline | `origin/main` |
|---|---|---|
| nhvk:18 | "…chưa chọn phiếu nào thì vùng *Quản lý serial* chỉ hiện nhắc *\"Chọn một phiếu nhập kho ở danh sách trên để nhập serial\"* (các nút *Tải file mẫu · Nhập từ Excel · Lưu* bị khóa)." | Giống hệt |
| nhvk:22 | "…**Chỉ phiếu *Dự thảo* mới thêm / sửa serial**: chọn phiếu khác trạng thái thì vùng *Quản lý serial* hiện **chỉ xem** — khóa ô nhập, nút thêm / xóa dòng, *Nhập từ Excel*, *Lưu*, đổi kiểu quản lý serial …" | Giống hệt |

**Kết luận (d):**
- Docs khóa Lưu và Nhập từ Excel theo **trạng thái PNK** (khác Dự thảo thì khóa), không theo trạng thái "Hoàn thành" của NHVK.
- Docs chỉ khóa Tải file mẫu khi **chưa chọn phiếu**.
- Tiêu đề Jira khác docs ở 2 điểm: (1) khóa theo trạng thái Hoàn thành của NHVK; (2) khóa cả Tải file mẫu.
- [Inference] Nếu PNK còn Dự thảo mà NHVK đã Hoàn thành thì docs vẫn cho Lưu và Nhập Excel.
- Chưa tự kiểm hành vi này trên DEV → **Q32**.

## 3. Đính chính so với bản nháp (AC-3)

Bản nháp: `plans/ra-soat-docs-261214/mapping-jira-docs-NHAP-chua-kiem.md`.

| # | Jira | Bản nháp ghi | Thực tế khi kiểm / đã sửa thành | Căn cứ |
|---|---|---|---|---|
| 1 | Chung | Docs HEAD = origin/main = `cc8d6320a` | Lúc kiểm là `ae442e800`, lúc gộp là `0fc51e22f`. Không dòng nào được trích bị đổi | `git rev-parse`, `git diff --stat` |
| 2 | PM-1988 | Jira "Resolved" | **Closed** | jira-search 14/12 (người gộp kiểm lại) |
| 3 | PM-1988 | "bbdc:155-156 [mới] không liên quan" (không trích) | Giữ kết luận; thêm trích "luật trung bình gia quyền … áp cho MỌI hình thức"; nối Q11 | git show bbdc |
| 4 | PM-2024 | Căn cứ chính là quy-uoc:34 | quy-uoc:34 là luật ký tự cho ô nhập. Đổi căn cứ chính sang bbdc:155 | git show |
| 5 | PM-2024 | "bbdc:155 [mới] định dạng nghìn VN" | Câu định dạng nghìn đã có ở baseline nên **bỏ nhãn [mới]**. Phần mới thật là luật gia quyền + làm tròn | git show cc9594f99 |
| 6 | PM-2013 | "Script BE b510ae06a + script form LNK" | Là 2 commit: `da1b73145` (form LNK) và `b510ae06a` (mẫu in) | git log, git show --stat |
| 7 | PM-2013 | "dmh:140 [mới] Mã mặt hàng" | Không phải câu mới, chỉ đổi nhãn (baseline :45) | git show |
| 8 | PM-2062 | "chung-tu:138 … Khớp" | Sửa thành "Khớp (theo luật chung)"; docs không có câu riêng cho NHVK | grep |
| 9 | PM-1990 | "[Inference] code khóa theo cancelLocked; chưa kiểm tháng chốt; chưa phân biệt chân đi" | Đã đọc code nên bỏ [Inference] (`DocApprovedSignerAdmin.java:133`, `:79-85,141-150`). Tháng chốt vẫn ghi "chưa kiểm nơi khác" | Đọc code origin/main |
| 10 | PM-1990 | "Ca bị bỏ chỉ áp hình thức khác ⇒ không trái" | **Đúng.** Bổ sung: quy-uoc:120 và 8 tệp còn câu chung → Q30 | §2(b) |
| 11 | PM-1947 | "assignedAt cho lọc/sắp xếp (chưa kiểm FE)" | Đã kiểm FE: chỉ truyền `fromDate/toDate`. Chưa kiểm file Excel | Đọc code |
| 12 | PM-1947 | tong-quan:369, :362 | Đúng ở main; baseline là :358, :351 | git show |
| 13 | PM-2519 | "Chưa xử lý. Open" | Jira nay **Resolved** (trước ghi Open) và **đã xử lý**: BE `890f7cb3e` (chưa ở main) + rule DEV 14164 | git log; SELECT |
| 14 | PM-2519 | "Câu báo do dev đặt" | Câu báo trùng nguyên văn bbkk:152 | SELECT + git show |
| 15 | PM-2518 | "Chưa xử lý. Open" | Nay **Resolved** (trước ghi Open), chưa có commit. **Đã rà, không tái hiện được** | ket-qua.md §PM-2518 |
| 16 | PM-2518 | "[Speculation] do mẫu in cần Ngăn/Lô" | **Bỏ giả thuyết** này vì không có bằng chứng | ket-qua.md |
| 17 | PM-2064 | "FE 16fa1783 (local, chưa push)" | Đã có trên `origin/thuongtd6/feat/update-qlnh`, chưa ở main | `branch -a --contains` |
| 18 | PM-2023 | "prototype script.js:2425" | Sửa thành `…/Lap-phieu-nhap-kho/script.js:2429` | Grep |
| 19 | PM-2023 | "Md 11/12 kg … nay tấn" | Giữ ý; thêm mốc giờ: BE làm kg lúc 15:20, docs `c562faaed` đổi sang tấn lúc 16:47; Q&A vòng 79–80 không có chốt "tấn" | `git log -S`; grep |
| 20 | PM-2519, 2518 | "bbkk:123", "bbkk:152" | Đúng ở main; baseline là :122, :151 | git show |
| 21 | PM-2066 | "nhvk:110, :22, :116 không có Xóa" | Căn cứ trực tiếp hơn là bảng nút nhvk:94-98. Giữ "Khớp", ghi [Inference] | Đọc nhvk |
| 22 | PM-2061 | "Docs khóa theo PNK, không theo NHVK Hoàn thành" | **Đúng.** Thêm ca PNK Dự thảo + NHVK Hoàn thành [Inference] | nhvk:18, :22, :123 |
| 23 | (bản phần B) | "Từ cc8d6320a chỉ đổi pnk:210 và dmh" | Thiếu `luu-kho/the-lo-hang.md` (4 dòng) | `git diff --stat` (người gộp) |

Các ô nháp còn lại (PM-1995, 2004, 2063, 2066, 2059, 2065, 2039; phần docs của 2064 và 2023; phần mô tả của 2061) đã mở lại và đúng nguyên văn. Không dòng nháp nào sai **kết luận**. Các chỗ sai nằm ở căn cứ, trạng thái Jira, commit, số dòng và nhãn [mới]/[Inference].

## 4. Tổng hợp (AC-4)

### 4.1. Jira bị docs mới (sau baseline `cc9594f99`) làm khác đi

| Jira | Docs mới làm khác thế nào | Nối `tong-hop-3-phan.md` | Cần chốt |
|---|---|---|---|
| **PM-2023** | pnk:211 [mới] in "tấn", trong khi code, pnk:94 và quy-uoc:36 đều dùng kg. Docs tự mâu thuẫn | Q7 (:186), D11 | ~~**Q7**: in tấn hay kg~~ — **Q7 đã đóng 16/12: BA chốt kg** (BC Bảng 1 A31; `phieu-nhap-kho.md:210-211`) |
| **PM-1990** | Thêm 3 điều kiện: ẩn khi nhánh Kết thúc, chặn khi tháng đã chốt, QTK đơn vị đến không đổi chân đi (quy-uoc:95, :97, :219; phan-quyen:57). Code chưa phân biệt chân đi/đến, chưa thấy kiểm tháng chốt | A6, D1, D2, D3 | **Q16**, **Q1**, **Q30** |
| **PM-2065** | nhvk:122 [mới] thêm trạng thái "Không áp dụng", nhưng nhvk:114 vẫn liệt kê 3 giá trị | D8 (:134) | **Q33** |
| PM-2066, 2059, 2039 | Không trái luật mới, nhưng D8 (serial theo cờ) đổi luồng NHVK nên phải verify lại | D8 | — |

### 4.2. Jira cần BA / tester chốt (không do docs mới gây ra)

| Jira | Điều cần chốt | Nối |
|---|---|---|
| PM-1947 | "Ngày của việc" (tong-quan:369) là Ngày gửi duyệt hay thời điểm giao cho người đang giữ? Code đang dùng thời điểm giao | **Q31** |
| PM-2061 | AC theo tiêu đề (khóa nút khi NHVK Hoàn thành, trái nhvk:18, :22) hay theo mô tả (định dạng ngày)? | **Q32** (tester/BA) |
| PM-2039 | File mẫu kiểu 2 có cần sheet phụ "Bo-phan-theo-loai" không (nhvk:96 chỉ quy định cho kiểu 3)? | **Q34** |
| PM-2059 | Có thêm vào nhvk:97 luật "Mã bộ phận trùng trong file thì báo lỗi, không nhập" không? | **Q35** |
| PM-2519 | Câu báo riêng khi Tổ kiểm kê trống | **B4** (cau-hoi-BA-cho-QA-docs.md) |
| PM-2013 | Hậu tố mã hàng sau tên | **Q29** (tồn từ 11/12) |
| PM-1995 | R07 chưa test được vì DEV chỉ bật EXTERNAL | **Q13** |

### 4.3. Nội dung câu hỏi mới (Q30–Q35, số đề xuất)

- **Q30 (PM-1990, điểm b):** quy-uoc:120 và tong-quan:611 vẫn ghi "Đã duyệt ngay lúc Gửi duyệt thì người lập đã ký được Hủy", còn bbdc:69 và bbgn:60, :199 đã bỏ câu này cho BBĐC/BBGN hình thức khác. Nên thêm vế "trừ BBĐC/BBGN hình thức khác" vào quy-uoc:120, hay bỏ hẳn câu?
- **Q31 (PM-1947):** "Ngày của việc" của nhóm *Việc đang chờ duyệt* là Ngày gửi duyệt của chứng từ, hay thời điểm việc được giao cho người đang giữ (kể cả sau khi Đổi người ký)?
- **Q32 (PM-2061):** AC của Jira theo tiêu đề hay theo mô tả? Nếu theo tiêu đề thì trái nhvk:18, :22.
- **Q33 (PM-2065/D8):** cột Trạng thái của danh sách và file xuất NHVK (nhvk:114) có hiện "Không áp dụng" không?
- **Q34 (PM-2039):** file mẫu kiểu 2 có cần sheet phụ không?
- **Q35 (PM-2059):** có bổ sung luật trùng Mã bộ phận trong file vào nhvk:97 không?

### 4.4. Không bị docs mới làm khác đi, không cần hỏi BA

PM-1995, PM-2004, PM-2063, PM-1988, PM-2062, PM-2024, PM-2066, PM-2064 (còn việc đưa `16fa1783` lên main), PM-2518 (đang chờ log).

## 5. Chưa kiểm được

- Ảnh đính kèm Jira của cả 18 issue: chưa mở, mới đọc mô tả và bình luận.
- Không chạy `git fetch`. Việc `890f7cb3e` và `16fa1783` "chưa ở main" là theo ref cục bộ.
- PM-2004: chưa chạy UI tải file.
- PM-2062: số liệu DEV lấy từ `ra-soat-jira-dev-261214.md`, chưa tự chạy lại.
- PM-1947: chưa kiểm file Excel xuất (tong-quan:367).
- PM-1990: mới tìm kiểm tháng chốt trong 2 tệp `DocApprovedSignerAdmin` / `DocSignerAdminService`; nơi khác chưa tìm.
- PM-2013: chưa rà các chỗ còn dùng `good_symbol`.
- PM-2518: chưa rõ nguyên nhân gốc; cần log config-engine / file-convert DEV khung 11:28–11:32 ngày 14/12.
- PM-2064: chưa verify E2E ca 1 PNK trên DEV.
- PM-2061: chưa kiểm hành vi nút trên DEV khi NHVK Hoàn thành.
- Danh sách 8 tệp còn câu "Đã duyệt ngay" ở §2(b) điểm 4 lấy từ phần A; người gộp chỉ tự kiểm quy-uoc:120.
- Mã script (vd `89da4bc07353`) trong `bao-cao-tong-hop-261214.md` chưa được kiểm lại.
