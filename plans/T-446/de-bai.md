# T-446 — Đề bài đầy đủ (LEAD, 17/12/2026 15:30)

Tên việc bị cắt khi hiển thị, lấy tệp này làm đề.

## Mục tiêu
Script cấu hình sửa các ô lấy dữ liệu theo `:DECISION_NO` của nhánh ĐCNB, để nhánh dùng Số QĐ **gốc cây** (T-442) vẫn ra đúng lượng / kho / hàng / giá **của điểm kho**. Đi cùng T-442.

## Ràng buộc
- **KHÔNG chạy DEV, KHÔNG commit** tới khi LEAD báo. Kèm ROLLBACK, dry-run, test script.
- Chỉ áp `NHAP_DCNB` / `NHAP_DCGCC`. Nhánh SQL của hình thức khác giữ nguyên chữ. Không đụng chiều xuất.
- `34462` thuộc **T-442** (mục B.1), không làm ở đây. `LNK 32601`, `PNK 34138` đã xong (D48). `BKCH 32699` giữ nguyên.

## Nguồn chung
1. QĐ giao NV Đã duyệt, chưa bị thay, của **đúng Chi cục của kho / người lập**: số = Số QĐ trên chứng từ, hoặc căn cứ nó, hoặc cùng `BRANCH_KEY`, hoặc `BRANCH_KEY` có vế đầu = id QĐ gốc.
2. Chi cục chưa có QĐ giao NV nào: dòng **Đến** của QĐ điều chuyển nội bộ Chi cục trong nhánh. **Không** lùi về dòng Chi cục của QĐ Cục.

## Danh sách ô = hợp của nhóm 3 và nhóm 4
| Nhóm | Ô | Nguồn |
|---|---|---|
| Lượng | PNK 34136 · BBGN 27694 (*) | nguồn chung, điểm kho × tên hàng |
| Kho | LNK 32242 · BKCH 32688 · BBGN 27675 · BBĐC 34469 · PNK 34103 (giữ lọc hợp đồng) · BCKQ 24067 · BBXNKL 5484 (*) · TBNH 31596 (*) | điểm kho của nguồn chung |
| Hàng, ĐVT | LNK 32254 (*) · BBGN 27705 (*), 27693 (*) · BBĐC 34454 (*) | hàng của nguồn chung |
| Giá / tên hàng | LNK 32260, 32330 · PNK 34132, 34133, 34139 | phiếu xuất Đã duyệt của QĐ xuất căn cứ QĐ điều chuyển; tìm thêm QĐ ĐCNB con của số gốc |
| Bên giao | BBGN 27656 · BBĐC 34477 · BKCH 32693 | dòng **Đi** của QĐ gốc; trong 1 Chi cục lấy thêm dòng Đi ở QĐ con |

(*) chỉ nhóm 4 nêu. Với từng ô này: chạy thử số QĐ gốc so với số QĐ của nhánh. Có lệch thì sửa, không lệch thì bỏ và ghi lý do.

Căn cứ md từng ô: bảng của nhóm 3 ở `plans/T-442/15-o.md` (nhóm 3 đang ghi).

## Ô kho khi QĐ Cục có nhiều Chi cục Đến
Không chấp nhận hiện điểm kho của mọi Chi cục Đến. Lọc theo Chi cục của nhánh; ô không nhận được mã nhánh thì lọc theo Chi cục của người lập (bind đang có). Không có bind nào dùng được thì **dừng và báo LEAD** kèm tên ô, không tự mở rộng.

## Bằng chứng phải có
1. So cũ/mới trên mọi chứng từ ĐCNB đang có của DEV (chỉ đọc), từng ô: **0 dòng đổi**. Có dòng đổi thì liệt kê.
2. Ca nhánh mới (thay Số QĐ bằng gốc cây):
   - 315/QĐ-DTNN tại kho 100016: PNK 34136 = **300**, không phải 1000.
   - 245 → 1947: giá = **3000**, không rỗng.
   - 918 → 103: đủ **19** người giao.
   - Kho chưa được giao: không có trong danh sách chọn.
3. Thời gian chạy câu SQL mới so với cũ ở từng ô kho.
4. Test script, đọc xml.

Kết quả ghi `plans/T-446/ket-qua.md`.
