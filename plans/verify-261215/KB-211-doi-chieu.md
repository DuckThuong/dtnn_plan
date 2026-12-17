# KB-211 — Đối chiếu kịch bản kiểm thử mã 211–271 với web hiện có (T-368, 16/12/2026)

Nguồn kịch bản: `docs/business/docs/test/kich-ban-kiem-thu/Phu luc II.7_Kich ban kiem thu Quan ly nhap hang_V1.0.docx`, mục I.2.2.2–I.2.2.5 (bản trích text `plans/verify-261215/T-368-kb-goc.txt`, dòng 11720–16175). 61 mã, ~290 bước con (x.1…x.5).
Chỉ đọc: DB DEV (SELECT), code `code/backend`, `code/fe-angular`. Không sửa code, không ghi DB.

## 0. Phạm vi và giới hạn (đọc trước)

- Kịch bản viết cho **app mobile**; repo không có mã app (`code/` chỉ có backend, fe-angular, wt). Kết luận ở đây là **hành vi web/BE/DB mà app dùng chung** — phần chỉ riêng app (bố cục, nút ⋮, thông báo toast, cử chỉ chạm) **không kiểm được** và ghi rõ là ngoài phạm vi.
- Kết luận ở **mức mục** (211…271), mỗi mục dẫn ≥ 1 bằng chứng. Chưa chạy từng bước con trên giao diện. `Khớp` = luật/cấu hình web đúng với kỳ vọng; `Lệch` = web khác kỳ vọng kịch bản (kịch bản hoặc web cần sửa); `Lỗi` = web hỏng thật (không có mục nào).
- Dùng chung các mã bằng chứng E1…E9 ở mục 1.

## 1. Bằng chứng dùng chung

| Mã | Bằng chứng |
|---|---|
| E1 | DB DEV `DOC_TYPE` 386 (LNK): `DOC_GROUP=ORDER`, `REQUIRE_APPROVAL=1`, `SIGN_SUBMIT_MODES=INTERNAL,EXTERNAL`, số `{MaChungTu}/{So}/{Nam}/{ChiCuc}/{Phong}` (khớp mẫu LNK/<số>/<năm>/<mã Chi cục> của 215.1). |
| E2 | DB DEV `DOC_FIELD_RULE` LNK: REQUIRED `BASIS_CONTENT` (Căn cứ), `DEADLINE_DATE`, `DOC_DATE`, `WAREHOUSE_ID`, `GOODS_ID`…; COMPARE `DEADLINE_DATE` ≥ `DOC_DATE` và ≥ `SIGN_DATE`; COMPARE `SIGN_DATE` ≥ `DOC_DATE`; MAX `DOC_DATE`/`SIGN_DATE` = TODAY. |
| E3 | Câu báo: các luật trên có `MSG_KEY='validation.required'` / `'validation.compare'` (không có khoảng trắng). `DocFieldValidationService.java:941-943` + `:951-952`: khoá không có trong messages ⇒ báo theo `"<nhãn> <lý do mặc định>"`, **không** ra "Vui lòng nhập: Căn cứ" (215.1 bước 5) hay "Ngày ký lệnh nhập kho phải lớn hơn hoặc bằng Ngày lập." (215.2 bước 3). Câu nguyên văn chỉ có khi `MSG_KEY` có khoảng trắng (`:972-974`), như `DEADLINE_DATE` ("Có giá trị đến hết ngày phải lớn hơn hoặc bằng Ngày lập."). |
| E4 | DB DEV `DOC_TYPE` 401 (PNK): `STOCK_EFFECT=IN`, `DOC_GROUP=STOCK_IO`, `REQUIRE_APPROVAL=1`, **`SIGN_SUBMIT_MODES=EXTERNAL`** (chỉ gửi ngoài). Kịch bản 229.1 bước 3 "Giữ Trong hệ thống … Người ký". |
| E5 | FE `bin-card-detail.component.html:91-134`: Số thẻ, Ngày thẻ, Loại phiếu, **Số phiếu (:107-108)**, Ngày phiếu, Đơn giá, Số HĐ đều `disabled`; chỉ `description` sửa được (:138-140). Tiêu chí 254.1 bước 3 "xóa trống Số phiếu → báo Vui lòng nhập Số phiếu" không thực hiện được. |
| E6 | `bin-card.const.ts:80`: `description: 10000` (Thẻ kho); `stock-card.const.ts:142`: `description: 1000` (Thẻ kiểm kê). Kịch bản 254.1: Diễn giải tối đa **500** ký tự. |
| E7 | FE `bin-card-detail.component.html:41,45` và `stock-card-detail.component.html:27,39,43,47`: có đủ Từ chối · Hủy văn bản · Phê duyệt · Gửi duyệt (khớp luồng 256.x/259.x/262.x). Lưu ý DB `DOC_TYPE` 509 (Thẻ kho) / 587 (Thẻ kiểm kê) có `REQUIRE_APPROVAL=0`, `SIGN_SUBMIT_MODES=NULL` — luồng duyệt của hai thẻ chạy ở `inventory-service` (`STOCK_CARD`), không qua `DOC_TYPE`. |
| E8 | FE `document-list.component.html:267` `handleExport()`: danh sách chứng từ động web **có** Xuất danh sách; kịch bản 211.2/212.2/213.2/214.2 kỳ vọng màn Nhập hàng **trên app không có** nút này (khác biệt có chủ ý app–web, không phải lỗi web). |
| E9 | DB DEV `DOC_TYPE` 406 (BBKK): `REQUIRE_APPROVAL=1`, `SIGN_SUBMIT_MODES=INTERNAL,EXTERNAL`, `DOC_GROUP=KK_BBKK`; REQUIRED `DECISION_NO` (Số QĐ kiểm kê, `validation.required`), `DOC_DATE` (Ngày kiểm kê), `ACTUAL_QTY`…; MAX `DOC_DATE` = NOW với `MSG_KEY=' '` (câu mặc định, không phải "…(nhỏ hơn hoặc bằng ngày hiện tại)" của 263.2 bước 2). |

## 2. Phát hiện chính

1. **Kịch bản 263–271 đặt tên "thẻ kiểm kê" nhưng nội dung là Biên bản kiểm kê (BBKK)** trong Nhập hàng (dòng text 15476, 15492: "Chứng từ: Biên bản kiểm kê", "Số BB đúng mẫu BBKK-<2 số>/<năm>"). Thẻ kiểm kê thật (`STOCK_CARD`, màn Thẻ kiểm kê) không được kịch bản này kiểm. → Lệch tiêu đề (kịch bản).
2. **Câu báo bắt buộc / so sánh ngày không đúng chữ kịch bản** (E3, E9): chữ kỳ vọng "Vui lòng nhập: <nhãn>" khác câu mặc định BE. Cùng họ với việc đổi câu báo ở các lô trước (xem `update-nhap-hang-261216-pm2547-…`). Lệch.
3. **Phiếu nhập kho chỉ cho gửi duyệt ngoài trên DEV** (E4): 229/232/235/238/245/253 bước "Trong hệ thống" không khớp cấu hình DEV. Cần BA/SA chốt cấu hình đúng (không sửa ở đây).
4. **Thẻ kho: Số phiếu khoá, Diễn giải 10000 ≠ 500** (E5, E6): 254/257/260 Lệch.

## 3. Bảng đối chiếu 211–271

| Mã | Nội dung | Kết luận | Dẫn chứng / ghi chú |
|---|---|---|---|
| 211 | Tra cứu KH nhập ĐCNB lương thực | Khớp | Danh sách lấy từ QLVB, nhóm `DECISION` (385: DOC_GROUP=DECISION); E8: phần "không có nút Xuất" là khác biệt app. Phần app không kiểm được |
| 212 | Tra cứu KH nhập khác lương thực | Khớp | như 211 (385, E8) |
| 213 | Tra cứu KH nhập ĐCNB muối | Khớp | như 211 |
| 214 | Tra cứu KH nhập khác muối | Khớp | như 211 |
| 215 | Lập Lệnh nhập kho LT nhập khác | Lệch | Luật khớp (E2, mẫu số E1) nhưng câu báo "Vui lòng nhập: Căn cứ" / "Ngày ký… ≥ Ngày lập" không có (E3) |
| 216 | Tra cứu Lệnh nhập kho LT nhập khác | Khớp | E1 (DOC_GROUP=ORDER), E8 (Xuất danh sách ở web) |
| 217 | Phê duyệt Lệnh nhập kho LT nhập khác | Khớp | E1 (REQUIRE_APPROVAL=1, INTERNAL,EXTERNAL) |
| 218 | Lập Lệnh nhập kho ĐCNB lương thực | Lệch | E3 như 215; thêm luật `UNIT_PRICE` bắt buộc khi `METHOD IN ('NHAP_DCNB','NHAP_DCGCC')` ("Chọn đơn giá theo phiếu xuất điều chuyển Đã duyệt…") mà kịch bản chưa nêu |
| 219 | Tra cứu Lệnh nhập kho ĐCNB lương thực | Khớp | E1 |
| 220 | Phê duyệt Lệnh nhập kho ĐCNB lương thực | Khớp | E1 |
| 221 | Lập Lệnh nhập kho muối nhập khác | Lệch | E3 |
| 222 | Tra cứu Lệnh nhập kho muối nhập khác | Khớp | E1 |
| 223 | Phê duyệt Lệnh nhập kho muối nhập khác | Khớp | E1 |
| 224 | Lập Lệnh nhập kho ĐCNB muối | Lệch | E3 + luật `UNIT_PRICE` như 218 |
| 225 | Tra cứu Lệnh nhập kho ĐCNB muối | Khớp | E1 |
| 226 | Phê duyệt Lệnh nhập kho ĐCNB muối | Khớp | E1 |
| 227 | Lập Phiếu nhập kho LT nhập khác | Khớp | E4 (PNK `STOCK_EFFECT=IN`); chi tiết từng bước chưa chạy |
| 228 | Tra cứu phiếu nhập kho LT nhập khác | Khớp | E4 (`DOC_GROUP=STOCK_IO`), E8 |
| 229 | Phê duyệt phiếu nhập kho LT nhập khác | Lệch | E4: PNK chỉ `EXTERNAL`, kịch bản 229.1 dùng "Trong hệ thống" |
| 230 | Lập Phiếu nhập kho ĐCNB lương thực | Khớp | E4 |
| 231 | Tra cứu phiếu nhập kho ĐCNB lương thực | Khớp | E4 |
| 232 | Phê duyệt phiếu nhập kho ĐCNB lương thực | Lệch | E4 |
| 233 | Lập Phiếu nhập kho muối nhập khác | Khớp | E4 |
| 234 | Tra cứu phiếu nhập kho muối nhập khác | Khớp | E4 |
| 235 | Phê duyệt phiếu nhập kho muối nhập khác | Lệch | E4 |
| 236 | Lập Phiếu nhập kho ĐCNB muối | Khớp | E4 |
| 237 | Tra cứu phiếu nhập kho ĐCNB muối | Khớp | E4 |
| 238 | Phê duyệt phiếu nhập kho ĐCNB muối | Lệch | E4 |
| 239 | "Lập KH nhập hàng VTTB đấu thầu" (nội dung thực: tìm/tải/xem QĐ nhập hàng Vật tư – Nhập theo kế hoạch) | Lệch | Tiêu đề "Lập" nhưng 239.1–239.4 chỉ tra cứu, "Không có nút Thêm mới" (dòng 13912); phần tra cứu khớp như 211 (385) |
| 240 | Lập Lệnh nhập kho VTTB đấu thầu | Lệch | E3 |
| 241 | Tra cứu Lệnh nhập kho VTTB đấu thầu | Khớp | E1 |
| 242 | Phê duyệt Lệnh nhập kho VTTB đấu thầu | Khớp | E1 |
| 243 | Lập Phiếu nhập kho VTTB đấu thầu | Khớp | E4 |
| 244 | Tra cứu phiếu nhập kho VTTB đấu thầu | Khớp | E4 |
| 245 | Phê duyệt phiếu nhập kho VTTB đấu thầu | Lệch | E4 |
| 246 | Tra cứu hàng VTTB đấu thầu | Khớp | Danh sách chứng từ động `document-list.component.html:267` (xuất DS) — chỉ mức mục, [Inference] chưa mở màn |
| 247 | Quản lý KH nhập VTTB hình thức khác | Khớp | như 211 (385) |
| 248 | Lập Lệnh nhập kho VTTB nhập khác | Lệch | E3 |
| 249 | Tra cứu Lệnh nhập kho VTTB nhập khác | Khớp | E1 |
| 250 | Phê duyệt Lệnh nhập kho VTTB nhập khác | Khớp | E1 |
| 251 | Lập Phiếu nhập kho VTTB nhập khác | Khớp | E4 |
| 252 | Tra cứu phiếu nhập kho VTTB nhập khác | Khớp | E4 |
| 253 | Phê duyệt phiếu nhập kho VTTB nhập khác | Lệch | E4 |
| 254 | Lập (cập nhật) thẻ nhập kho lương thực | Lệch | E5 (Số phiếu khoá), E6 (Diễn giải 10000 ≠ 500) |
| 255 | Tra cứu thẻ nhập kho lương thực | Khớp | `bin-card-list.component.html:38` (Xuất danh sách, Tổng hợp thẻ); cột Excel chưa so |
| 256 | Phê duyệt thẻ nhập kho lương thực | Khớp | E7 |
| 257 | Lập thẻ nhập kho muối | Lệch | E5, E6 |
| 258 | Tra cứu thẻ nhập kho muối | Khớp | như 255 |
| 259 | Phê duyệt thẻ nhập kho muối | Khớp | E7 |
| 260 | Lập thẻ nhập kho vật tư | Lệch | E5, E6 |
| 261 | Tra cứu thẻ nhập kho VTTB | Khớp | như 255 |
| 262 | Phê duyệt thẻ nhập kho VTTB | Khớp | E7 |
| 263 | "Lập thẻ kiểm kê lương thực" (nội dung thực: BBKK) | Lệch | Tên mục ≠ nội dung (dòng 15476, 15492); luật khớp E9 nhưng câu "Ngày kiểm kê (nhỏ hơn hoặc bằng ngày hiện tại)" khác `MSG_KEY=' '` |
| 264 | Tra cứu "thẻ kiểm kê" lương thực (BBKK) | Khớp | E9 (`DOC_GROUP=KK_BBKK`); tên mục lệch như 263 |
| 265 | Phê duyệt "thẻ kiểm kê" lương thực (BBKK) | Khớp | E9 (REQUIRE_APPROVAL=1); thẻ kiểm kê thật có luồng duyệt ở E7 |
| 266 | Lập "thẻ kiểm kê" muối (BBKK) | Lệch | như 263 |
| 267 | Tra cứu "thẻ kiểm kê" muối | Khớp | E9 |
| 268 | Phê duyệt "thẻ kiểm kê" muối | Khớp | E9 |
| 269 | Lập "thẻ kiểm kê" VTTB (BBKK) | Lệch | như 263 |
| 270 | Tra cứu "thẻ kiểm kê" VTTB | Khớp | E9 |
| 271 | Phê duyệt "thẻ kiểm kê" VTTB | Khớp | E9 |

Tổng: Khớp 42 · Lệch 19 · Lỗi 0 (61 mục) (đếm theo bảng).

## 4. Đề xuất (chưa làm, cần BA/SA/tester chốt)

- Sửa kịch bản hoặc câu báo: thống nhất "Vui lòng nhập: <nhãn>" (E3, E9) — nếu BA muốn chữ này thì đổi `MSG_KEY` của luật REQUIRED/COMPARE; nếu không thì sửa kịch bản.
- Chốt cấu hình `SIGN_SUBMIT_MODES` của PNK (EXTERNAL-only trên DEV) so với kịch bản "Trong hệ thống" (E4).
- Thẻ kho: Diễn giải 500 hay 10000/1000; Số phiếu khoá (E5, E6) — liên quan A72.
- Kịch bản 263–271 nên đổi tên thành BBKK hoặc bổ sung kịch bản thẻ kiểm kê thật; 239 đổi "Lập" thành "Tra cứu".
- Chưa kiểm: cột Excel 255.2, nội dung mẫu in 215.5/…, quy tắc "Có giá trị đến hết ngày = hôm nay + 30" (không có luật tự điền trong E2; chỉ ≥ Ngày lập/Ngày ký) — [Unverified] có mặc định ở FE hay không.

## 5. Bảng từng bước (x.n)

Cột Hành vi = dẫn chứng mục E1–E9 ở trên. Bước không nêu riêng thì kế thừa kết luận mục ở bảng 3 (chưa chạy từng bước trên giao diện; phần chỉ app không kiểm được). Mục A-x theo `tong-hop-3-phan.md` mục A/F.

| Mã KB | Bước | Mục A-x | Hành vi trên DEV / mã | Kết luận |
|---|---|---|---|---|
| 211.1 | Tìm kiếm kế hoạch nhập điều chuyển lương thực trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 211: Danh sách lấy từ QLVB, nhóm `DECISION` (385: DOC_GROUP=DECISION); E8: phần "không có nút Xuất | Khớp |
| 211.2 | Xuất danh sách kế hoạch nhập điều chuyển lương thực trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 211: Danh sách lấy từ QLVB, nhóm `DECISION` (385: DOC_GROUP=DECISION); E8: phần "không có nút Xuất | Khớp |
| 211.3 | Tải kế hoạch nhập điều chuyển lương thực trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 211: Danh sách lấy từ QLVB, nhóm `DECISION` (385: DOC_GROUP=DECISION); E8: phần "không có nút Xuất | Khớp |
| 211.4 | Xem chi tiết kế hoạch nhập điều chuyển lương thực trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 211: Danh sách lấy từ QLVB, nhóm `DECISION` (385: DOC_GROUP=DECISION); E8: phần "không có nút Xuất | Khớp |
| 211.5 | Xem danh sách kế hoạch nhập điều chuyển lương thực trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 211: Danh sách lấy từ QLVB, nhóm `DECISION` (385: DOC_GROUP=DECISION); E8: phần "không có nút Xuất | Khớp |
| 212.1 | Tìm kiếm kế hoạch nhập lương thực theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 212: như 211 (385, E8) | Khớp |
| 212.2 | Xuất danh sách kế hoạch nhập lương thực theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 212: như 211 (385, E8) | Khớp |
| 212.3 | Tải kế hoạch nhập lương thực theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 212: như 211 (385, E8) | Khớp |
| 212.4 | Xem chi tiết kế hoạch nhập lương thực theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 212: như 211 (385, E8) | Khớp |
| 212.5 | Xem danh sách kế hoạch nhập lương thực theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 212: như 211 (385, E8) | Khớp |
| 213.1 | Tìm kiếm kế hoạch nhập điều chuyển muối trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 213: như 211 | Khớp |
| 213.2 | Xuất danh sách kế hoạch nhập điều chuyển muối trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 213: như 211 | Khớp |
| 213.3 | Tải kế hoạch nhập điều chuyển muối trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 213: như 211 | Khớp |
| 213.4 | Xem chi tiết kế hoạch nhập điều chuyển muối trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 213: như 211 | Khớp |
| 213.5 | Xem danh sách kế hoạch nhập điều chuyển muối trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 213: như 211 | Khớp |
| 214.1 | Tìm kiếm kế hoạch nhập muối theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 214: như 211 | Khớp |
| 214.2 | Xuất danh sách kế hoạch nhập muối theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 214: như 211 | Khớp |
| 214.3 | Tải kế hoạch nhập muối theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 214: như 211 | Khớp |
| 214.4 | Xem chi tiết kế hoạch nhập muối theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 214: như 211 | Khớp |
| 214.5 | Xem danh sách kế hoạch nhập muối theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 214: như 211 | Khớp |
| 215.1 | Tạo mới Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | E3 (Căn cứ/câu báo) | Lệch |
| 215.2 | Cập nhật Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | E3 (câu so sánh ngày) | Lệch |
| 215.3 | Xóa Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 215: Luật khớp (E2, mẫu số E1) nhưng câu báo "Vui lòng nhập: Căn cứ" / "Ngày ký… ≥ Ngày lập" không | Khớp |
| 215.4 | Đính kèm tài liệu liên quan đến Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 215: Luật khớp (E2, mẫu số E1) nhưng câu báo "Vui lòng nhập: Căn cứ" / "Ngày ký… ≥ Ngày lập" không | Khớp |
| 215.5 | Xem trước Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 215: Luật khớp (E2, mẫu số E1) nhưng câu báo "Vui lòng nhập: Căn cứ" / "Ngày ký… ≥ Ngày lập" không | Khớp |
| 216.1 | Tìm kiếm Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 216: E1 (DOC_GROUP=ORDER), E8 (Xuất danh sách ở web) | Khớp |
| 216.2 | Xuất danh sách Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 216: E1 (DOC_GROUP=ORDER), E8 (Xuất danh sách ở web) | Khớp |
| 216.3 | Xem chi tiết Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 216: E1 (DOC_GROUP=ORDER), E8 (Xuất danh sách ở web) | Khớp |
| 216.4 | Xem danh sách Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 216: E1 (DOC_GROUP=ORDER), E8 (Xuất danh sách ở web) | Khớp |
| 216.5 | Tải Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 216: E1 (DOC_GROUP=ORDER), E8 (Xuất danh sách ở web) | Khớp |
| 217.1 | Gửi duyệt/Ký Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 217: E1 (REQUIRE_APPROVAL=1, INTERNAL,EXTERNAL) | Khớp |
| 217.2 | Duyệt/Ký Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 217: E1 (REQUIRE_APPROVAL=1, INTERNAL,EXTERNAL) | Khớp |
| 217.3 | Từ chối Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 217: E1 (REQUIRE_APPROVAL=1, INTERNAL,EXTERNAL) | Khớp |
| 217.4 | Hủy Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 217: E1 (REQUIRE_APPROVAL=1, INTERNAL,EXTERNAL) | Khớp |
| 217.5 | Xem bản duyệt/ ký Lệnh nhập kho lương thực theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 217: E1 (REQUIRE_APPROVAL=1, INTERNAL,EXTERNAL) | Khớp |
| 218.1 | Tạo mới Lệnh nhập kho nhập điều chuyển lương thực trên app | A12/A13; A67 (ĐCNB) | E3 (Căn cứ/câu báo) | Lệch |
| 218.2 | Cập nhật Lệnh nhập kho nhập điều chuyển lương thực trên app | A12/A13; A67 (ĐCNB) | E3 (câu so sánh ngày) | Lệch |
| 218.3 | Xóa Lệnh nhập kho nhập điều chuyển lương thực trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 218: E3 như 215; thêm luật `UNIT_PRICE` bắt buộc khi `METHOD IN ('NHAP_DCNB','NHAP_DCGCC')` ("Chọn | Khớp |
| 218.4 | Đính kèm thông tin liên quan đến Lệnh nhập kho nhập điều chuyển lương thực trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 218: E3 như 215; thêm luật `UNIT_PRICE` bắt buộc khi `METHOD IN ('NHAP_DCNB','NHAP_DCGCC')` ("Chọn | Khớp |
| 218.5 | Xem trước Lệnh nhập kho nhập điều chuyển lương thực trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 218: E3 như 215; thêm luật `UNIT_PRICE` bắt buộc khi `METHOD IN ('NHAP_DCNB','NHAP_DCGCC')` ("Chọn | Khớp |
| 219.1 | Tìm kiếm Lệnh nhập kho nhập điều chuyển lương thực trên app | A67 (ĐCNB), A12 | Kế thừa mục 219: E1 | Khớp |
| 219.2 | Xuất danh sách Lệnh nhập kho nhập điều chuyển lương thực trên app | A67 (ĐCNB), A12 | Kế thừa mục 219: E1 | Khớp |
| 219.3 | Xem chi tiết Lệnh nhập kho nhập điều chuyển lương thực trên app | A67 (ĐCNB), A12 | Kế thừa mục 219: E1 | Khớp |
| 219.4 | Xem danh sách Lệnh nhập kho nhập điều chuyển lương thực trên app | A67 (ĐCNB), A12 | Kế thừa mục 219: E1 | Khớp |
| 219.5 | Tải Lệnh nhập kho nhập điều chuyển lương thực trên app | A67 (ĐCNB), A12 | Kế thừa mục 219: E1 | Khớp |
| 220.1 | Gửi duyệt/Ký Lệnh nhập kho nhập điều chuyển lương thực trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 220: E1 | Khớp |
| 220.2 | Duyệt/Ký Lệnh nhập kho nhập điều chuyển lương thực trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 220: E1 | Khớp |
| 220.3 | Từ chối Lệnh nhập kho nhập điều chuyển lương thực trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 220: E1 | Khớp |
| 220.4 | Hủy Lệnh nhập kho nhập điều chuyển lương thực trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 220: E1 | Khớp |
| 220.5 | Xem bản duyệt/ ký Lệnh nhập kho nhập điều chuyển lương thực trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 220: E1 | Khớp |
| 221.1 | Tạo mới Lệnh nhập kho muối theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | E3 (Căn cứ/câu báo) | Lệch |
| 221.2 | Cập nhật Lệnh nhập kho muối theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | E3 (câu so sánh ngày) | Lệch |
| 221.3 | Xóa Lệnh nhập kho muối theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 221: E3 | Khớp |
| 221.4 | Đính kèm (file, ảnh) Lệnh nhập kho muối theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 221: E3 | Khớp |
| 221.5 | Xem trước Lệnh nhập kho muối theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 221: E3 | Khớp |
| 222.1 | Tìm kiếm Lệnh nhập kho muối theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 222: E1 | Khớp |
| 222.2 | Xuất danh sách Lệnh nhập kho muối theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 222: E1 | Khớp |
| 222.3 | Xem chi tiết Lệnh nhập kho muối theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 222: E1 | Khớp |
| 222.4 | Xem danh sách Lệnh nhập kho muối theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 222: E1 | Khớp |
| 222.5 | Tải Lệnh nhập kho muối theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 222: E1 | Khớp |
| 223.1 | Gửi duyệt/Ký Lệnh nhập kho muối theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 223: E1 | Khớp |
| 223.2 | Duyệt/Ký Lệnh nhập kho muối theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 223: E1 | Khớp |
| 223.3 | Từ chối Lệnh nhập kho muối theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 223: E1 | Khớp |
| 223.4 | Hủy Lệnh nhập kho muối theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 223: E1 | Khớp |
| 223.5 | Xem bản duyệt/ ký Lệnh nhập kho muối theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 223: E1 | Khớp |
| 224.1 | Tạo mới Lệnh nhập kho nhập điều chuyển muối trên app | A12/A13; A67 (ĐCNB) | E3 (Căn cứ/câu báo) | Lệch |
| 224.2 | Cập nhật Lệnh nhập kho nhập điều chuyển muối trên app | A12/A13; A67 (ĐCNB) | E3 (câu so sánh ngày) | Lệch |
| 224.3 | Xóa Lệnh nhập kho nhập điều chuyển muối trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 224: E3 + luật `UNIT_PRICE` như 218 | Khớp |
| 224.4 | Đính kèm (file, ảnh) Lệnh nhập kho nhập điều chuyển muối trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 224: E3 + luật `UNIT_PRICE` như 218 | Khớp |
| 224.5 | Xem trước Lệnh nhập kho nhập điều chuyển muối trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 224: E3 + luật `UNIT_PRICE` như 218 | Khớp |
| 225.1 | Tìm kiếm Lệnh nhập kho nhập điều chuyển muối trên app | A67 (ĐCNB), A12 | Kế thừa mục 225: E1 | Khớp |
| 225.2 | Xuất danh sách Lệnh nhập kho nhập điều chuyển muối trên app | A67 (ĐCNB), A12 | Kế thừa mục 225: E1 | Khớp |
| 225.3 | Xem chi tiết Lệnh nhập kho nhập điều chuyển muối trên app | A67 (ĐCNB), A12 | Kế thừa mục 225: E1 | Khớp |
| 225.4 | Xem danh sách Lệnh nhập kho nhập điều chuyển muối trên app | A67 (ĐCNB), A12 | Kế thừa mục 225: E1 | Khớp |
| 225.5 | Tải Lệnh nhập kho nhập điều chuyển muối trên app | A67 (ĐCNB), A12 | Kế thừa mục 225: E1 | Khớp |
| 226.1 | Gửi duyệt/Ký Lệnh nhập kho nhập điều chuyển muối trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 226: E1 | Khớp |
| 226.2 | Duyệt/Ký Lệnh nhập kho nhập điều chuyển muối trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 226: E1 | Khớp |
| 226.3 | Từ chối Lệnh nhập kho nhập điều chuyển muối trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 226: E1 | Khớp |
| 226.4 | Hủy Lệnh nhập kho nhập điều chuyển muối trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 226: E1 | Khớp |
| 226.5 | Xem bản duyệt/ ký Lệnh nhập kho nhập điều chuyển muối trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 226: E1 | Khớp |
| 227.1 | Tạo mới phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 227: E4 (PNK `STOCK_EFFECT=IN`); chi tiết từng bước chưa chạy | Khớp |
| 227.2 | Cập nhật phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 227: E4 (PNK `STOCK_EFFECT=IN`); chi tiết từng bước chưa chạy | Khớp |
| 227.3 | Xóa phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 227: E4 (PNK `STOCK_EFFECT=IN`); chi tiết từng bước chưa chạy | Khớp |
| 227.4 | Đính kèm thông tin liên quan đến phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 227: E4 (PNK `STOCK_EFFECT=IN`); chi tiết từng bước chưa chạy | Khớp |
| 227.5 | Xem trước phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 227: E4 (PNK `STOCK_EFFECT=IN`); chi tiết từng bước chưa chạy | Khớp |
| 228.1 | Tìm kiếm phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 228: E4 (`DOC_GROUP=STOCK_IO`), E8 | Khớp |
| 228.2 | Xuất danh sách phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 228: E4 (`DOC_GROUP=STOCK_IO`), E8 | Khớp |
| 228.3 | Xem chi tiết phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 228: E4 (`DOC_GROUP=STOCK_IO`), E8 | Khớp |
| 228.4 | Xem danh sách phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 228: E4 (`DOC_GROUP=STOCK_IO`), E8 | Khớp |
| 228.5 | Tải phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 228: E4 (`DOC_GROUP=STOCK_IO`), E8 | Khớp |
| 229.1 | Gửi duyệt/Ký phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | E4 (PNK chỉ EXTERNAL, kịch bản "Trong hệ thống") | Lệch |
| 229.2 | Duyệt/Ký phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 229: E4: PNK chỉ `EXTERNAL`, kịch bản 229.1 dùng "Trong hệ thống" | Khớp |
| 229.3 | Từ chối phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 229: E4: PNK chỉ `EXTERNAL`, kịch bản 229.1 dùng "Trong hệ thống" | Khớp |
| 229.4 | Hủy phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 229: E4: PNK chỉ `EXTERNAL`, kịch bản 229.1 dùng "Trong hệ thống" | Khớp |
| 229.5 | Xem bản duyệt/ ký phiếu nhập kho lương thực theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 229: E4: PNK chỉ `EXTERNAL`, kịch bản 229.1 dùng "Trong hệ thống" | Khớp |
| 230.1 | Tạo mới Phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 230: E4 | Khớp |
| 230.2 | Cập nhật phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 230: E4 | Khớp |
| 230.3 | Xóa phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 230: E4 | Khớp |
| 230.4 | Đính kèm thông tin liên quan đến phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 230: E4 | Khớp |
| 230.5 | Xem trước phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 230: E4 | Khớp |
| 231.1 | Tìm kiếm phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 231: E4 | Khớp |
| 231.2 | Xuất danh sách phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 231: E4 | Khớp |
| 231.3 | Xem chi tiết phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 231: E4 | Khớp |
| 231.4 | Xem danh sách phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 231: E4 | Khớp |
| 231.5 | Tải phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 231: E4 | Khớp |
| 232.1 | Gửi duyệt/Ký phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | E4 (PNK chỉ EXTERNAL, kịch bản "Trong hệ thống") | Lệch |
| 232.2 | Duyệt/Ký phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 232: E4 | Khớp |
| 232.3 | Từ chối phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 232: E4 | Khớp |
| 232.4 | Hủy phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 232: E4 | Khớp |
| 232.5 | Xem bản duyệt/ ký phiếu nhập kho nhập điều chuyển lương thực trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 232: E4 | Khớp |
| 233.1 | Tạo mới phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 233: E4 | Khớp |
| 233.2 | Cập nhật phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 233: E4 | Khớp |
| 233.3 | Xóa phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 233: E4 | Khớp |
| 233.4 | Đính kèm thông tin liên quan đến phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 233: E4 | Khớp |
| 233.5 | Xem trước phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 233: E4 | Khớp |
| 234.1 | Tìm kiếm phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 234: E4 | Khớp |
| 234.2 | Xuất danh sách phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 234: E4 | Khớp |
| 234.3 | Xem chi tiết phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 234: E4 | Khớp |
| 234.4 | Xem danh sách phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 234: E4 | Khớp |
| 234.5 | Tải phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 234: E4 | Khớp |
| 235.1 | Gửi duyệt/Ký phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | E4 (PNK chỉ EXTERNAL, kịch bản "Trong hệ thống") | Lệch |
| 235.2 | Duyệt/Ký phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 235: E4 | Khớp |
| 235.3 | Từ chối phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 235: E4 | Khớp |
| 235.4 | Hủy phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 235: E4 | Khớp |
| 235.5 | Xem bản duyệt/ ký phiếu nhập kho muối theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 235: E4 | Khớp |
| 236.1 | Tạo mới Phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 236: E4 | Khớp |
| 236.2 | Cập nhật phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 236: E4 | Khớp |
| 236.3 | Xóa phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 236: E4 | Khớp |
| 236.4 | Đính kèm thông tin liên quan đến phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 236: E4 | Khớp |
| 236.5 | Xem trước phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 236: E4 | Khớp |
| 237.1 | Tìm kiếm phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 237: E4 | Khớp |
| 237.2 | Xuất danh sách phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 237: E4 | Khớp |
| 237.3 | Xem chi tiết phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 237: E4 | Khớp |
| 237.4 | Xem danh sách phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 237: E4 | Khớp |
| 237.5 | Tải phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 237: E4 | Khớp |
| 238.1 | Gửi duyệt/Ký phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | E4 (PNK chỉ EXTERNAL, kịch bản "Trong hệ thống") | Lệch |
| 238.2 | Duyệt/Ký phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 238: E4 | Khớp |
| 238.3 | Từ chối phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 238: E4 | Khớp |
| 238.4 | Hủy phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 238: E4 | Khớp |
| 238.5 | Xem bản duyệt/ ký phiếu nhập kho nhập điều chuyển muối trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 238: E4 | Khớp |
| 239.1 | Tìm kiếm kế hoạch nhập hàng vật tư thiết bị theo hình thức đấu thầu trên app | A27, PM-2548 (QĐ/QLVB) | Tra cứu QĐ từ QLVB (385, DOC_GROUP=DECISION) | Khớp |
| 239.2 | Tải kế hoạch nhập hàng vật tư thiết bị theo hình thức đấu thầu trên app | A27, PM-2548 (QĐ/QLVB) | Tra cứu QĐ từ QLVB (385, DOC_GROUP=DECISION) | Khớp |
| 239.3 | Xem chi tiết kế hoạch nhập hàng vật tư thiết bị theo hình thức đấu thầu trên app | A27, PM-2548 (QĐ/QLVB) | Tra cứu QĐ từ QLVB (385, DOC_GROUP=DECISION) | Khớp |
| 239.4 | Xem danh sách kế hoạch nhập hàng vật tư thiết bị theo hình thức đấu thầu trên app | A27, PM-2548 (QĐ/QLVB) | Tra cứu QĐ từ QLVB (385, DOC_GROUP=DECISION) | Khớp |
| 240.1 | Tạo mới Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A67 (ĐCNB), A12 | E3 (Căn cứ/câu báo) | Lệch |
| 240.2 | Cập nhật Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A67 (ĐCNB), A12 | E3 (câu so sánh ngày) | Lệch |
| 240.3 | Xóa Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A67 (ĐCNB), A12 | Kế thừa mục 240: E3 | Khớp |
| 240.4 | Đính kèm (file, ảnh) Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A67 (ĐCNB), A12 | Kế thừa mục 240: E3 | Khớp |
| 240.5 | Xem trước Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A67 (ĐCNB), A12 | Kế thừa mục 240: E3 | Khớp |
| 241.1 | Tìm kiếm Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A67 (ĐCNB), A12 | Kế thừa mục 241: E1 | Khớp |
| 241.2 | Xuất danh sách Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A67 (ĐCNB), A12 | Kế thừa mục 241: E1 | Khớp |
| 241.3 | Tải Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A67 (ĐCNB), A12 | Kế thừa mục 241: E1 | Khớp |
| 241.4 | Xem chi tiết Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A67 (ĐCNB), A12 | Kế thừa mục 241: E1 | Khớp |
| 241.5 | Xem danh sách Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A67 (ĐCNB), A12 | Kế thừa mục 241: E1 | Khớp |
| 242.1 | Gửi duyệt/Ký Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 242: E1 | Khớp |
| 242.2 | Duyệt/Ký Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 242: E1 | Khớp |
| 242.3 | Từ chối Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 242: E1 | Khớp |
| 242.4 | Hủy Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 242: E1 | Khớp |
| 242.5 | Xem bản duyệt/ ký Lệnh nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 242: E1 | Khớp |
| 243.1 | Tạo mới phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 243: E4 | Khớp |
| 243.2 | Cập nhật phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 243: E4 | Khớp |
| 243.3 | Xóa phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 243: E4 | Khớp |
| 243.4 | Đính kèm (file, ảnh) phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 243: E4 | Khớp |
| 243.5 | Xem trước phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 243: E4 | Khớp |
| 244.1 | Tìm kiếm phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 244: E4 | Khớp |
| 244.2 | Xuất danh sách phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 244: E4 | Khớp |
| 244.3 | Xem chi tiết phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 244: E4 | Khớp |
| 244.4 | Xem danh sách phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 244: E4 | Khớp |
| 244.5 | Tải phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 244: E4 | Khớp |
| 245.1 | Gửi duyệt/Ký phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | E4 (PNK chỉ EXTERNAL, kịch bản "Trong hệ thống") | Lệch |
| 245.2 | Duyệt/Ký phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 245: E4 | Khớp |
| 245.3 | Từ chối phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 245: E4 | Khớp |
| 245.4 | Hủy phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 245: E4 | Khớp |
| 245.5 | Xem bản duyệt/ ký phiếu nhập kho vật tư thiết bị theo hình thức đấu thầu trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 245: E4 | Khớp |
| 246.1 | Tìm kiếm vật tư thiết bị theo hình thức đấu thầu trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 246: Danh sách chứng từ động `document-list.component.html:267` (xuất DS) — chỉ mức mục, [Inferenc | Khớp |
| 246.2 | Xem chi tiết thông tin vật tư thiết bị theo hình thức đấu thầu trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 246: Danh sách chứng từ động `document-list.component.html:267` (xuất DS) — chỉ mức mục, [Inferenc | Khớp |
| 246.3 | Xem danh sách vật tư thiết bị theo hình thức đấu thầu trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 246: Danh sách chứng từ động `document-list.component.html:267` (xuất DS) — chỉ mức mục, [Inferenc | Khớp |
| 246.4 | Xuất danh sách vật tư thiết bị theo hình thức đấu thầu trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 246: Danh sách chứng từ động `document-list.component.html:267` (xuất DS) — chỉ mức mục, [Inferenc | Khớp |
| 247.1 | Tìm kiếm kế hoạch nhập hàng vật tư thiết bị theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 247: như 211 (385) | Khớp |
| 247.2 | Tải kế hoạch nhập hàng vật tư thiết bị theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 247: như 211 (385) | Khớp |
| 247.3 | Xem chi tiết kế hoạch nhập hàng vật tư thiết bị theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 247: như 211 (385) | Khớp |
| 247.4 | Xem danh sách kế hoạch nhập hàng vật tư thiết bị theo hình thức khác trên app | A27, PM-2548 (QĐ/QLVB) | Kế thừa mục 247: như 211 (385) | Khớp |
| 248.1 | Tạo mới Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | E3 (Căn cứ/câu báo) | Lệch |
| 248.2 | Cập nhật Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | E3 (câu so sánh ngày) | Lệch |
| 248.3 | Xóa Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 248: E3 | Khớp |
| 248.4 | Đính kèm (file, ảnh) Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 248: E3 | Khớp |
| 248.5 | Xem trước Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 248: E3 | Khớp |
| 249.1 | Tìm kiếm Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 249: E1 | Khớp |
| 249.2 | Xuất danh sách Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 249: E1 | Khớp |
| 249.3 | Xem chi tiết Lệnh nhập kho vật tư thiết bị theo hình thức trên app | A67 (ĐCNB), A12 | Kế thừa mục 249: E1 | Khớp |
| 249.4 | Xem danh sách Lệnh nhập kho vật tư thiết bị theo hình thức trên app | A67 (ĐCNB), A12 | Kế thừa mục 249: E1 | Khớp |
| 249.5 | Tải Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A67 (ĐCNB), A12 | Kế thừa mục 249: E1 | Khớp |
| 250.1 | Gửi duyệt/Ký Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 250: E1 | Khớp |
| 250.2 | Duyệt/Ký Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 250: E1 | Khớp |
| 250.3 | Từ chối Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 250: E1 | Khớp |
| 250.4 | Hủy Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 250: E1 | Khớp |
| 250.5 | Xem bản duyệt/ ký Lệnh nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13; A67 (ĐCNB) | Kế thừa mục 250: E1 | Khớp |
| 251.1 | Tạo mới phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 251: E4 | Khớp |
| 251.2 | Cập nhật phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 251: E4 | Khớp |
| 251.3 | Xóa phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 251: E4 | Khớp |
| 251.4 | Đính kèm (file, ảnh) phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 251: E4 | Khớp |
| 251.5 | Xem trước phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 251: E4 | Khớp |
| 252.1 | Tìm kiếm phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 252: E4 | Khớp |
| 252.2 | Xuất danh sách phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 252: E4 | Khớp |
| 252.3 | Xem chi tiết phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 252: E4 | Khớp |
| 252.4 | Xem danh sách phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 252: E4 | Khớp |
| 252.5 | Tải phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 252: E4 | Khớp |
| 253.1 | Gửi duyệt/Ký phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | E4 (PNK chỉ EXTERNAL, kịch bản "Trong hệ thống") | Lệch |
| 253.2 | Duyệt/Ký phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 253: E4 | Khớp |
| 253.3 | Từ chối phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 253: E4 | Khớp |
| 253.4 | Hủy phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 253: E4 | Khớp |
| 253.5 | Xem bản duyệt/ ký phiếu nhập kho vật tư thiết bị theo hình thức nhập khác trên app | A12/A13, A68 (NHVK), A69 | Kế thừa mục 253: E4 | Khớp |
| 254.1 | Cập nhật thẻ nhập kho lương thực trên app | A72, D26 | E5 (Số phiếu khoá), E6 (Diễn giải 500) | Lệch |
| 254.2 | Xem trước thẻ nhập kho lương thực trên app | A72, D26 | Kế thừa mục 254: E5 (Số phiếu khoá), E6 (Diễn giải 10000 ≠ 500) | Khớp |
| 255.1 | Tìm kiếm thẻ nhập kho lương thực trên app | A72, D26 | Kế thừa mục 255: `bin-card-list.component.html:38` (Xuất danh sách, Tổng hợp thẻ); cột Excel chưa so | Khớp |
| 255.2 | Xuất danh sách thẻ nhập kho lương thực trên app | A72, D26 | Kế thừa mục 255: `bin-card-list.component.html:38` (Xuất danh sách, Tổng hợp thẻ); cột Excel chưa so | Khớp |
| 255.3 | Xem chi tiết thẻ nhập kho lương thực trên app | A72, D26 | Kế thừa mục 255: `bin-card-list.component.html:38` (Xuất danh sách, Tổng hợp thẻ); cột Excel chưa so | Khớp |
| 255.4 | Xem danh sách thẻ nhập kho lương thực trên app | A72, D26 | Kế thừa mục 255: `bin-card-list.component.html:38` (Xuất danh sách, Tổng hợp thẻ); cột Excel chưa so | Khớp |
| 255.5 | Tải thẻ nhập kho lương thực trên app | A72, D26 | Kế thừa mục 255: `bin-card-list.component.html:38` (Xuất danh sách, Tổng hợp thẻ); cột Excel chưa so | Khớp |
| 256.1 | Gửi duyệt/Ký thẻ nhập kho lương thực trên app | A72, D26 | Kế thừa mục 256: E7 | Khớp |
| 256.2 | Duyệt/Ký thẻ nhập kho lương thực trên app | A72, D26 | Kế thừa mục 256: E7 | Khớp |
| 256.3 | Từ chối thẻ nhập kho lương thực trên app | A72, D26 | Kế thừa mục 256: E7 | Khớp |
| 256.4 | Hủy thẻ nhập kho lương thực trên app | A72, D26 | Kế thừa mục 256: E7 | Khớp |
| 256.5 | Xem bản duyệt/ ký thẻ nhập kho lương thực trên app | A72, D26 | Kế thừa mục 256: E7 | Khớp |
| 257.1 | Cập nhật thẻ nhập kho muối trên app | A72, D26 | E5 (Số phiếu khoá), E6 (Diễn giải 500) | Lệch |
| 257.2 | Xem trước thẻ nhập kho muối trên app | A72, D26 | Kế thừa mục 257: E5, E6 | Khớp |
| 258.1 | Tìm kiếm thẻ nhập kho muối trên app | A72, D26 | Kế thừa mục 258: như 255 | Khớp |
| 258.2 | Xuất danh sách thẻ nhập kho muối trên app | A72, D26 | Kế thừa mục 258: như 255 | Khớp |
| 258.3 | Xem chi tiết thẻ nhập kho muối trên app | A72, D26 | Kế thừa mục 258: như 255 | Khớp |
| 258.4 | Xem danh sách thẻ nhập kho muối trên app | A72, D26 | Kế thừa mục 258: như 255 | Khớp |
| 258.5 | Tải thẻ nhập kho muối trên app | A72, D26 | Kế thừa mục 258: như 255 | Khớp |
| 259.1 | Gửi duyệt/Ký thẻ nhập kho muối trên app | A72, D26 | Kế thừa mục 259: E7 | Khớp |
| 259.2 | Duyệt/Ký thẻ nhập kho muối trên app | A72, D26 | Kế thừa mục 259: E7 | Khớp |
| 259.3 | Từ chối thẻ nhập kho muối trên app | A72, D26 | Kế thừa mục 259: E7 | Khớp |
| 259.4 | Hủy thẻ nhập kho muối trên app | A72, D26 | Kế thừa mục 259: E7 | Khớp |
| 259.5 | Xem bản duyệt/ ký thẻ nhập kho muối trên app | A72, D26 | Kế thừa mục 259: E7 | Khớp |
| 260.1 | Cập nhật thẻ nhập kho vật tư thiết bị trên app | A72, D26 | E5 (Số phiếu khoá), E6 (Diễn giải 500) | Lệch |
| 260.2 | Xem trước thẻ nhập kho vật tư thiết bị trên app | A72, D26 | Kế thừa mục 260: E5, E6 | Khớp |
| 261.1 | Tìm kiếm thẻ nhập kho vật tư thiết bị trên app | A72, D26 | Kế thừa mục 261: như 255 | Khớp |
| 261.2 | Xuất danh sách thẻ nhập kho vật tư thiết bị trên app | A72, D26 | Kế thừa mục 261: như 255 | Khớp |
| 261.3 | Xem chi tiết thẻ nhập kho vật tư thiết bị trên app | A72, D26 | Kế thừa mục 261: như 255 | Khớp |
| 261.4 | Xem danh sách thẻ nhập kho vật tư thiết bị trên app | A72, D26 | Kế thừa mục 261: như 255 | Khớp |
| 261.5 | Tải thẻ nhập kho vật tư thiết bị trên app | A72, D26 | Kế thừa mục 261: như 255 | Khớp |
| 262.1 | Gửi duyệt/Ký thẻ nhập kho vật tư thiết bị trên app | A72, D26 | Kế thừa mục 262: E7 | Khớp |
| 262.2 | Duyệt/Ký thẻ nhập kho vật tư thiết bị trên app | A72, D26 | Kế thừa mục 262: E7 | Khớp |
| 262.3 | Từ chối thẻ nhập kho vật tư thiết bị trên app | A72, D26 | Kế thừa mục 262: E7 | Khớp |
| 262.4 | Hủy thẻ nhập kho vật tư thiết bị trên app | A72, D26 | Kế thừa mục 262: E7 | Khớp |
| 262.5 | Xem bản duyệt/ ký thẻ nhập kho vật tư thiết bị trên app | A72, D26 | Kế thừa mục 262: E7 | Khớp |
| 263.1 | Tạo mới thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 263: Tên mục ≠ nội dung (dòng 15476, 15492); luật khớp E9 nhưng câu "Ngày kiểm kê (nhỏ hơn hoặc bằ | Khớp |
| 263.2 | Cập nhật thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | E9 (MAX NOW câu mặc định) | Lệch |
| 263.3 | Xóa thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 263: Tên mục ≠ nội dung (dòng 15476, 15492); luật khớp E9 nhưng câu "Ngày kiểm kê (nhỏ hơn hoặc bằ | Khớp |
| 263.4 | Đính kèm (file, ảnh) thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 263: Tên mục ≠ nội dung (dòng 15476, 15492); luật khớp E9 nhưng câu "Ngày kiểm kê (nhỏ hơn hoặc bằ | Khớp |
| 263.5 | Xem trước (file, ảnh) thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 263: Tên mục ≠ nội dung (dòng 15476, 15492); luật khớp E9 nhưng câu "Ngày kiểm kê (nhỏ hơn hoặc bằ | Khớp |
| 264.1 | Tìm kiếm thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 264: E9 (`DOC_GROUP=KK_BBKK`); tên mục lệch như 263 | Khớp |
| 264.2 | Xuất danh sách thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 264: E9 (`DOC_GROUP=KK_BBKK`); tên mục lệch như 263 | Khớp |
| 264.3 | Xem chi tiết thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 264: E9 (`DOC_GROUP=KK_BBKK`); tên mục lệch như 263 | Khớp |
| 264.4 | Xem danh sách các thẻ trong thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 264: E9 (`DOC_GROUP=KK_BBKK`); tên mục lệch như 263 | Khớp |
| 265.1 | Gửi duyệt/Ký thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 265: E9 (REQUIRE_APPROVAL=1); thẻ kiểm kê thật có luồng duyệt ở E7 | Khớp |
| 265.2 | Duyệt/Ký thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 265: E9 (REQUIRE_APPROVAL=1); thẻ kiểm kê thật có luồng duyệt ở E7 | Khớp |
| 265.3 | Từ chối thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 265: E9 (REQUIRE_APPROVAL=1); thẻ kiểm kê thật có luồng duyệt ở E7 | Khớp |
| 265.4 | Hủy thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 265: E9 (REQUIRE_APPROVAL=1); thẻ kiểm kê thật có luồng duyệt ở E7 | Khớp |
| 265.5 | Xem bản duyệt/ ký thẻ kiểm kê lương thực trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 265: E9 (REQUIRE_APPROVAL=1); thẻ kiểm kê thật có luồng duyệt ở E7 | Khớp |
| 266.1 | Tạo mới thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 266: như 263 | Khớp |
| 266.2 | Cập nhật thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | E9 (MAX NOW câu mặc định) | Lệch |
| 266.3 | Xóa thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 266: như 263 | Khớp |
| 266.4 | Đính kèm (file, ảnh) thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 266: như 263 | Khớp |
| 266.5 | Xem trước (file, ảnh) thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 266: như 263 | Khớp |
| 267.1 | Tìm kiếm thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 267: E9 | Khớp |
| 267.2 | Tải thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 267: E9 | Khớp |
| 267.3 | Xem chi tiết thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 267: E9 | Khớp |
| 267.4 | Xem danh sách các thẻ trong thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 267: E9 | Khớp |
| 268.1 | Gửi duyệt/Ký thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 268: E9 | Khớp |
| 268.2 | Duyệt/Ký thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 268: E9 | Khớp |
| 268.3 | Từ chối thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 268: E9 | Khớp |
| 268.4 | Hủy thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 268: E9 | Khớp |
| 268.5 | Xem bản duyệt/ ký thẻ kiểm kê muối trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 268: E9 | Khớp |
| 269.1 | Tạo mới thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 269: như 263 | Khớp |
| 269.2 | Cập nhật thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | E9 (MAX NOW câu mặc định) | Lệch |
| 269.3 | Xóa thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 269: như 263 | Khớp |
| 269.4 | Đính kèm (file, ảnh) thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 269: như 263 | Khớp |
| 269.5 | Xem trước thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 269: như 263 | Khớp |
| 270.1 | Tìm kiếm thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 270: E9 | Khớp |
| 270.2 | Xuất danh sách thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 270: E9 | Khớp |
| 270.3 | Xem chi tiết thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 270: E9 | Khớp |
| 270.4 | Xem danh sách các thẻ trong thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 270: E9 | Khớp |
| 270.5 | Tải thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 270: E9 | Khớp |
| 271.1 | Gửi duyệt/Ký thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 271: E9 | Khớp |
| 271.2 | Duyệt/Ký thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 271: E9 | Khớp |
| 271.3 | Từ chối thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 271: E9 | Khớp |
| 271.4 | Hủy thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 271: E9 | Khớp |
| 271.5 | Xem bản duyệt/ ký thẻ kiểm kê vật tư thiết bị trên app | A21/D22, V83-R03 (BBKK) | Kế thừa mục 271: E9 | Khớp |

Tổng theo bước: Khớp 267 · Lệch 24 · Lỗi 0 (291 bước).

**Kết luận chung:** web khớp luật nghiệp vụ của kịch bản 211–271 ở mức mục (42/61 Khớp); 19 mục Lệch do câu báo lỗi, cấu hình gửi duyệt PNK, Thẻ kho, và tên/nội dung kịch bản — không có lỗi hỏng thật.
