# KB-211 — 19 mã Lệch (kịch bản kiểm thử 211–271) thành câu hỏi BA/SA (T-394, 17/12/2026)

Nguồn duy nhất: `plans/verify-261215/KB-211-doi-chieu.md` (T-368) — bảng mục 3 (19 mục Lệch) + bằng chứng dùng chung E1–E9 (mục 1) + đề xuất mục 4.
Kịch bản gốc: `docs/business/docs/test/kich-ban-kiem-thu/Phu luc II.7_Kich ban kiem thu Quan ly nhap hang_V1.0.docx` (bản text `plans/verify-261215/T-368-kb-goc.txt`).
Khung: giống `plan and other/qlnh-16-12-2026/qa-cau-hoi-261216.md` (Mã | Câu hỏi | Căn cứ | Đề xuất | Trả lời). **Tệp riêng — chưa gộp vào `qa-cau-hoi-261216.md`** (anh quyết gộp/gửi ở mục Gửi-QA).

Giới hạn (giữ từ T-368): kịch bản viết cho **app mobile**, repo không có mã app; kết luận là hành vi web/BE/DB dùng chung, mức mục, chưa chạy từng bước trên UI. Bằng chứng DB là SELECT DEV ngày 16/12 — [Unverified] chưa SELECT lại 17/12.
Người nhận gợi ý ở cuối cột Câu hỏi: **[BA]** = luật/chữ nghiệp vụ, **[SA]** = cấu hình kỹ thuật, **[Tester]** = sửa kịch bản.

## Bằng chứng dùng chung (rút gọn từ KB-211-doi-chieu.md mục 1)

| Mã | Tóm tắt |
|---|---|
| E1 | `DOC_TYPE` 386 (LNK): `REQUIRE_APPROVAL=1`, `SIGN_SUBMIT_MODES=INTERNAL,EXTERNAL` |
| E2 | Luật LNK: REQUIRED `BASIS_CONTENT`…; COMPARE `DEADLINE_DATE` ≥ `DOC_DATE`/`SIGN_DATE`; COMPARE `SIGN_DATE` ≥ `DOC_DATE` |
| E3 | Luật trên `MSG_KEY='validation.required'`/`'validation.compare'` ⇒ `DocFieldValidationService.java:941-952` báo `"<nhãn> <lý do mặc định>"`, không ra "Vui lòng nhập: Căn cứ" / "Ngày ký lệnh nhập kho phải lớn hơn hoặc bằng Ngày lập." |
| E4 | `DOC_TYPE` 401 (PNK): `SIGN_SUBMIT_MODES=EXTERNAL` (chỉ gửi ngoài) |
| E5 | `bin-card-detail.component.html:107-108`: Số phiếu `disabled` (chỉ Diễn giải sửa được) |
| E6 | `bin-card.const.ts:80` Diễn giải Thẻ kho max 10000; `stock-card.const.ts:142` Thẻ KK 1000; kịch bản 254.1: 500 |
| E9 | `DOC_TYPE` 406 (BBKK): MAX `DOC_DATE` = NOW với `MSG_KEY=' '` (câu mặc định) |

## Câu hỏi

| Mã | Câu hỏi | Căn cứ | Đề xuất | Trả lời |
|---|---|---|---|---|
| KB-215 | Lập LNK LT nhập khác: kịch bản 215.1 b5 chờ câu "Vui lòng nhập: Căn cứ", 215.2 b3 chờ "Ngày ký lệnh nhập kho phải lớn hơn hoặc bằng Ngày lập."; web báo câu mặc định "<nhãn> <lý do>". Chữ nào là chuẩn — sửa câu báo web hay sửa kịch bản? **[BA]** | KB-211 mục 3 dòng 215; E2, E3 | Chốt một mẫu chung cho mọi luật REQUIRED/COMPARE ("Vui lòng nhập: <nhãn>") rồi đổi `MSG_KEY` đồng loạt (1 task DB); câu trả lời áp luôn cho KB-218, 221, 224, 240, 248 |  |
| KB-218 | Lập LNK ĐCNB LT: (1) câu báo như KB-215; (2) web còn luật `UNIT_PRICE` bắt buộc khi `METHOD IN ('NHAP_DCNB','NHAP_DCGCC')` ("Chọn đơn giá theo phiếu xuất điều chuyển Đã duyệt…") mà kịch bản 218 chưa có bước nào. Bổ sung bước này vào kịch bản? **[BA][Tester]** | KB-211 dòng 218; E3; luật `UNIT_PRICE` | (1) theo KB-215; (2) giữ luật, tester bổ sung bước kiểm Đơn giá ĐCNB |  |
| KB-221 | Lập LNK muối nhập khác: câu báo bắt buộc / so sánh ngày khác kịch bản (cùng vấn đề KB-215). Áp chung câu trả lời KB-215? **[BA]** | KB-211 dòng 221; E3 | Áp theo KB-215 |  |
| KB-224 | Lập LNK ĐCNB muối: như KB-218 (câu báo + luật `UNIT_PRICE` ĐCNB kịch bản chưa nêu). Áp chung câu trả lời KB-218? **[BA][Tester]** | KB-211 dòng 224; E3 | Áp theo KB-218 |  |
| KB-229 | Phê duyệt PNK LT nhập khác: kịch bản 229.1 b3 "Giữ Trong hệ thống … chọn Người ký", nhưng DEV cấu hình PNK chỉ gửi **ngoài hệ thống** (`SIGN_SUBMIT_MODES=EXTERNAL`). PNK có được trình ký trong hệ thống không? **[BA][SA]** | KB-211 dòng 229; E4 | Nếu PNK chỉ ký ngoài là đúng ⇒ sửa kịch bản 229/232/235/238/245/253; nếu cần ký trong ⇒ task DB thêm `INTERNAL` + cấu hình người ký. [Unverified] chưa kiểm SIT có cùng cấu hình |  |
| KB-232 | Phê duyệt PNK ĐCNB LT: cùng vấn đề KB-229 (PNK chỉ EXTERNAL). Áp chung câu trả lời KB-229? **[BA][SA]** | KB-211 dòng 232; E4 | Áp theo KB-229 |  |
| KB-235 | Phê duyệt PNK muối nhập khác: cùng vấn đề KB-229. Áp chung? **[BA][SA]** | KB-211 dòng 235; E4 | Áp theo KB-229 |  |
| KB-238 | Phê duyệt PNK ĐCNB muối: cùng vấn đề KB-229. Áp chung? **[BA][SA]** | KB-211 dòng 238; E4 | Áp theo KB-229 |  |
| KB-239 | Mục 239 tên "Lập KH nhập hàng VTTB đấu thầu" nhưng các bước 239.1–239.4 chỉ tra cứu/tải/xem QĐ và ghi "Không có nút Thêm mới" (text kịch bản dòng 13912). Tiêu đề đúng là "Tra cứu KH nhập hàng VTTB đấu thầu"? **[Tester][BA]** | KB-211 dòng 239; QĐ lấy từ QLVB (`DOC_TYPE` 385 `DOC_GROUP=DECISION`) | Đổi tiêu đề kịch bản thành "Tra cứu"; web không đổi |  |
| KB-240 | Lập LNK VTTB đấu thầu: câu báo khác kịch bản (cùng vấn đề KB-215). Áp chung? **[BA]** | KB-211 dòng 240; E3 | Áp theo KB-215 |  |
| KB-245 | Phê duyệt PNK VTTB đấu thầu: cùng vấn đề KB-229 (PNK chỉ EXTERNAL). Áp chung? **[BA][SA]** | KB-211 dòng 245; E4 | Áp theo KB-229 |  |
| KB-248 | Lập LNK VTTB nhập khác: câu báo khác kịch bản (cùng vấn đề KB-215). Áp chung? **[BA]** | KB-211 dòng 248; E3 | Áp theo KB-215 |  |
| KB-253 | Phê duyệt PNK VTTB nhập khác: cùng vấn đề KB-229. Áp chung? **[BA][SA]** | KB-211 dòng 253; E4 | Áp theo KB-229 |  |
| KB-254 | Cập nhật Thẻ kho LT: kịch bản 254.1 b3 "xóa trống Số phiếu → báo Vui lòng nhập Số phiếu" và Diễn giải tối đa **500**; web: Số phiếu khoá (lấy từ phiếu, không sửa được), Diễn giải tối đa **10000**. (1) Số phiếu có được sửa trên Thẻ kho không? (2) Diễn giải giới hạn bao nhiêu ký tự? **[BA]** | KB-211 dòng 254; E5, E6; liên quan A72/D26 (Thẻ kho) | (1) Giữ khoá Số phiếu (dữ liệu lấy từ phiếu) ⇒ bỏ bước 254.1 b3 khỏi kịch bản; (2) BA chốt 500 thì sửa FE `bin-card.const.ts:80` (+ kiểm độ dài cột DB) |  |
| KB-257 | Cập nhật Thẻ kho muối: cùng vấn đề KB-254. Áp chung? **[BA]** | KB-211 dòng 257; E5, E6 | Áp theo KB-254 |  |
| KB-260 | Cập nhật Thẻ kho VTTB: cùng vấn đề KB-254. Áp chung? **[BA]** | KB-211 dòng 260; E5, E6 | Áp theo KB-254 |  |
| KB-263 | Mục 263 tên "Lập thẻ kiểm kê lương thực" nhưng nội dung là **Biên bản kiểm kê** (text kịch bản dòng 15476 "Chứng từ: Biên bản kiểm kê", 15492 "Số BB đúng mẫu BBKK-<2 số>/<năm>"). (1) Đổi tên mục thành BBKK, hay cần thêm kịch bản cho Thẻ kiểm kê thật (`STOCK_CARD`)? (2) 263.2 b2 chờ câu "Ngày kiểm kê (nhỏ hơn hoặc bằng ngày hiện tại)", web báo câu mặc định (`MSG_KEY=' '`) — chữ nào chuẩn? **[Tester][BA]** | KB-211 mục 2 ý 1, dòng 263; E9 | (1) Đổi tên 263–271 thành BBKK và bổ sung kịch bản Thẻ KK riêng; (2) câu báo theo mẫu chốt ở KB-215 |  |
| KB-266 | "Lập thẻ kiểm kê muối" (thực chất BBKK): cùng vấn đề KB-263. Áp chung? **[Tester][BA]** | KB-211 dòng 266; E9 | Áp theo KB-263 |  |
| KB-269 | "Lập thẻ kiểm kê VTTB" (thực chất BBKK): cùng vấn đề KB-263. Áp chung? **[Tester][BA]** | KB-211 dòng 269; E9 | Áp theo KB-263 |  |

Tổng: **19 câu** (215, 218, 221, 224, 229, 232, 235, 238, 239, 240, 245, 248, 253, 254, 257, 260, 263, 266, 269) — khớp "Lệch 19" của KB-211 mục 3.

## Nhóm theo câu gốc (để gửi gọn)

| Câu gốc | Áp cho | Chủ đề |
|---|---|---|
| KB-215 | 221, 240, 248 (+ phần câu báo của 218, 224, 263) | Mẫu câu báo bắt buộc / so sánh ngày |
| KB-218 | 224 | Luật Đơn giá ĐCNB chưa có trong kịch bản |
| KB-229 | 232, 235, 238, 245, 253 | PNK chỉ gửi ngoài hệ thống |
| KB-239 | — | Tiêu đề "Lập" nhưng chỉ tra cứu |
| KB-254 | 257, 260 | Thẻ kho: Số phiếu khoá, Diễn giải 500 vs 10000 |
| KB-263 | 266, 269 | "Thẻ kiểm kê" thực chất là BBKK |

## Chưa kiểm (giữ từ KB-211 mục 4, không thành câu hỏi riêng)

Cột Excel 255.2; nội dung mẫu in 215.5…; quy tắc "Có giá trị đến hết ngày = hôm nay + 30" — [Unverified] có mặc định ở FE hay không.
