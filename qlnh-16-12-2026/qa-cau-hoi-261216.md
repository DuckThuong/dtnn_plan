# Câu hỏi gửi BA — Quản lý nhập hàng, 16/12/2026 (rà lại 17/12/2026)

Căn cứ docs `business` mốc **`3c3404c57`** (17/12/2026, đã gồm vòng 90–91). **BA-84** = `nhap-hang/Q&A/ba-review-261215-1402-nhap-hang-phan-hoi-34-cau-vong-84.md`. File này **chỉ còn câu docs và BA-84 chưa trả lời**. Mỗi câu ghi chỗ trong md / BA-84, đề xuất của dev (BA có quyền chọn khác) và cột **Trả lời** để BA điền.

Tên md viết gọn: quy-uoc = `nhap-hang/_quy-uoc/quy-uoc-ql-nk.md` · phan-quyen = `nhap-hang/_quy-uoc/phan-quyen-dieu-chuyen-noi-bo.md` · tong-quan = `nhap-hang/0-thiet-ke-tong-quan.md` · bb-kk = `quyet-dinh/chi-cuc-bb-kk.md` · lnk = `lenh-nhap-kho.md` · bkpnk = `bang-ke-phieu-nhap-kho.md` · qlvb = `quan-ly-van-ban.md` · the-kho / the-lo-hang = `luu-kho/*.md`.

## 1. Ưu tiên — đang chặn việc dev (2 câu)

| Mã | Câu hỏi | Căn cứ | Đề xuất | Trả lời |
|---|---|---|---|---|
| Q19.1 | BBKK dòng thêm tay: lô 311 đang tồn ở **hàng cha** (GOODS 1503 "Gạo tẻ trắng các loại", không phải lá) ⇒ ô Tên hàng trả rỗng. Tồn ở hàng cha là dữ liệu thử sai, hay nguồn phải nhận cả hàng đang có tồn dù không phải lá? | bb-kk:151; BA-84:44 · D23 | Tồn chỉ phát sinh ở hàng lá ⇒ coi là dữ liệu thử |  |
| Q20.3 | Thẻ lô — Thủ kho "gán ở cấp cao hơn (vd Điểm kho) kế thừa xuống Ngăn/Lô theo phạm vi cây Phân quyền kho". Cây có cả nút **Chi cục**; tính tới Chi cục thì lô 1483 trên DEV ra **52 tên** Thủ kho. "Cấp cao hơn" dừng ở **Điểm kho** hay tính cả **Chi cục**? | the-lo-hang:38; tong-quan:601 · D30 | Dừng ở Điểm kho |  |

## 2. Còn lại — không chặn (5 câu)

| Mã | Câu hỏi | Căn cứ | Đề xuất | Trả lời |
|---|---|---|---|---|
| Q16.1 | Đổi người ký liên đơn vị: "chân đơn vị đi" gồm những bước ký nào của từng chứng từ (BBĐC, BBGN, BKCH ĐCNB…)? | phan-quyen:55-58; BA-84:20, 95 | Mọi bước ký thuộc đơn vị gửi hàng |  |
| Q17.1 | Đổi tên menu Danh mục: (1) danh mục nào đổi, tên mới có phải 8 tên ở tong-quan:31 không? (2) Tên sheet Excel có dấu hay không dấu? | tong-quan:31, 33; BA-84:43, 98 · D34 | Tên chuẩn = tong-quan:31; sheet không dấu |  |
| Q5.1 | `<tên cấp>` trong "Chưa có người có vai trò ký cấp <tên cấp>" lấy theo tên bước ký đang cấu hình hay tên cấp ghi trong docs (vd "Tài chính – Kế toán", "Trưởng điểm kho")? | lnk:133; bkpnk:74; quy-uoc:155-162; BA-84:36 | Tên bước ký đang cấu hình |  |
| Q23.1 | In sổ Thẻ kho lấy "Mã QHNS chung của Điểm kho / Chi cục": mã này lưu ở đâu, và khi Điểm kho có mã khác Chi cục thì lấy mã nào? | the-kho:135, 143; BA-84:48 · D25 | Mã của Điểm kho, trống thì lấy Chi cục |  |
| Q28 | Đặc tả tích hợp văn bản Cấp Thủ tướng từ phân hệ Quản lý kế hoạch | qlvb:68, 154-155 · D43 | Có đặc tả rồi mới code |  |

Tổng: **7 câu**.
