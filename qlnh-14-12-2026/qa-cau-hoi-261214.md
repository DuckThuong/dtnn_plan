# Câu hỏi gửi BA — Quản lý nhập hàng, 14/12/2026

Căn cứ theo docs `business` mốc `9d74ec441` (14/12/2026, sau vòng 84). Mỗi câu ghi chỗ trong md, đề xuất của dev (BA có quyền chọn khác) và cột **Trả lời** để BA điền.

Tên md viết gọn: quy-uoc = `nhap-hang/_quy-uoc/quy-uoc-ql-nk.md` · phan-quyen = `nhap-hang/_quy-uoc/phan-quyen-dieu-chuyen-noi-bo.md` · tong-quan = `nhap-hang/0-thiet-ke-tong-quan.md` · qlvb = `nhap-hang/quan-ly-van-ban.md` · qdnh = `quyet-dinh/qd-nhap-hang.md` · bb-kk = `quyet-dinh/chi-cuc-bb-kk.md` · nhvk = `nhap-hang-vao-kho.md` · pnk = `phieu-nhap-kho.md` · bkpnk = `bang-ke-phieu-nhap-kho.md` · lnk = `lenh-nhap-kho.md` · bkch = `bang-ke-can-hang.md` · bbdc = `bien-ban-dieu-chuyen.md` · bbgn = `bien-ban-giao-nhan.md` · klcvht = `bb-xac-nhan-khoi-luong-cong-viec-hoan-thanh.md` · the-kho / the-kiem-ke / the-lo-hang = `luu-kho/*.md`.

## 1. Ưu tiên — đang chặn việc dev

| Mã | Câu hỏi | Căn cứ | Đề xuất | Trả lời |
|---|---|---|---|---|
| Q16 | Đơn vị đi không còn Quản trị kho thì ai được Đổi chân ký của đơn vị đi? (vòng 79 R05 chỉ nói QTK đơn vị đến không được đổi) | phan-quyen:53-58 | QTK của đơn vị cấp trên (Cục) được đổi; QTK đơn vị đến không được |  |
| Q3 | ĐCNB LT·Muối trong 1 Chi cục: node Chi cục trên cây lấy theo cách nào? Nhánh đang chạy (mở bằng QĐ ĐCNB) có phải chuyển dữ liệu không? (vòng 82 R02 đã chốt nguồn điểm kho/trần SL = QĐ giao NV; còn 2 ý này) | tong-quan:390 | Node Chi cục lấy theo đơn vị trong bảng QĐ giao NV; nhánh đang chạy giữ nguyên, chỉ áp cho nhánh mở mới |  |
| Q10 | BKCH: ô Giám sát nhập tay vẫn đánh dấu bắt buộc trong khi chân Giám sát bị bỏ qua — có bỏ dấu bắt buộc không? | bkch:79 | Bỏ dấu bắt buộc khi chân bị bỏ qua |  |
| B7 | Cột Trạng thái của danh sách và file xuất NHVK có hiện "Không áp dụng" không? nhvk:122 đã thêm, nhưng nhvk:114 vẫn liệt kê 3 giá trị | nhvk:114, 122 | Hiện "Không áp dụng" ở cả danh sách và file xuất; sửa :114 cho khớp :122 |  |
| B5 | quy-uoc:120 và tong-quan:611 vẫn ghi "Đã duyệt ngay lúc Gửi duyệt thì người lập đã ký được Hủy", còn bbdc:69, bbgn:60, 199 đã bỏ câu này cho BBĐC/BBGN hình thức khác. Thêm vế "trừ BBĐC/BBGN hình thức khác" vào quy-uoc:120, hay bỏ hẳn câu? | quy-uoc:120; tong-quan:611; bbdc:69; bbgn:60, 199 | Thêm vế "trừ BBĐC/BBGN hình thức khác" |  |
| B1 | File mẫu NHVK kiểu 2 (theo thiết bị) có cần sheet phụ "Bo-phan-theo-loai" không? Docs chỉ quy định cho kiểu 3 (Jira PM-2039) | nhvk:96 | Kiểu 2 không có cột Mã bộ phận thì không cần sheet |  |
| Q8 | Bỏ ô Nợ/Có ở PNK: phiếu cũ đã có dữ liệu thì Xem / In / báo cáo thế nào? Hiện có 446 PNK còn giá trị Nợ/Có | pnk:92 | Phiếu cũ: Xem/In vẫn hiện giá trị cũ, không cho sửa; phiếu mới không có ô; báo cáo giữ dữ liệu cũ |  |
| Q6 | Nhờ gửi file docx C20a-HD gốc của bản in PNK (vòng 82 đã trả lời phần hình mẫu; còn thiếu docx để dựng mẫu in) | pnk:210-214 | — | Một phần (vòng 82) |

## 2. Còn lại

| Mã | Câu hỏi | Căn cứ | Đề xuất | Trả lời |
|---|---|---|---|---|
| Q1 | Bản Đã duyệt có cần "Đổi người ký" ở menu ⋮ của danh sách không, hay chỉ ở màn chi tiết? | quy-uoc:205, 219 | Chỉ ở chi tiết; sửa chữ ở :205 |  |
| Q2 | LNK "không thêm cận trên hôm nay" (vòng 78 R06): giữ luật không cho Ngày ký sau hôm nay đang có, hay gỡ? | quy-uoc:86 | Giữ (không cho ngày ký tương lai) |  |
| Q4 | "QĐ cấp Cục" ở ca giữa các Chi cục là loại văn bản nào trong QLVB? Số QĐ / Ngày ký của PNK, BKPNK (nhánh kiểm kê, ĐCNB) lấy từ chứng từ nào? | lnk:27; pnk:35, 82-83; bkpnk:20 | — |  |
| Q5 | Ca hết người ký ở chân nội bộ: giữ câu báo hiện tại *"Bước ký "<bước>" chưa có người giữ vai — không gửi duyệt được."* hay đổi đúng câu trong docs? Xác nhận luật chỉ áp chân nội bộ (chân ngoài không có tài khoản vẫn bỏ qua như chốt 04/12) | lnk:133; bkpnk:74; bbdc:8 | Chỉ đổi chữ theo docs, không đổi luật |  |
| Q9 | BKCH ký ngoài: "ngày phê duyệt người dùng nhập" nhập ở màn nào? Ô 9 khi chưa duyệt có đúng là không bắt buộc? | bkch:75 | Nhập ở chi tiết BKCH khi cấp cuối duyệt; ô 9 không bắt buộc khi chưa duyệt |  |
| Q11 | BBĐC: đơn giá làm tròn đến đồng thì SL × đơn giá lệch vài đồng so với tổng thành tiền các phiếu. Chọn cách nào? | bbdc:155-156 | Thành tiền = tổng thành tiền các phiếu; đơn giá hiển thị là số làm tròn |  |
| Q12 | BBGN: thứ tự các dòng tổng theo ĐVT? Có dòng tổng chung không? Có áp cho bản in không? | bbgn:97-98 | Theo thứ tự ĐVT xuất hiện trong lưới; không có tổng chung khi khác ĐVT; áp cả bản in |  |
| Q13 | BB xác nhận KLCVHT: luật "người lập là Bên A tự Gửi duyệt và tự Phê duyệt" (vòng 77 R07) chỉ có nghĩa khi ký trong hệ thống, trong khi chứng từ này đang cấu hình ký ngoài hệ thống. Có cần hỗ trợ ký trong hệ thống cho chứng từ này không? | klcvht:56 | Giữ ký ngoài; luật 77 R07 áp khi đơn vị chọn ký trong hệ thống |  |
| Q14 | Nạp hàng theo cặp (điểm kho × tên hàng): dòng QĐ cùng điểm kho nhưng khác tên hàng thì xử lý thế nào? | qdnh:164 | Chỉ nạp dòng khớp cả cặp |  |
| Q15 | "Lệch với việc có/không có căn cứ" là điều kiện cụ thể nào? (qlvb:184 đã nêu 2 ví dụ) | qdnh:49; qlvb:184 | Chỉ cảnh báo đúng 2 ví dụ ở qlvb:184 |  |
| Q17 | Đổi tên menu Danh mục: có đổi luôn tiêu đề màn và tên sheet Excel xuất không? | tong-quan:28 | Đổi cả tiêu đề màn và tên sheet cho thống nhất |  |
| Q19 | Lô trống: dòng hàng thừa chọn mọi mặt hàng lá, hay chỉ trong phạm vi QĐ / loại hàng? | bb-kk:69 | Chỉ trong phạm vi loại hàng của QĐ |  |
| Q20 | Thẻ lô: "kho tương ứng" khi lấy Thủ kho là Điểm kho hay nút được gán (Ngăn/Lô)? User gán ở cấp cao hơn có tính không? | the-lo-hang:33, 38 | Giữ luật chung như các nhánh khác |  |
| Q21 | 19 BB nhập đầy kho nhánh CLKK đã duyệt đang ghi số QĐ kiểm kê: giữ nguyên hay chuyển sang số QĐ xử lý? | the-lo-hang:32 | Giữ nguyên bản đã duyệt, chỉ áp cho bản mới |  |
| Q22 | Mặt hàng nhiều cấp: lá trống mô tả còn cha có mô tả thì lấy mô tả nào? Trường hợp trống in "Loại {mặt hàng}" không có dấu `:` — xác nhận | the-lo-hang:48 | Chỉ xét lá; lá trống thì in "Loại {tên lá}" |  |
| Q23 | Mã QHNS: 1.349 thẻ cũ khi in lại để trống hay lấy QHNS của Chi cục? In sổ lấy QHNS của thẻ nào? Độ dài tối đa? | the-kho:114 | Thẻ cũ để trống; tối đa 20 ký tự |  |
| Q24 | Số thẻ TK/TKK: giữ định dạng hiện hành (`TK-2026/994`) hay theo quy tắc đánh số cấu hình? Có đánh lại số thẻ cũ không? | the-kho:115; the-kiem-ke:191 | Theo quy tắc đánh số cấu hình cho thẻ mới; thẻ cũ giữ số |  |
| Q25 | Số tờ: 1 thẻ = 1 tờ hay theo số trang in? Có áp cho In sổ không? | the-kho:136 | Theo số trang in thực tế; áp cả In sổ |  |
| Q26 | Ghi chú từng dòng Thẻ KK: độ dài tối đa? Chỉ sửa được ở Dự thảo? | the-kiem-ke:84 | 500 ký tự; chỉ sửa ở Dự thảo |  |
| Q27 | Thẻ KK đổi khối ký "Trưởng ban kiểm kê" → "Tổ trưởng" (vòng 78 R13): 23 thẻ đã ký trước đây hiển thị/in nhãn nào? | quy-uoc:185, 188; the-kiem-ke:162 | Thẻ đã ký giữ nhãn cũ; thẻ mới dùng "Tổ trưởng" |  |
| Q29 | PM-2013: hậu tố mã hàng sau tên hàng — giữ cấu hình hậu tố hiện có? Các ô Ký hiệu ở BB lấy mẫu / BB bàn giao mẫu giữ nhập tay? | tong-hop-261211:52 | Giữ cả hai như hiện tại |  |
| B4 | PM-2519: docs có luật "Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký" nhưng không có câu báo nguyên văn khi Tổ trống. Hệ thống đang báo *"Tổ kiểm kê phải có đúng 1 Tổ trưởng và 1 Thư ký."* — BA chốt câu này và ghi vào md? | bb-kk:60, 152 | Dùng câu hiện tại làm câu chính thức |  |
| B6 | "Ngày của việc" ở nhóm *Việc đang chờ duyệt* là Ngày gửi duyệt của chứng từ, hay thời điểm việc được giao cho người đang giữ (kể cả sau Đổi người ký)? Hệ thống đang dùng thời điểm giao | tong-quan:369 | Giữ thời điểm giao |  |
| B8 | Có bổ sung vào nhvk:97 luật "Mã bộ phận trùng trong file thì báo lỗi, không nhập" không? (hệ thống đã làm theo PM-2059) | nhvk:97 | Bổ sung cho khớp hệ thống |  |
| B9 | Thông báo nhập hàng: prototype có *Số hợp đồng* (chọn từ HĐ của nhánh) và *Ngày ký HĐ* (tự điền, khóa), md không có. Thêm vào md không? | prototype `Lap-thong-bao-nhap-hang/index.html:149-161`; `thong-bao-nhap-hang.md` | Bổ sung md theo prototype |  |
| B10 | Thẻ lô: prototype tách *Ngăn/Lô* thành 2 cột và đổi tiêu đề *Số QĐ* → *Số văn bản*; md giữ 1 cột *Ngăn/Lô*. Theo prototype hay md? | `shared/the-lo-hang-common.js:51-68`; the-lo-hang:24 | Theo md cho tới khi BA sửa md |  |

Tổng: 34 câu (8 ưu tiên + 26 còn lại).
