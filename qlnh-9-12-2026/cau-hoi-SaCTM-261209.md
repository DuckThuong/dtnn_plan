# Câu hỏi xác nhận nghiệp vụ Nhập hàng (09/12/2026)

Gửi: SaCTM

Đối chiếu docs `main` `03f5cd54` (08/12) với code hiện tại. Đường dẫn md tính từ `docs/business/docs/`; `quy-uoc-ql-nk.md` là `nhap-hang/_quy-uoc/quy-uoc-ql-nk.md`. Mỗi câu có đề xuất của dev; đồng ý thì ghi "OK" ở dòng Trả lời.

## A. ĐCNB

**1. [Q-3.1] Khối KT1 ở Vật tư ĐCNB**
- Câu hỏi: `nhap-hang/0-thiet-ke-tong-quan.md:313` (Vật tư ĐCNB) còn ghi "trên khối KT1 Kiểm tra kho", trong khi `:314` không có KT1. Có phải sót không?
- Đề xuất: sót, sửa `:313`.
- Trả lời:

**2. [Q-DC.1] QĐ điều chuyển gắn vào HĐVC**
- Câu hỏi: QĐ điều chuyển gắn vào HĐVC của LNK/PNK là QĐ cấp Cục (vd 385/QĐ-DTNN) hay QĐ ĐCNB của Chi cục (vd 03/QĐ-CC-KV3)?
- Căn cứ: `nhap-hang/0-thiet-ke-tong-quan.md:119,548`; `nhap-hang/nhap-hang/lenh-nhap-kho.md:65,71,97`.
- Trả lời:

**3. [Q-DC.2] Gốc cây ĐCNB**
- Câu hỏi: Gốc cây ĐCNB là QĐ điều chuyển, nhưng hệ thống đang hiện QĐ giao chỉ tiêu nằm trên nó. Màn chọn văn bản có lọc bỏ QĐ giao chỉ tiêu không?
- Căn cứ: `nhap-hang/0-thiet-ke-tong-quan.md:256`.
- Trả lời:

**4. [Q-DC.3] Điều kiện lập LNK/PNK ĐCNB**
- Câu hỏi: LNK/PNK ĐCNB bắt buộc có PXK điều chuyển Đã duyệt (để lấy đơn giá) thuộc QĐ xuất có Số văn bản căn cứ = QĐ điều chuyển của nhánh. Chưa có PXK đó thì chặn lập, hay cho nhập tay đơn giá?
- Căn cứ: `xuat-hang/phieu-xuat-kho/phieu-xuat-kho.md:141`.
- Trả lời:

## B. Ký liên đơn vị (vòng 60 R01)

**5. [Q-18.1] Lối vào cho người ký đơn vị khác**
- Câu hỏi: Đợt này chỉ làm lối vào qua Việc của tôi, chưa làm Thông báo (chuông) vì md chưa định nghĩa Thông báo, được không? Cây rút gọn kiểu vòng 31 (mở cây, chỉ node cần duyệt) có bỏ hẳn không?
- Căn cứ: `quy-uoc-ql-nk.md:252`. `nhap-hang/_quy-uoc/phan-quyen-dieu-chuyen-noi-bo.md:21,134` còn giới hạn ở ĐCNB, nhờ sửa theo phạm vi mới "mọi ca ký liên đơn vị".
- Đề xuất: chỉ làm Việc của tôi; giữ cây rút gọn đến khi làm Thông báo.
- Trả lời:

**6. [Q-18.2] Phạm vi "ký liên đơn vị"**
- Câu hỏi: "Mọi ca ký liên đơn vị" gồm những ca nào ngoài BBGN, BBĐC, BKCH của ĐCNB? Có lấy định nghĩa "người ký không có quyền Xem/Tác động ở kho của chứng từ" không? Người ký chỉ có quyền Xem ở kho (vòng 55 R10) vẫn thấy chứng từ trên danh sách như cũ, đúng không?
- Đề xuất: liên đơn vị = người ký không có quyền Xem/Tác động ở kho của chứng từ; người có quyền Xem vẫn thấy trên danh sách.
- Trả lời:

**7. [Q-18.3] Bên giao Hủy ở đâu**
- Câu hỏi: ĐCNB: BB đối chiếu và BB giao nhận có cấp duyệt cuối là bên giao (đơn vị đi). Người này không thấy chứng từ trên danh sách/Tra cứu, popup chỉ có Phê duyệt/Từ chối. Họ Hủy văn bản ở đâu?
- Căn cứ: `quy-uoc-ql-nk.md:120,163,170`; `nhap-hang/_quy-uoc/phan-quyen-dieu-chuyen-noi-bo.md:43–49`.
- Đề xuất: mục Việc đã thực hiện mở popup Xem văn bản có nút Hủy khi user là người Phê duyệt gần nhất (code đang làm theo hướng này).
- Trả lời:

**8. [Q-18.4] Đổi người ký chân của đơn vị đi**
- Câu hỏi: Chân ký của đơn vị đi: ai được Đổi người ký, Quản trị kho Chi cục nhánh (`quy-uoc-ql-nk.md:201`) hay Quản trị kho đơn vị đi? Nếu là đơn vị đi thì họ vào màn bằng đường nào?
- Đề xuất: Quản trị kho Chi cục nhánh.
- Trả lời:

## C. Quản trị kho đổi người ký ở bản Đã duyệt (vòng 60 R03)

**9. [Q-4.1] Thế nào là "bị khóa / rời đơn vị"**
- Câu hỏi: "Tài khoản người Phê duyệt gần nhất bị khóa / không còn thuộc đơn vị" xác định từ nguồn nào?
- Căn cứ: `quy-uoc-ql-nk.md:95`.
- Đề xuất: bị khóa = tài khoản ngừng hoạt động; rời đơn vị = không còn quyền ở kho của chứng từ.
- Trả lời:

**10. [Q-4.2] Phạm vi áp dụng và lưu vết**
- Câu hỏi: Ngoại lệ R03 có áp cho Thẻ kho và Thẻ kiểm kê không? Lưu vết (ai đổi, khi nào, từ ai sang ai, lý do) hiển thị ở đâu trên giao diện?
- Đề xuất: áp cả hai; hiện trong lịch sử ký của chứng từ.
- Trả lời:

**11. [Q-4.3] Quản trị kho đồng thời là người Phê duyệt gần nhất**
- Câu hỏi: `quy-uoc-ql-nk.md:448` ghi nút Hủy "luôn ẩn với vai Quản trị kho". Nếu người Phê duyệt gần nhất cũng là Quản trị kho thì có được Hủy không?
- Căn cứ: `quy-uoc-ql-nk.md:97,120`.
- Đề xuất: được Hủy (xét theo người ký, không theo vai).
- Trả lời:

## D. Tích lượng kho (kg)

**12. [Q-6.3] Docs còn sót chữ "tấn"**
- Câu hỏi: Docs nhập hàng còn sót chữ "tấn": `quy-uoc-ql-nk.md:36` (2 chỗ, công thức "đang sử dụng" chưa có vế Số dư khởi tạo) và thân dòng `nhap-hang/nhap-hang/quan-ly-nhap-kho/phieu-nhap-kho.md:94` ("Tích lượng kho (tấn)", "tự nhập tay khối lượng (tấn)"). Nhờ sửa sang kg và thêm vế Số dư khởi tạo vào `quy-uoc-ql-nk.md:36`.
- Trả lời:

**13. [Q-7.1] Chặn vượt sức chứa ở màn Số dư khởi tạo**
- Câu hỏi: Màn Số dư khởi tạo đang chặn lưu khi tích lượng Vật tư vượt sức chứa còn lại của kho. `he-thong/so-du-khoi-tao.md:26` không có luật này. Giữ hay bỏ?
- Đề xuất: bỏ.
- Trả lời:

**14. [Q-7.2] Sửa/xóa sau khi Chốt**
- Câu hỏi: Prototype `bf915a28` cho sửa/xóa trong 7 ngày sau Chốt và bắt Đơn giá > 0, trong khi md `he-thong/so-du-khoi-tao.md:28,30` vẫn ghi chốt là khóa hẳn. Làm theo md hay prototype?
- Đề xuất: theo md đến khi md đổi.
- Trả lời:

**15. [Q-8.1] Ghi giảm kiểm kê và tích lượng**
- Câu hỏi: QĐ ghi giảm kiểm kê (hàng thiếu) có làm giảm tích lượng kho vật tư không? Công thức ở `he-thong/so-du-khoi-tao.md:25` chỉ trừ PXK vật tư; hiện code giảm theo tỷ lệ tồn.
- Trả lời:

## E. Các điểm khác

**16. [Q-9.1] Ngày phê duyệt khi trình duyệt bên ngoài**
- Câu hỏi: Khi chứng từ trình duyệt bên ngoài, Ngày phê duyệt có phải theo luật của ô Ngày ký không?
  - PNK: ≥ Ngày nhập kho và ≤ hôm nay.
  - LNK: ≥ Ngày lập và ≤ Có giá trị đến hết ngày.
  - BKCH: ≥ Ngày lập.
  
  md hiện không có ràng buộc nào cho Ngày phê duyệt.
- Căn cứ: `nhap-hang/nhap-hang/quan-ly-nhap-kho/phieu-nhap-kho.md:91,173,194,206`; `quy-uoc-ql-nk.md:86`.
- Đề xuất: áp cho chứng từ nhập, ghi bổ sung vào md.
- Trả lời:

**17. [Q-13.1] Câu popup bỏ tick phương pháp cân (BKCH)**
- Câu hỏi: Dev đang dùng câu sau. Giữ hay đổi?
  - Tiêu đề: "Bỏ chọn phương pháp cân".
  - Nội dung: "Bỏ chọn Cân giám định sẽ xóa toàn bộ dòng đã nhập ở bảng Cân giám định. Bạn có chắc chắn muốn bỏ chọn?" (tương tự cho Không qua cân).
- Căn cứ: `nhap-hang/nhap-hang/quan-ly-nhap-kho/bang-ke-can-hang.md:100`.
- Trả lời:

**18. [Q-15.1] Cột Số bao ở BB giao nhận**
- Câu hỏi: Cột Số bao ở BB giao nhận đang hiện cả ở hình thức `NHAP_DCGCC`. Đúng không?
- Trả lời:

**19. [Q-17.1] Nút Tải file ở popup Xem văn bản (đã hỏi cả ThuDT62)**
- Câu hỏi: md nhập và md xuất đang ghi ngược nhau:
  - `quy-uoc-ql-nk.md:364`: chỉ nhập hàng có nút Tải file.
  - `xuat-hang/0-thiet-ke-tong-quan.md:397` (ThuDT62): chỉ xuất hàng có, nhập hàng không có.
  
  Chốt theo bản nào? Ở nhập hàng, Tải file hiện ở mọi trạng thái hay chỉ khi Đã duyệt?
- Trả lời:
