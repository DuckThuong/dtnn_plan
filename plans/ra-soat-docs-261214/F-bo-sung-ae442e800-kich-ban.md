# F-bo-sung-ae442e800 — Rà kịch bản kiểm thử nhập hàng cc8d6320a → ae442e800 (T-270)

Chỉ đọc: `git show`, giải nén docx/xlsx ở `%TEMP%\t270` (ngoài repo), grep code. Không sửa code/docs/DB, không SIT, không push. Không sửa tong-hop/bao-cao/cau-hoi.

## 1. Kết quả so docx nhập hàng (690d48fcf)
Tệp: `docs/test/kich-ban-kiem-thu/Phu luc II.7_Kich ban kiem thu Quan ly nhap hang_V1.0.docx` (436.791 → 654.436 B). Text trích từ `word/document.xml`: 9.903 → 16.953 dòng.
- **Phần web (9.849 dòng đầu) giữ nguyên.** Chỉ 1 dòng bị bỏ/đổi: tiêu đề "Nội dung thực hiện kiểm thử trên giao diện APP MOBILE" → "…trên phiên bản APP MOBILE".
- **Toàn bộ thay đổi là phần thêm mới** từ dòng text ~9.850: mục **I.2 "Quản lý nhập hàng phiên bản APP"**. Không có kịch bản web nào đổi mã, bước hay kết quả kỳ vọng.
- Docx xuất hàng: bỏ qua theo yêu cầu.

## 2. Kịch bản mới (mã, vị trí, nội dung) và đối chiếu
Vị trí: docx ở trên, mục I.2; số dòng text là của bản trích, không phải số trang.

| Mã | Nội dung | Đối chiếu code | Phân loại |
|---|---|---|---|
| 184–189 (I.2.1, dòng text ~9.850–10.150) | Tra cứu tồn kho (tìm, xem DS, chi tiết, xuất Excel), hồ sơ liên quan, nhật ký bảo quản, lịch sử biến động, thông báo giao hàng, DS ký duyệt trên app. VD 184.4: xuất Excel gồm cột Loại hàng… ĐVT; 189.1: tìm theo số chứng từ ở *Việc của tôi* | Không có mã app trong `code/` (chỉ `backend`, `fe-angular`, `wt`). Grep BE không thấy controller/đường dẫn riêng cho mobile (chỉ khớp ở notify-service, không liên quan). [Inference] app gọi chung API web; chưa xác minh | Chờ BA (phạm vi app) |
| 190–210 (I.2.2.1) | Đấu thầu/trực tiếp: tra cứu KH, lập/tra cứu/phê duyệt Lệnh nhập kho LT·Muối, lập/tra cứu/gửi duyệt Phiếu nhập kho LT·Muối, lập/phê duyệt Bảng kê cân, 210 quét QR tra hàng. VD 198: điều kiện tiên quyết có "Quyết định giao NV… có 1 hợp đồng (ghi lại số QĐ, Đơn giá tên hàng đầu tiên)" | Luồng PNK/Lệnh nhập khớp mô hình web đã rà ở `tong-hop-3-phan.md` mục A/P2. QR (210): không tìm thấy xử lý QR trong BE (chưa grep FE) | Chờ BA (QR, app); phần luồng: [Inference] khớp web |
| 200.1, 203 | Gửi duyệt/Ký Phiếu nhập kho: "Giữ Trong hệ thống, ở sheet Người ký để trống người ký các bước (hệ thống tự chọn), Xác nhận" | Liên quan **A12/A13** (ca hết chân ký chặn Gửi duyệt): kịch bản chỉ có ca happy path, không có ca hết chân. Mã chặn ở `DocSignerPlanService.java:443-447` theo `tong-hop-3-phan.md` A12 (chưa mở lại) | Khớp tổng hợp A12 (chưa chạy thử) |
| 211–238 (I.2.2.2) | Mua khác / ĐCNB LT·Muối: tra cứu KH, Lệnh nhập kho, Phiếu nhập kho (lập/tra cứu/phê duyệt). VD 215: Lệnh nhập khác, Ngày lập = Ngày ký = hôm nay, Có giá trị đến hết ngày = hôm nay + 30 | Quy tắc "Có giá trị đến hết ngày = +30" chưa đối chiếu với docs/code trong lượt này | Chưa đối chiếu (đề xuất giao tiếp) |
| 239–253 (I.2.2.3, I.2.2.4) | Vật tư thiết bị đấu thầu/khác: KH, Lệnh, Phiếu nhập kho | Như trên | Chưa đối chiếu |
| 254–271 (I.2.2.5) | Thẻ nhập kho / thẻ kiểm kê LT·Muối·VTTB: lập, tra cứu, phê duyệt. VD 254.1: thẻ kho Dự thảo sinh từ PNK, ô Diễn giải tối đa 500 ký tự | Liên quan thẻ kho/thẻ kiểm kê (mục P3 tong-hop). Giới hạn 500 ký tự: chưa kiểm | Chưa đối chiếu |
| 272–280+ (I.2.2.6) | BB giao nhận hàng LT·Muối·VTTB (ĐCNB/tạm xuất–tái nhập): lập, tra cứu, phê duyệt | Liên quan A11 (BBGN hình thức khác: bên nhận phải Phê duyệt, nguy cơ regression) | Nguy cơ regression (theo A11) |

Chưa liệt kê hết các kịch bản sau 280 và chưa đọc từng bước/kết quả kỳ vọng. Mục "Chưa đối chiếu" = chưa làm, không phải đã khớp.

## 3. Scenario_QLHDT.xlsx (cfcf31ba2, b800afa93)
- cfcf31ba2 thêm mới (26 KB), b800afa93 điền bước + kết quả kỳ vọng (→ 31 KB). 2 sheet: "Account infor", "Scenario QLHDT". Phần "I. Nhập hàng" bắt đầu mục I.1.3.1 (Quản lý/Tra cứu kế hoạch nhập hàng LT·Muối đấu thầu/trực tiếp: tạo mới, cập nhật, xóa, xem văn bản, tìm kiếm, xuất DS, xem DS, xem chi tiết, tải).
- Cột Result / PIC Test / Ngày test: [Unverified] chưa điền (chỉ đọc sharedStrings, chưa xem ô cụ thể).
- Chưa đối chiếu từng bước với FE/BE.

## 4. Liên quan PM-2062/2064/2518/2519/A12, mục A/D/Q tong-hop
- A12/A13: xem hàng 200.1.
- A11: xem hàng 272–280.
- PM-2062/2064/2518/2519: không tìm thấy mã này trong phần docx đã đọc (chỉ lướt các tiêu đề và 6 kịch bản mẫu).
- Không có kịch bản nào làm đổi trạng thái mục A/D/Q hiện có.

## 5. Câu hỏi BA đề xuất (tôi không ghi vào cau-hoi theo chỉ đạo)
- **P1 [BA + Tester SaCTM]:** Kịch bản 690d48fcf thêm mục I.2 "phiên bản APP" (184–280+). Phạm vi đợt này có gồm app mobile không? Trong code chỉ có `backend`, `fe-angular`, `wt`.
- **P2 [BA]:** `phieu-nhap-kho.md:210` (fd64960b5): bản in PNK C20a-HD chỉ in tên điểm kho (vd ĐK21.KV3) hay cả mã? Docs ghi [Inference]; không thấy mẫu in trong code.

## 6. Tóm tắt cũng cho mục md (fd64960b5 và d78e8e759)
- `the-lo-hang.md:33` (nhiều Thủ kho): BE `LotCardKeeperResolver.java:58,109`, `LotCardAssembler.java:126-128`. [Inference] khớp hướng, chưa kiểm chỗ nối bằng dấu phẩy. Nguồn Phân quyền kho chưa kiểm.
- `the-lo-hang.md:48`: chỉ sửa link, không đổi nghiệp vụ.
- `phieu-nhap-kho.md:210`: xem P2.
- `ra-soat-toan-bo-md-quy-trinh-nhap-hang.md:1372-1382`: tổng hợp vòng 79 (đã có A1–A21); còn mở V76 R10, V77 R04.
- `danh-muc-hang-dtqg.md:249`, `So-bao-quan.md`: `PreservationMethodResolver.java:15-17` đã lấy TT-PPBQ theo mặt hàng. Khớp code.
- Các commit QLCL-VTTB / xuất hàng / prototype: ngoài phạm vi QLNH.

## 7. Ghi chú đính chính
Lượt đầu tôi ghi nhầm báo cáo vào `T-270-cap-nhat-ra-soat-cc8d6320a-ae442e800.md` và thêm B9/B10 vào `cau-hoi-BA-cho-QA-docs.md`. Đã hoàn lại dòng B9/B10 trong `cau-hoi` và chuyển nội dung về tệp này.
