# Câu hỏi BA nhập hàng vòng 76–78 (11/12/2026)

- **Người soạn:** SaCTM (commit docs `ab1a7571a`, 10/12 14:47; gộp vào main 11/12 01:21).
- **Người trả lời:** BA nhập hàng.
- **Bản gốc:** `docs/business/docs/nhap-hang/Q&A/` gồm `ba-review-261210-1500-…vong-76…`, `-1501-…vong-77…`, `-1502-…vong-78…`. Câu hỏi nằm ở Mục 1. BA ghi trả lời vào **Mục 5** của từng tệp; tính đến 11/12 cả 3 tệp còn trống.
- **Cách đọc:** đường dẫn md tính từ `docs/business/docs/nhap-hang/`; TQ = `0-thiet-ke-tong-quan.md`. Mỗi câu ghi đề xuất của SaCTM. Cột "Liên quan code" do dev ghi; "—" là chưa đối chiếu.
- **Theo dõi:** khi BA trả lời, ghi vào dòng Trả lời rồi rà lại code.

## Vòng 76 — Nhánh kiểm kê và văn bản (12 câu)

| # | Câu hỏi | Đề xuất (SaCTM) | Liên quan code | Trả lời |
|---|---|---|---|---|
| R01 | Nhánh kiểm kê chỉ hàng thừa có Báo cáo kết quả không; Số QĐ lấy văn bản nào? (TQ:223, 404, 484; `bao-cao-ket-qua.md:24, 97`) | Có BCKQ; Số QĐ và Năm KH theo QĐ kiểm kê khi không có QĐ xử lý | Code đang làm đúng như đề xuất: BCKQ DECISION_NO là ô bắt buộc và tự điền. | |
| R02 | LT·Muối ĐCNB trong 1 Chi cục: cây dựng 1 node hay 2 node? (TQ:324–325, 431, 458) | 1 node: node Chi cục là gốc, mang số QĐ ĐCNB Chi cục, có ⊕ | — | |
| R03 | Nhánh kiểm kê: cột *Lý do* và các ô theo "văn bản mở nhánh" gắn với QĐ kiểm kê hay QĐ xử lý? (TQ:557, 559; `qd-nhap-hang.md:22, 201, 215`) | Gắn QĐ xử lý; tách 2 thuật ngữ "văn bản mở nhánh" / "văn bản mở phần nhập hàng" | — | |
| R04 | Badge Trạng thái thực hiện của QĐ xử lý chênh lệch chuyển Đang thực hiện khi nào? (TQ:399–401) | Khi bấm ⊕ ở chính node QĐ xử lý; Hoàn thành khi Kết thúc | Cần đối chiếu T-151: T-151 đổi badge QĐ kiểm kê theo BBKK, chưa rà badge của QĐ xử lý | |
| R05 | *Loại kiểm kê* có ràng buộc theo việc có căn cứ QĐ kiểm kê Cục không? (`quan-ly-van-ban.md:176, 229`) | Có căn cứ thì tự điền "Đột xuất" và khóa; trống căn cứ thì chọn Định kỳ / Tổng kiểm kê | — | |
| R06 | Ngăn không có lô con: Biên bản kiểm kê chọn tới cấp Ngăn được không? (`chi-cuc-bb-kk.md:58`) | Được; "cấp cuối" là Ngăn | — | |
| R07 | Tên hàng trong bảng QĐ kiểm kê có giới hạn hàng nạp vào BBKK không? | Không; chỉ để thông tin | — | |
| R08 | Dòng hàng thừa trong BBKK có giới hạn theo mặt hàng của lô không? (`chi-cuc-bb-kk.md:69`) | Có: lô đang có hàng thì chỉ cho đúng mặt hàng đó | — | |
| R09 | Công văn nhập hàng cấp Cục có trường *Thời gian hoàn thành nhập kho* không? (`bien-ban-giao-nhan.md:38`) | Không; BBGN để trống | Ảnh hưởng ô ngày của BBGN khi gốc cây là Công văn | |
| R10 | Cấp văn bản căn cứ = Thủ tướng: Số và Ngày căn cứ lấy thế nào? (`quan-ly-van-ban.md:66`) | Nhập tay Số + Ngày | — | |
| R11 | Công văn / Tờ trình xuất cấp Chi cục có bắt buộc Số văn bản căn cứ không? | Công văn: bắt buộc; Tờ trình: không | Thuộc chiều Xuất | |
| R12 | Danh sách Quản lý văn bản có thêm lọc *Trạng thái thực hiện*, *Loại văn bản* không? | Thêm cả hai | — | |

## Vòng 77 — Chuỗi duyệt và quyền ký (9 câu)

| # | Câu hỏi | Đề xuất (SaCTM) | Liên quan code | Trả lời |
|---|---|---|---|---|
| R01 | BBĐC / BBGN hình thức khác, bên giao (NCC) bị bỏ qua thì bên nhận xử lý thế nào? Mọi cấp bị bỏ qua (Lệnh, BKPN) thì sao? (`quy-uoc-ql-nk.md:155, 163`) | Đã duyệt ngay lúc Gửi duyệt (người lập là cấp cuối). Mọi cấp bị bỏ qua thì chặn Gửi duyệt trong hệ thống, chỉ cho ký ngoài | Liên quan luật bỏ qua chân không tài khoản (`DocApprovalEngineAdapter`) | |
| R02 | Tiêu chí bỏ qua vòng 39 còn dùng không? ĐCNB mà điểm kho đi chưa có người giữ vai ký thì xử lý sao? | Giữ tiêu chí. ĐCNB không bỏ qua; chặn Gửi duyệt và báo "Điểm kho đi chưa có người có vai trò ký X" | Khớp T-130 (DCGCC/DCNB không bỏ qua chân) | |
| R03 | Chứng từ liên đơn vị: ai Đổi người ký cho chân của đơn vị đi, vào bằng đường nào? | Quản trị kho của Chi cục chủ nhánh (đơn vị đến) đổi được cả chân đơn vị đi, trên màn chi tiết | Liên quan PM-1990 (T-188) | |
| R04 | Người được gán ký ở cấp đang chờ, đồng thời là Quản trị kho, có Phê duyệt / Từ chối được không? | Xét theo người ký, không theo vai: được | — | |
| R05 | Nhánh đã Kết thúc hoặc tháng đã chốt: còn Đổi người ký ở bản Đã duyệt không; chốt tháng có chặn Từ chối / Đổi người ký ở bản Chờ duyệt không? | Khóa cùng lúc với Hủy. Chốt tháng vẫn cho Từ chối và Đổi người ký | Liên quan PM-1990, T-137 | |
| R06 | BKCH hình thức khác ký trong hệ thống: Người giám sát nhập tay hay bắt buộc chọn user? (`bang-ke-can-hang.md:79`) | Luôn chọn user; chỉ Người giao bị bỏ qua | — | |
| R07 | Người lập trùng Bên A (Chi cục trưởng) của BBXNKLCVHT có tự Gửi duyệt rồi tự Phê duyệt được không? | Cho phép | Cùng màn với PM-1995 (T-182) | |
| R08 | User chỉ có quyền Xem ở Điểm kho / Kho có được coi là user Chi cục khi lập văn bản không? (`quan-ly-van-ban.md:59, 168`) | Chỉ user có quyền thao tác mới lập được | — | |
| R09 | Màn Danh sách văn bản (Căn cứ quản lý hàng) có áp quy ước cột Thao tác chung không? | Có | — | |

## Vòng 78 — Chứng từ và thẻ kho (15 câu)

| # | Câu hỏi | Đề xuất (SaCTM) | Liên quan code | Trả lời |
|---|---|---|---|---|
| R01 | BBGN Vật tư có nhiều ĐVT: ẩn cả Tổng SL thực nhập cùng ĐVT không? (`bien-ban-giao-nhan.md:97, 98, 212`) | Ẩn cả hai | Ảnh hưởng mẫu in BBGN 261210b | |
| R02 | PNK Vật tư của mặt hàng không tích "Quản lý theo số serial" có bắt nhập serial / chặn Gửi duyệt không? | Không tích thì "Không áp dụng", không chặn | — | |
| R03 | Họ tên đại diện NCC ở BBGN nhập tay hay tự điền theo hợp đồng như BBĐC? | Tự điền theo hợp đồng, cho sửa | Thống nhất 3 màn BBGN / BBĐC / BBXNKLCVHT | |
| R04 | Đơn giá trung bình gia quyền của BBĐC chỉ áp cho ĐCNB hay mọi hình thức; làm tròn thế nào? (`bien-ban-doi-chieu.md:153`) | Chỉ ĐCNB; làm tròn nguyên đồng | — | |
| R05 | *Ngày ký bảng kê* của BKCH dùng để làm gì? | Bỏ ô, dùng Ngày xử lý | — | |
| R06 | Ngày phê duyệt khi ký ngoài của Lệnh có được sau hôm nay không? | Không: ≥ Ngày lập, ≤ hôm nay, ≤ Có giá trị đến hết ngày | — | |
| R07 | PNK: Mã QHNS, Nợ/Có, Địa chỉ người giao nhập để làm gì? | In lên bản in | Liên quan mẫu in PNK (PM-1944 / T-185) | |
| R08 | BKCH có lọc Điểm kho theo hợp đồng như Lệnh / PNK không? | Có | — | |
| R09 | Cột *Ghi chú* trên bản in Thẻ kiểm kê lấy từ đâu? | Bỏ cột khỏi bản in | — | |
| R10 | Mã QHNS, Đơn vị, Quy cách phẩm chất, Số tờ trên bản in thẻ lấy từ đâu? | Lấy từ Danh mục kho / Danh mục hàng; số tờ tự đánh | — | |
| R11 | Thẻ kho / Thẻ kiểm kê ký ngoài: ô Số văn bản tự nạp số nào? | Thẻ có số riêng (mã TK / TKK) | — | |
| R12 | Thẻ lô nhánh kiểm kê: Số văn bản mở nhánh là QĐ nào; Thủ kho lấy ở đâu? | Ghi QĐ xử lý; Thủ kho để trống | — | |
| R13 | "Ban kiểm kê" (Thẻ kiểm kê) và "Tổ kiểm kê" (BBKK) có phải cùng một nhóm không? | Hai nhóm khác nhau, giữ 2 tên | — | |
| R14 | Dòng *Kiểm kê cuối kỳ* trên sổ Thẻ kho ghi số nào; thẻ có nhiều đơn giá thì lấy dòng nào? | Số thực tế kiểm kê, lấy dòng khớp đơn giá | — | |
| R15 | Hàng thừa kiểm kê có ghi tăng tồn không? | Ngoài phạm vi; chỉ hiển thị, không ghi tăng tồn | Khớp code: hàng thừa không sinh dòng nhập | |

## Câu hỏi của team dev

C1 (10/12) đã có trả lời, xem dòng R01 vòng 76.

| # | Câu hỏi | Căn cứ | Đề xuất (dev) | Trả lời |
|---|---|---|---|---|
| D1 | Bản Đã duyệt có cần mục "Đổi người ký" ở menu ⋮ của **danh sách** không, hay chỉ có ở màn chi tiết? Mục này dành cho QTK, chỉ hiện khi người được Hủy đã bị khóa tài khoản hoặc rời đơn vị. | `quy-uoc-ql-nk.md:205` ghi mục này ở bảng "Trên danh sách". Hiện code chỉ có nút ở màn chi tiết (`:219`); menu ⋮ của danh sách chỉ có Đổi người ký cho bản Chờ duyệt. PM-1990 | Chỉ để ở màn chi tiết, sửa lại câu chữ ở `:205`. Nếu đưa vào danh sách thì mỗi dòng phải tra thêm tài khoản và quyền kho, trang danh sách sẽ chậm hơn. | |
| D2 | Hai PNK ĐCNB lưu trước bản sửa 10/12 (37391 Đã hủy, 37511 Đã duyệt) có Đơn giá 9.500, khác giá phiếu xuất 10.000; Thành tiền tính theo 10.000. Có sửa số liệu của chứng từ đã duyệt hoặc đã hủy không? | PM-1602; SELECT DEV 11/12 | Hỏi anh trước. Dữ liệu test thì để nguyên. | |
