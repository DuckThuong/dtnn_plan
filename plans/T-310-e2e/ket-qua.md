# T-310 — Kết quả E2E local (15/12/2026 16:20–16:40)

Môi trường: FE local `:4400` + config-engine local `:8104` (route `/config-engine/api/**`), DB DEV (script V85/D45 LEAD đã chạy 15:37 — `UPDATED_BY`/`CREATED_BY` = mã tệp), SSO thật. Tài khoản `luong_chicuc3` (CC-KV3); BBXNKL dùng tài khoản admin (KV3 không có BBXNKL). Harness chặn mọi request ghi: `BLOCKED []` ở mọi lần chạy, không bấm Lưu/Gửi.
Đường đi mọi ca: Sidebar **Quản lý nhập hàng → Nhập hàng → Loại hàng → Hình thức → danh sách QĐ (click số QĐ) → cây tiến trình → bước → chứng từ / nút (+) Thêm mới**. Không gõ URL chi tiết.

| AC | Ca | Kết quả đọc từ DOM / PDF | Ảnh | Kết luận |
|---|---|---|---|---|
| AC-1 | BBGN/0014/2026/CC-KV3 (QĐ 20/QĐ-CC-KV3 → bước 10.1) | Form: `innerText.includes('Mã QHNS') = false`. Bản in (Xem văn bản, PDF 2 trang, trích text pdfjs): 0 lần "QHNS" | `AC1-BBGN-0-form-fullpage.png`, `AC1-BBGN-2-xem-van-ban.png`, `AC1-BBGN-ban-in.pdf/.txt` | ĐẠT |
| AC-1 | BBDC/0004/2026/CC-KV3 (bước 12.1) | Form: số phần tử chứa "Mã QHNS" = 0 | `AC1-BBDC-0-form-fullpage.png` | ĐẠT |
| AC-1 | BBXNKL/0787/2026/CC-HN (QĐ 1510/QĐ-CC-HN → bước 14.1, admin) | Form: không có "Mã QHNS" | `AC1-BBXNKL-0-form-fullpage.png` | ĐẠT |
| AC-1 | Dữ liệu cũ | Script chỉ đặt `DOC_TYPE_FIELD.VISIBLE_WHEN='FALSE'` cho `BUDGET_REL_CODE` (BBXNKL/BBDC/BBGN), không đụng `DOC_ATTR` | — | ĐẠT (theo DB) |
| AC-2 | BKCH/0002/2026/CC-KV3 (bước 5.1) | Form: còn ô "Mã QHNS" (1 phần tử, giá trị đang rỗng). Bản in "theo mẫu hiện tại" (`render-current-template`): dòng 1 `ĐƠN VỊ: CHI CỤC DTNN KHU VỰC III`, dòng 2 `MÃ QHNS: …` | `AC2-BKCH-1-o-ma-qhns-vien-do.png`, `AC2-BKCH-3-ban-in-mau-hien-tai.png/.pdf/.txt` | ĐẠT |
| AC-3 | Tạo mới BBĐC dưới QĐ 20/QĐ-CC-KV3 (nút ⊕ "Thêm mới BB đối chiếu") | Ô "Năm kế hoạch" = `2026` tự điền (QĐ gốc 391/QĐ-CDTNN), widget nhãn không có `<input>` ⇒ thử gõ "99" không đổi giá trị | `AC3-BBDC-moi-Năm-kế-hoạch.png` | ĐẠT |
| AC-4 | Tạo mới BBGN dưới QĐ 20/QĐ-CC-KV3 (⊕ "Thêm mới BB giao nhận"); Số hợp đồng `TEST1_391-QĐ-CDTNN/HĐMB` | Lưới "BÊN GIAO — danh sách đại diện" tự có 1 dòng, Họ và tên = `Đại diện TEST1_` (request `field-options/batch` + `grid-rows` qua BE local) | `AC4-BBGN-moi-ben-giao.png` | ĐẠT |
| AC-5 | Tạo mới LNK dưới QĐ 20/QĐ-CC-KV3 (⊕ "Thêm mới Lệnh nhập kho") | Ô "Năm kế hoạch" = `2026`, dạng nhãn không có `<input>`, gõ thử không đổi | `AC5-LNK-moi-Năm-kế-hoạch.png` | ĐẠT |

Ghi chú:
- Năm trên DEV đều 2026 nên chưa tách được ca QĐ gốc khác năm.
- QĐ 398/QĐ-CDTNN (Muối, CLKK) nhánh đã Hoàn thành ⇒ không còn nút Thêm mới BBGN, nên AC-4 chạy trên QĐ 20/QĐ-CC-KV3.
- BKCH Đã duyệt: tab mặc định "Văn bản đã ký gốc" là PDF test giả; kiểm mẫu bằng tab "Bản in theo mẫu hiện tại".
- Kịch bản: `t310-e2e.cjs` (AC-1/2), `t310-new.cjs` (AC-3/4/5) cùng thư mục.
