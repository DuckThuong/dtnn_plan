# Câu hỏi SA / tester / PM + theo dõi nội bộ — QLNH 14/12/2026 (mốc docs `9d74ec441`)

> Tách từ `qa-cau-hoi-261214.md` (14/12 17:20, anh chốt: file QA gửi BA viết riêng). File QA giờ **chỉ còn câu gửi BA**. File này giữ câu gửi SA / tester / PM và phần theo dõi nội bộ (câu đã đóng, cách đếm).

Viết tắt nguồn: **TH** = `plans/ra-soat-docs-261214/tong-hop-3-phan.md` · **CH** = `plans/ra-soat-docs-261214/cau-hoi-BA-cho-QA-docs.md` · **MP** = `plan and other/qlnh-14-12-2026/mapping-jira-docs-261214.md` · **BC** = `plan and other/qlnh-14-12-2026/bao-cao-tong-hop-261214.md`.

## 1. Gửi SA

| Mã | Câu hỏi | Căn cứ | Đề xuất dev | Jira / D | Trả lời |
|---|---|---|---|---|---|
| Q28 | Đặc tả tích hợp văn bản Cấp Thủ tướng từ phân hệ Quản lý kế hoạch | qlvb:68,154-155 (docs ghi [Unverified]); TH:213 | Có đặc tả rồi mới code | D43; A64 |  |
| Q27-SA | Mã `sync_position` / `SIGN_ROLE` dùng cho "Tổ trưởng" (Thẻ kiểm kê) là gì? (phần nhãn hiển thị đã hỏi BA ở Q27) | quy-uoc:185,188; TH:206 | Chỉ đổi nhãn, giữ mã (P3) | D27 |  |

## 2. Gửi tester (Lương Hoàng Thị)

| Mã | Câu hỏi | Căn cứ | Đề xuất dev | Jira / D | Trả lời |
|---|---|---|---|---|---|
| B2 (= Q32) | PM-2061: AC chốt theo tiêu đề (Hoàn thành thì khóa Lưu, Nhập Excel, Tải file mẫu) hay theo mô tả (ngày bảo hành dd/mm/yyyy)? Mô tả đã đạt DEV 3 ca; docs khóa theo trạng thái PNK, không theo NHVK Hoàn thành, và không khóa Tải file mẫu khi đã chọn phiếu | nhvk:18,22; CH:15; MP:190; BC:68 | *(mới)* Chốt theo mô tả; phần tiêu đề làm theo nhvk:18,22 | PM-2061 (Resolved) |  |
| TS1 | PM-2518: Dev không tái hiện (`/render` 38007, 37593, 36333 đều 200 PDF lúc ~14:00). Nếu gặp lại, gửi giờ chính xác + traceId để lấy log | BC:70; ảnh `plans/verify-261214/PM-2518-2519/PM-2518/anh-cc3-2-sau-bam-xem.png` | Giữ Resolved; mở lại khi có giờ + traceId | PM-2518 (Resolved) |  |
| TS2 | PM-2519: nhờ kiểm lại trên DEV câu báo khi Tổ kiểm kê trống (rule 14164 đã có trên DEV) | BC:71; ảnh `PM-2519/anh-3-sau-bam-luu.png` | — | PM-2519 (Resolved); B4 |  |

## 3. Gửi PM

| Mã | Câu hỏi | Căn cứ | Đề xuất dev | Jira / D | Trả lời |
|---|---|---|---|---|---|
| B12 | Kịch bản kiểm thử nhập hàng (`690d48fcf`) thêm mục I.2 *phiên bản APP* (mã 184–280+, mã 210 quét QR). Đợt này có gồm app mobile không? Code chỉ có `backend`, `fe-angular`, `wt` | `docs/test/kich-ban-kiem-thu/Phu luc II.7_Kich ban kiem thu Quan ly nhap hang_V1.0.docx` mục I.2; CH:25 | *(mới)* Đợt này chỉ web; app mở phạm vi riêng | — |  |

## 4. Tình trạng (nội bộ)

| Nhóm | Còn mở | Ở file |
|---|---|---|
| Gửi BA | 34 (gồm Q27 phần nhãn) | `qa-cau-hoi-261214.md` |
| Gửi SA | 2 | file này §1 |
| Gửi tester | 3 | file này §2 |
| Gửi PM | 1 | file này §3 |

Gộp trùng: Q30=B5, Q31=B6, Q32=B2, Q33=B7, Q34=B1, Q35=B8; B11 gộp vào Q8.

## 5. Câu đã đóng (nội bộ)

| Mã | Nội dung | Lý do đóng | Căn cứ |
|---|---|---|---|
| Q7 = B3 | Tích lượng in tấn hay kg | BA chốt **kg** ở vòng 82 T01 (`8128a12f1`); mẫu `PNK-261211.docx` đang in kg → A31 Đã khớp code, không mở lại PM-2023 | pnk:210-211; TH:278; CH:16; BC:106 |
| P2 của T-270 | Bản in PNK in tên hay mã điểm kho | Vòng 82 R04 chốt in tên điểm kho → thành A69 | CH:25; TH:265 |
| A12 (mâu thuẫn P1/P2) | Ca hết chân nội bộ: chặn Gửi duyệt hay chuyển thẳng Đã duyệt | T-258 chạy thật trên DEV: chặn đúng; còn lại chỉ phần câu chữ → Q5 | BC:59, BC:76 |
| Tồn 11/12 #5 | Dữ liệu cũ PM-1602 (phiếu 37391, 37511) | Anh chốt để nguyên | TH:224 |
| Tồn 11/12 #7 | 36 câu BA vòng 76–78 | BA đã trả lời ở vòng 76–79; riêng 79 R07 còn lại → Q6 | TH:226 |
| Q18 | BBKK chọn cấp Nhà kho/Ngăn: có cho lập thêm BB cho ngăn/lô con trong cùng QĐ không? | Vòng 83 R03 trả lời: không — vị trí chồng nhau là trùng → task V83-R03a (+D22) | `chi-cuc-bb-kk.md:84` @ `9d74ec441`; TH:197 |
| R02 mục 5b | Vòng 83 R02 ghi sửa `quan-ly-van-ban.md` mục 5b nhưng commit `426ec54ed` không có | BA đã bù ở `bbab43557` (`quan-ly-van-ban.md:196`) | `bbab43557` |
