# T-442 (D56) — E2E local, 17–18/12/2026

Môi trường: FE local `:4400` (`ng serve dtnn`, nhánh `thuongtd6/feat/update-qlnh`), config-engine local `:8117` dựng từ HEAD BE (jar trong `%TEMP%\t442-be`), DB DEV. Harness chặn mọi request ghi (`ALLOW_WRITE=0`), chỉ mở form ⊕ và đọc ô tự điền, không Lưu. Tài khoản quản trị của phòng; mật khẩu không có trong log/ảnh.

## Kết quả

| # | Ca | Cây (gốc) | Kỳ vọng | Quan sát | Log |
|---|---|---|---|---|---|
| 1 | LT nhánh mới trong 1 Chi cục | 36018 (`1522/QĐ-CC-HN`) | BKCH, PNK lấy QĐ gốc cây | BKCH, PNK: `1522/QĐ-CC-HN`, ngày 02/12/2026 | log-1, `out/lt-1cc-moi-*.png` |
| 2 | Vật tư nhánh mới, gốc QĐ Cục | 28692 (`193/QĐ-CUC-TEST`, QĐ giao NV 1141) | PNK, LNK lấy `193/QĐ-CUC-TEST` | PNK, LNK: `193/QĐ-CUC-TEST`, ngày 23/11/2026 | log-3 |
| 3 | Vật tư nhánh đang dùng QĐ giao NV (B.3) | 35672 (gốc `18/QĐ-DTNN`, đang giữ `1511`) | Giữ `1511/QĐ-CC-HN` tới Kết thúc | PNK: `1511/QĐ-CC-HN` | log-3 |
| 4 | Thực nhập khác 0 | 36097:6 | `imported` > 0 | Gạo: chỉ tiêu 2000, thực nhập 1503 | log-4, log-5 |
| 5 | Popup Kết thúc liệt kê Chờ duyệt / Dự thảo | 36097:6, 35672:6, 18673:6 | Đủ, không trùng | 36097: 4 chứng từ; 35672: 3. **18673 lần đầu KHÔNG ĐẠT**: BKCH 19273, LNK 19066, BKCH 19282 mỗi cái hiện 3 lần (chứng từ gắn nhiều QĐ của cùng cây). Đã sửa (`93e9e94ad`), chạy lại: 3 chứng từ, không trùng | log-4 (trước), log-5 (sau) |
| 6 | Lập BCKQ sau Kết thúc | — | ⊕ BCKQ hiện, Số QĐ gốc cây | **Chưa E2E được.** Cây 22220 đã Kết thúc nhưng đã có BCKQ (23384, lập 20/11, Đã duyệt) nên không còn ⊕. SELECT DEV: chỉ 3 nhánh ĐCNB đã Kết thúc mà chưa có BCKQ (10777:7, 2459:6, 339:6); mở cây 339 trả rỗng. Muốn có ca sạch phải tự tạo nhánh mới rồi Kết thúc (ghi DB) — chưa làm | log-3, log-4 |

Ghi chú: ở ca 4, `blockedReason` của 36097 là do gọi đối chiếu trên QĐ gốc (1524) thay vì QĐ mở nhánh (1525) — cách gọi của script, không phải lỗi.

## Vòng 1 (18/12, sau khi LEAD trả lại)

### (b) Chạy lại ca 1, ca 2 sau script 19 ô T-446 (DEV 08:54)
Script đã có trên DEV: SELECT kiểm 19/19 ô `UPDATED_BY = update-nhap-hang-261218-d56-15-o-dcnb`, `CO_R7 = 1`, `UPDATED_AT` 18/12 08:54:21.
Cách đo: mở ⊕ như ca 1–2 (chặn ghi), bắt phản hồi `field-options/batch` của các ô T-446 (`cay3.cjs`, log-7, log-8). Ô kho thì chạy thêm nguồn ô với cùng tham số trên DEV, chỉ đọc (`kho-pnk.cjs`), so nguồn hiện tại với nguồn cũ trong `plans/T-446/cau-moi.cjs`.

| Ca | Chứng từ | Tham số form gửi | Số QĐ | Hàng | Lượng | Đơn giá | Kho (ô `WAREHOUSE_ID`) |
|---|---|---|---|---|---|---|---|
| 1 · 36018 LT | PNK | `DECISION_NO=1522/QĐ-CC-HN` (gốc cây) | `1522/QĐ-CC-HN` | Gạo tẻ trắng (1503) | `DOC_QTY` 2000 | 25.000 (`UNIT_PRICE`, `TRANSFER_PRICE`) | 34103: 2381 dòng / 1211 chọn được, không rỗng; cũ = mới (gốc cây cũng là QĐ mở nhánh) |
| 1 · 36018 LT | LNK | như trên | `1522/QĐ-CC-HN` | Gạo tẻ trắng (1503) | ô `DOC_QTY` 32259 không thuộc T-446, form để trống | 25.000 | 32242: 209 dòng / 195 chọn được; cũ = mới |
| 2 · 28692 VT (QĐ giao NV 1141) | PNK | `DECISION_NO=193/QĐ-CUC-TEST` (gốc cây, KHÔNG phải 1141) | `193/QĐ-CUC-TEST` | **rỗng** | — | — | 34103: 1211 chọn được (cũ theo gốc: 1541) ⇒ đã thu hẹp theo nhánh |
| 2 · 28692 VT | LNK | như trên | `193/QĐ-CUC-TEST` | Phao tròn cứu sinh (1506) | — | **rỗng** (`UNIT_PRICE`, `TRANSFER_PRICE`) | 32242: 195 chọn được (cũ theo gốc: 209) |

Kết luận (b):
- Cả 4 form gửi `DECISION_NO` = số gốc cây, không gửi QĐ giao NV ⇒ lượng/kho/đơn giá/hàng tra theo gốc cây: ĐẠT.
- Ca 1: hàng, lượng, đơn giá, kho đều có giá trị: ĐẠT.
- Ca 2: kho có giá trị và đã lọc theo nhánh: ĐẠT. **PNK Hàng (34132), Đơn giá PNK (34139) và LNK (32260) rỗng.** Đây là thiếu dữ liệu, không phải hồi quy T-446: với ĐCNB các ô này lấy từ PXK Đã duyệt có QĐ xuất thuộc cây, mà cây 193 chưa có PXK nào. Chạy nguồn trên DEV cho kết quả 0 dòng với cả gốc `193/QĐ-CUC-TEST` lẫn QĐ giao NV `1141/QĐ-CC-HN`, ở cả nguồn cũ và nguồn mới.
- Ghi chú: lần đọc đầu (log-6, chờ 16s), PNK ca 1 có Số QĐ trống; đọc lại sau 25s (log-7, log-8) thì có `1522/QĐ-CC-HN`. Đây là do form tải chậm, không phải lỗi.

### (a) Ca 6 — BCKQ sau Kết thúc, dữ liệu tự tạo trên giao diện: CHƯA XONG
Kế hoạch: tạo một cây mới hoàn toàn, không gắn vào cây có sẵn.
1. admin_dtnn lập QĐ Cục "QĐ điều chuyển giữa các Chi cục" (Vật tư, Phao tròn cứu sinh 10 chiếc, Đến: Chi cục KV III), gửi QLVB giả lập của DEV để được duyệt. **Đã lưu**: 38301 `407/QĐ-CDTNN`, Dự thảo (log-c6-1, `out/c6-tao-5-sau-luu.png`).
2. luong_chicuc3 lập "QĐ giao nhiệm vụ nhập hàng cho các điểm kho" căn cứ `407/QĐ-CDTNN` ⇒ mở nhánh 38301:90055, gốc cây ≠ QĐ giao NV.
3. Bắt đầu thực hiện → chứng từ → Kết thúc → ⊕ BCKQ: kiểm "Số QĐ cấp thực hiện" = `407/QĐ-CDTNN`.

Bị chặn ở bước 1, lúc Gửi trình (đã mở được danh sách người nhận QLVB, chưa bấm Xác nhận gửi). Từ khoảng 09:20 ngày 18/12, SSO của DEV trả 400 `Không truy cập được kho phiên đăng nhập. Vui lòng thử lại sau.` (`manager-service` 10.15.24.72:8001 `/cdtnn-manager/auth/sso/login`, gọi thẳng cũng vậy, redirect về DEV hay về local đều vậy). Tôi đã thử lại mỗi 30s trong khoảng 09:23–09:38, vẫn 400. Không đăng nhập được thì không chạy tiếp luồng màn hình.
Dữ liệu đã tạo: `tao-moi.tsv`.

## Sửa trong lượt này
- BE `93e9e94ad`: `DocExecutionStatusService.branchDocuments` khử trùng theo `DOC_HEADER_ID` cả ở phần duyệt cây (trước đó chỉ khử ở phần hợp theo mã nhánh) — đúng điều kiện A.3 của LEAD. Test mới `documentLinkedToSeveralDecisionsOfTheTreeIsListedOnce`.
- Unit test: 23 lớp liên quan (`DocExecutionStatus*`, `DocHeaderExecutionFlow*`, `DocImportQuota*`, `DocDecisionBranchGuard*`, `DocTransfer*`) — 170 test, 0 lỗi (đọc XML `build/test-results`).
- FE không đổi trong lượt này.
