# Câu hỏi gửi BA — Quản lý nhập hàng, 18/12/2026

Người nhận: **SaCTM** (tác giả commit `9bb39ecea` *docs(nhap-hang): them luat nhin thay chung tu theo trang thai*, 18/12/2026 09:47).
Căn cứ docs `business` mốc **`71e46da64`** (18/12/2026). File này **chỉ có câu md và prototype chưa trả lời**; câu đã tự chốt theo md ghi ở `bao-cao-tong-hop-261218.md` mục 3f.

Tên md viết gọn (gốc `docs/nhap-hang/`): quy-uoc = `_quy-uoc/quy-uoc-ql-nk.md` · tong-quan = `0-thiet-ke-tong-quan.md` · the-kho / the-kiem-ke = `luu-kho/*.md` · bbdc, bbgn = `nhap-hang/quan-ly-nhap-kho/{bien-ban-doi-chieu, bien-ban-giao-nhan}.md`.

**Bộ 10 câu ngày 16/12:** BA đã trả lời hết ở `Q&A/ba-reply-261217-1300-nhap-hang-10-cau-con-lai.md`, nên không còn câu cũ.

## 1. Ưu tiên — chặn việc VIS-1812 (2 câu)

| Mã | Câu hỏi | Căn cứ | Đề xuất của dev | Trả lời |
|---|---|---|---|---|
| VIS-1 | Luật *Nhìn thấy chứng từ theo trạng thái* ghi phạm vi là "Danh sách và Tra cứu". Luật này có áp cho **cây tiến trình nhập hàng** (node chứng từ trên cây và số đếm trên node) không? Cụ thể: (a) node chứng từ **Dự thảo** của người khác có ẩn trên cây không? (b) node chứng từ **Chờ duyệt** có ẩn với user cùng Chi cục **chưa tới lượt ký** không? Nếu ẩn (b), người đó không thấy nhánh đang chờ chứng từ nào. | quy-uoc:295 ("Danh sách và Tra cứu còn lọc theo trạng thái"), quy-uoc:299-301; tong-quan:603. md xuất hàng (ThuDT62, commit `1125347dd`) cũng đang ghi điểm này là *"[Suy luận — cần BA xác nhận]"* | (a) **Ẩn** Dự thảo của người khác trên cây và không đếm, giống màn Kiểm tra chất lượng. (b) **Không ẩn** Chờ duyệt trên cây: node vẫn hiện để theo dõi tiến trình, nhưng mở xem chi tiết thì theo luật Danh sách |  |
| VIS-2 | Luật *Dự thảo chỉ người lập thấy* có áp cho **Thẻ kho** và **Thẻ kiểm kê** (màn Lưu kho) không? Thẻ kho Dự thảo do user bấm *Tổng hợp thẻ* sinh ra, và *Tổng hợp thẻ* bỏ qua phiếu đã có thẻ Dự thảo. Nếu áp luật này, khi user A đã tổng hợp thì user B cùng điểm kho **không thấy thẻ** và **cũng không tổng hợp lại được** phiếu đó (thẻ "mất" với B tới khi A gửi duyệt). | the-kho:13 (cơ chế *Tổng hợp thẻ*, "chưa có thẻ ở Dự thảo / Chờ duyệt / Đã duyệt"); quy-uoc:293-306; tong-quan:603 (áp "chứng từ" của Quản lý nhập hàng · Lưu kho) | **Không áp** cho Thẻ kho và Thẻ kiểm kê: thẻ Dự thảo hiện cho mọi user trong phạm vi kho, như hiện tại. Chỉ áp cho chứng từ nhập hàng và văn bản Căn cứ quản lý hàng |  |

Tổng: **2 câu**.

## 2. Thông tin gửi kèm (không cần trả lời)

- **D48:** với nhánh cũ mà Chi cục chưa có QĐ giao nhiệm vụ, dev giữ trần số lượng theo dòng *Đến* của QĐ điều chuyển. md không nói ca này. LEAD đồng ý ngày 17/12 (`plans/T-445/ket-qua.md` mục Tồn đọng).
- **bbdc:67, bbgn:58:** cột "Ai được thao tác" của dòng Dự thảo còn ghi "Người có quyền thao tác kho". Dev làm theo luật mới ngày 18/12 (Dự thảo chỉ người lập thấy và sửa). Khi cập nhật md, BA nên sửa 2 dòng này cho khớp quy-uoc:299.
