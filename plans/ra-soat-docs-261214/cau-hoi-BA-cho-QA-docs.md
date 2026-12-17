# Câu hỏi BA tích luỹ — gom vào đợt tổng hợp QA docs

> @thuongtd6 14/12 ~14:00: "Các câu hỏi liên quan đến BA thì lưu lại lát tổng hợp QA docs thì add vô cả luôn".
> Chưa gửi BA. Nhóm nào phát sinh câu hỏi BA mới thì THÊM DÒNG vào cuối bảng "Phát sinh thêm" (ghi nguồn tệp:dòng + việc T-xxx), không gửi riêng.

## 1. Bộ câu đã gộp sau rà docs 14/12

Q1–Q29 nằm ở `plans/ra-soat-docs-261214/tong-hop-3-phan.md` mục C. Gồm 28 câu gửi BA và Q28 gửi SA. Sáng 14/12 tất cả đều còn tồn. Cập nhật chiều 14/12 (T-266, docs `8128a12f1` vòng 82): **Q7 đã đóng (kg)**. **Q6 BA đã trả lời phần hình mẫu**, còn thiếu tệp docx gốc. Q8 vẫn mở, xem B11.

## 2. Phát sinh thêm (từ Jira / test 14/12)

| # | Câu hỏi | Căn cứ | Gửi ai | Nguồn |
|---|---|---|---|---|
| B1 | PM-2039: file mẫu NHVK kiểu 2 (theo thiết bị) có cần sheet phụ "Bo-phan-theo-loai" không? Docs chỉ quy định cho kiểu 3 | `nhap-hang-vao-kho.md:96`; Jira PM-2039 (đính kèm file kiểu 2) | BA | Rà Jira 14/12 |
| B2 | PM-2061: AC chốt theo tiêu đề (Hoàn thành thì ẩn/khoá Lưu, Nhập Excel, Tải file mẫu) hay theo mô tả (ngày bảo hành dd/mm/yyyy)? Docs khoá theo trạng thái PNK, không theo NHVK Hoàn thành; khi đã chọn phiếu docs không khoá Tải file mẫu | `nhap-hang-vao-kho.md:18,22`; Jira PM-2061 | Tester (Luong Hoang Thi) + BA | Rà Jira 14/12 |
| B3 | **[ĐÃ ĐÓNG 14/12 chiều: BA chốt kg ở vòng 82 T01, `8128a12f1`; Q7 đóng cùng]** PM-2023 ↔ docs hôm nay: bản in PNK in Tích lượng theo tấn (pnk:211 mới 14/12) trong khi ô 12a nhập kg, không quy đổi (pnk:94) và quy-uoc:36 đã đổi tấn → kg 08/12. Chốt kg hay tấn? (trùng Q7, ghi để nối Jira) | `phieu-nhap-kho.md:94,211`; `quy-uoc-ql-nk.md:36` | BA | Mapping Jira ↔ docs (nháp, T-263 kiểm lại) |
| B4 | PM-2519: docs chỉ có câu luật "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký", KHÔNG có câu báo nguyên văn cho trường hợp Tổ kiểm kê trống. DEV đang báo đúng câu luật đó, thêm dấu chấm cuối: "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký." (rule 14164, commit 890f7cb3e). Thiếu vai thì báo riêng "Tổ kiểm kê: phải có đúng 1 Tổ trưởng." / "…1 Thư ký.". BA chốt câu này làm câu báo chính thức và ghi nguyên văn vào md? | `chi-cuc-bb-kk.md:60,152` (đường thật `docs/nhap-hang/nhap-hang/quyet-dinh/`) | BA | T-262 |
| B5 | Q30 (PM-1990, điểm b): quy-uoc:120 và tong-quan:611 vẫn ghi "Đã duyệt ngay lúc Gửi duyệt thì người lập đã ký được Hủy", còn bbdc:69 và bbgn:60, :199 đã bỏ câu này cho BBĐC/BBGN hình thức khác. Nên thêm vế "trừ BBĐC/BBGN hình thức khác" vào quy-uoc:120, hay bỏ hẳn câu? | `quy-uoc-ql-nk.md:120`; `0-thiet-ke-tong-quan.md:611`; `bien-ban-doi-chieu.md:69`; `bien-ban-giao-nhan.md:60,199`; Jira PM-1990 | BA | Mapping Jira ↔ docs T-263 §4.3 |
| B6 | Q31 (PM-1947): "Ngày của việc" của nhóm *Việc đang chờ duyệt* là Ngày gửi duyệt của chứng từ, hay thời điểm việc được giao cho người đang giữ (kể cả sau khi Đổi người ký)? Code đang dùng thời điểm giao | `0-thiet-ke-tong-quan.md:369`; Jira PM-1947 | BA | Mapping Jira ↔ docs T-263 §4.3 |
| B7 | Q33 (PM-2065/D8): cột Trạng thái của danh sách và file xuất NHVK (nhvk:114) có hiện "Không áp dụng" không? nhvk:122 [mới] đã thêm "Không áp dụng" nhưng nhvk:114 vẫn liệt kê 3 giá trị | `nhap-hang-vao-kho.md:114,122`; Jira PM-2065 | BA | Mapping Jira ↔ docs T-263 §4.3 |
| B8 | Q35 (PM-2059): có bổ sung luật trùng Mã bộ phận trong file ("Mã bộ phận trùng trong file thì báo lỗi, không nhập") vào nhvk:97 không? | `nhap-hang-vao-kho.md:97`; Jira PM-2059 | BA | Mapping Jira ↔ docs T-263 §4.3. B2 (= Q32), B1 (= Q34): không thêm lại |
| B9 | Thông báo nhập hàng: prototype đã thêm ô *Số hợp đồng* (chọn từ danh sách hợp đồng của nhánh) và *Ngày ký HĐ* (tự điền, khóa). `thong-bao-nhap-hang.md` không có hai ô này. Có thêm vào md không? | `modules/nhap-hang-du-tru-quoc-gia/.../Lap-thong-bao-nhap-hang/index.html:149-161`; `thong-bao-nhap-hang.md` (ae442e800) | BA | T-269 (N11) → A70 |
| B10 | Thẻ lô: prototype tách *Ngăn/Lô* thành 2 cột *Ngăn*, *Lô* và đổi tiêu đề *Số QĐ* → *Số văn bản*. Md ghi 1 cột *Ngăn/Lô* và *Số văn bản mở nhánh*. Làm theo prototype hay giữ như md? | `shared/the-lo-hang-common.js:51-68`; `the-lo-hang.md:24` | BA | T-269 (N12) → A71 |
| B11 | Bổ sung cho Q8: DEV có **446 PNK** (STATUS=1) còn giá trị Nợ/Có (cùng 1227 PXK, 54 PHH). `phieu-nhap-kho.md:92` chỉ ghi "đã bỏ, không nhập, không in". Với phiếu cũ thì Xem / In / báo cáo xử lý thế nào? | `phieu-nhap-kho.md:92`; SELECT DEV `DOC_ATTR`×`DOC_HEADER` field `DEBIT_ACCOUNT`/`CREDIT_ACCOUNT` (LEAD kiểm lại 14/12) | BA | T-269 |
| B12 | Kịch bản kiểm thử nhập hàng (`690d48fcf`) có thêm mục I.2 *phiên bản APP* (mã 184–280+, mã 210 có quét QR). Đợt này có gồm app mobile không? Trong code hiện chỉ có `backend`, `fe-angular`, `wt` | `docs/test/kich-ban-kiem-thu/Phu luc II.7_Kich ban kiem thu Quan ly nhap hang_V1.0.docx` mục I.2 | BA + Tester SaCTM | T-270 (P1). P2 của T-270 (in tên hay mã điểm kho) **không thêm**: vòng 82 R04 (`8128a12f1`) đã chốt in tên điểm kho |
