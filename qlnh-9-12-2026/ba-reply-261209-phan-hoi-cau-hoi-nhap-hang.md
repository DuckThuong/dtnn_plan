# Phản hồi câu hỏi xác nhận nghiệp vụ Nhập hàng (09/12/2026)

Gửi: dev. Người trả lời: SaCTM (BA).
Căn cứ: đối chiếu md nhập/xuất hàng + code prototype hiện tại (nhánh `sactm`). Số dòng dev ghi theo `main 03f5cd54` có thể lệch — định vị theo nội dung.

> Ghi chú đọc file: ✅ = chốt luôn; ⚠️ = cần làm rõ/sửa; ❗ = đảo so với hiện trạng; (Đề xuất BA) = phương án BA đề xuất, có thể còn điều chỉnh.

> **⚠️ Cập nhật mô hình phân quyền (SaCTM chốt 09/12/2026 — đọc trước nhóm B, C):** màn **Phân quyền kho** nay **chỉ cấu hình quyền Xem** dữ liệu kho. **Quyền thao tác** (thêm/sửa/xóa/phê duyệt/từ chối/hủy/đổi người ký) do phân hệ **Quản trị hệ thống** cấp; chân ký theo chức vụ ở **Hệ thống (cấu hình chứng từ)**. Khái niệm login-scope cũ gọi "quyền Tác động" (các Chi cục user được thao tác, R06/R08) đổi tên thành **"phạm vi đơn vị"** (API `ChiCucTacDong` giữ nguyên). Vai **Quản trị kho** vẫn tồn tại nhưng nguồn quyền chuyển sang Quản trị hệ thống (prototype vẫn mô phỏng bằng vai demo `isQuanTriKho()` — logic không đổi). Các câu trả lời dưới đã chỉnh theo mô hình mới.

---

## A. ĐCNB

### 1. [Q-3.1] Khối KT1 ở Vật tư ĐCNB
**Trả lời:** OK — đúng là sót. Mô tả vị trí node QĐ ĐCNB ở `0-thiet-ke-tong-quan.md §3.5.3` còn ghi "trên khối KT1 Kiểm tra kho" (chép từ khung tuyến tính 3.5.1). Vật tư ĐCNB chỉ có KT3, không KT1/KT2 (BA chốt vòng 58 R01 + 04/12). Sửa thành "…trên khối (K)", bỏ cụm "KT1 Kiểm tra kho".

### 2. [Q-DC.1] QĐ điều chuyển gắn vào HĐVC
**Trả lời:** Không chọn cứng 1 trong 2 — gắn theo **QĐ gốc cây của nhánh**:
- Điều chuyển **liên Chi cục** → gắn **QĐ cấp Cục** (vd 385/QĐ-DTNN).
- Điều chuyển **trong 1 Chi cục** (không có QĐ Cục) → gắn **QĐ ĐCNB Chi cục** (vd 03/QĐ-CC-KV3), QĐ này làm gốc cây.

Căn cứ `0-thiet-ke-tong-quan.md §4.4.1` (HĐVC lọc theo "văn bản cấp Cục gốc cây"; nếu không có QĐ Cục thì QĐ ĐCNB Chi cục làm gốc).

### 3. [Q-DC.2] Gốc cây ĐCNB có lọc bỏ QĐ giao chỉ tiêu?
**Trả lời (✅ Chốt SaCTM 09/12 — theo sơ đồ luồng):** ĐCNB nhập có 2 nhánh đều đi qua node **2.2 "Lập QĐ giao nhiệm vụ cho điểm kho nhập hàng"**:
- Điều chuyển nội bộ → 1.2 (QĐ điều chuyển nội bộ Chi cục) → 2.2
- Điều chuyển giữa các Chi cục → 1.3 (QĐ điều chuyển giữa các Chi cục) → 2.2

→ ĐCNB **vẫn cần** "QĐ giao nhiệm vụ nhập hàng cho các điểm kho" (node 2.2). **Phân biệt 2 văn bản dễ nhầm:**
- **Quyết định giao chỉ tiêu kế hoạch nhập hàng** = giao chỉ tiêu kế hoạch hàng năm (từ phân hệ Kế hoạch, chỉ-đọc, **không soạn tay được** — `Danh-sach-van-ban/script.js:49`) → **KHÔNG** thuộc ĐCNB.
- **Quyết định giao nhiệm vụ nhập hàng cho các điểm kho** (node 2.2) → **CÓ** thuộc ĐCNB.

**Hiện trạng code đã đúng:** `LOAI_QD_THEO_HINH_THUC['Điều chuyển nội bộ']` (`Danh-sach-van-ban/script.js:61`) đã = **3 loại**: QĐ điều chuyển giữa các Chi cục + QĐ điều chuyển nội bộ Chi cục + QĐ giao nhiệm vụ điểm kho. "QĐ giao chỉ tiêu kế hoạch" đã bị loại sẵn (không soạn tay được, không nằm trong nhánh ĐCNB).

**Chốt: KHÔNG sửa code** (whitelist chiều nhập đã đúng 3 loại). Việc dev: **ghi rõ vào md** quy tắc căn cứ ĐCNB nhập = 3 loại trên, nêu rõ phân biệt "QĐ giao chỉ tiêu kế hoạch" (loại) vs "QĐ giao nhiệm vụ điểm kho" (giữ) để tránh hiểu nhầm.

### 4. [Q-DC.3] Điều kiện lập LNK/PNK ĐCNB
**Trả lời:** **Chặn lập**, không cho nhập tay đơn giá. Đơn giá là ô **chọn** từ dòng hàng của các PXK điều chuyển **Đã duyệt** (thuộc QĐ xuất có Số VB căn cứ = QĐ điều chuyển của nhánh); chưa có PXK Đã duyệt thì chưa lập được LNK/PNK. Một tên hàng nhiều đơn giá → lập nhiều lệnh. Trần số lượng theo **dòng *Đến*** của QĐ điều chuyển (không theo tổng PXK — BA chốt vòng 19). Căn cứ `lenh-nhap-kho.md` + `§4.4.1`.

---

## B. Ký liên đơn vị (vòng 60 R01)

### 5. [Q-18.1] Lối vào cho người ký đơn vị khác
**Trả lời:**
- Đợt này làm lối vào qua **"Việc của tôi"** — OK.
- **Thông báo (chuông): KHÔNG hoãn nữa (cập nhật vòng 62–64).** Chuông đã có icon trên header (góc phải) và md đã chốt 4 loại tin (Việc chờ duyệt, Được giao quyền Hủy, Thông báo giao hàng, Kết quả duyệt) — xem `0-thiet-ke-tong-quan.md` §4.1. Đợt này làm cả lối vào qua *Việc của tôi* và chuông; chỉ vị trí code render chuông còn để SA/DEV xác định.
- **Không giữ cây rút gọn cho MỌI ca ký liên đơn vị** (BA chốt vòng 65, thay nội dung cũ "cây rút gọn còn cho ca liên Chi cục chung"): mọi ca đều vào qua *Việc của tôi* và mở **popup Xem văn bản** (Phê duyệt/Từ chối ngay, không mở cây — vòng 60 R01; `phan-quyen-dieu-chuyen-noi-bo.md` :51, `quy-uoc-ql-nk.md` :252).
- Nhờ sửa `phan-quyen-dieu-chuyen-noi-bo.md` theo phạm vi mới (xem câu 6) thay vì chỉ giới hạn ở ĐCNB cũ.

### 6. [Q-18.2] Phạm vi "ký liên đơn vị"
**Trả lời:**
- Phạm vi = đúng **3 chứng từ**: Biên bản giao nhận, Biên bản đối chiếu, Bảng kê cân hàng — **chỉ nhánh ĐCNB**. Không có ca nào khác (các hình thức nhập khác bên giao là nhà cung cấp/nhà thầu ngoài hệ thống → không tính).
- Định nghĩa "liên đơn vị" lấy theo **cấu trúc chứng từ** (chứng từ của đơn vị đến nhưng có chân ký của đơn vị đi; `chiCucGiao ≠ chiCucNhan` + nhánh `dieu-chuyen-noi-bo`), **không** lấy theo quyền của người ký.
- Về ý "người ký của đơn vị đi có thấy chứng từ trên danh sách không": **✅ Chốt (SaCTM 09/12)** giữ quy tắc hiện tại — bộ lọc danh sách là **cấu trúc chứng từ** (`matchesKhoVisibility`: chỉ **đơn vị đến** (chủ QĐ) + cấp Cục thấy chứng từ liên-đơn-vị trên danh sách/Tra cứu; **đơn vị đi** chỉ có chân ký → **bị ẩn khỏi danh sách**). Nên người ký của đơn vị đi — dù có quyền Xem — không thấy chứng từ đó trên danh sách của mình, chỉ **Phê duyệt/Từ chối qua Việc của tôi** (vòng 55 R10). Đây là lọc theo *cấu trúc*, không phải theo quyền Xem/thao tác ở Phân quyền kho. Không đổi bộ lọc.

### 7. [Q-18.3] Bên giao Hủy ở đâu
**Trả lời:** Đồng ý hướng dev. md hiện là **khoảng trống** (popup liên đơn vị R3 chỉ định nghĩa Phê duyệt/Từ chối, chưa có lối Hủy cho bên giao). Chốt:
- Bên giao (đơn vị đi) Hủy qua mục **"Việc đã thực hiện"** → mở **popup Xem văn bản** có nút **Hủy**, nút này chỉ hiện khi user chính là **người Phê duyệt gần nhất** (đúng luật "ai được Hủy"). **Bổ sung (vòng 65):** người mới được giao quyền Hủy (Quản trị kho đổi ở bản Đã duyệt) cũng thấy chứng từ ở *Việc đã thực hiện* với nút Hủy (`0-thiet-ke-tong-quan.md` :356).
- Bổ sung nút Hủy + lối này vào `phan-quyen-dieu-chuyen-noi-bo.md` (R3) và `quy-uoc-ql-nk.md` (§Hủy).

### 8. [Q-18.4] Đổi người ký chân của đơn vị đi
**Trả lời:** **Quản trị kho Chi cục nhánh (đơn vị đến)** đổi người ký cho mọi cấp đang chờ, kể cả chân ký của đơn vị đi. Lý do: thao tác Đổi người ký ở **màn chi tiết**, mà chỉ đơn vị đến vào được màn chi tiết; đơn vị đi chỉ tới popup (Phê duyệt/Từ chối), không có đường vào màn chi tiết nên không tự đổi được. Chứng từ thuộc đơn vị đến (chủ QĐ).

---

## C. Quản trị kho đổi người ký ở bản Đã duyệt (vòng 60 R03)

> **Lưu ý chung:** hiện cả md lẫn code **chỉ có Đổi người ký khi *Chờ duyệt***; chưa có chức năng đổi người ký ở trạng thái **Đã duyệt**. Toàn nhóm C là kịch bản mới — cần chốt spec trước khi làm.

### 9. [Q-4.1] Thế nào là "bị khóa / rời đơn vị"
**Trả lời (chốt định nghĩa):**
- **Bị khóa** = tài khoản ngừng hoạt động (theo trạng thái tài khoản trong danh mục người dùng).
- **Rời đơn vị** = **không còn quyền Xem** ở kho của chứng từ (Phân quyền kho) (BA chốt vòng 65, thay nội dung cũ "mất Xem và/hoặc thao tác"). Mất quyền thao tác mà còn Xem thì **không** tính, nhất quán vòng 55 R10 (người ký chỉ có Xem vẫn Phê duyệt/Từ chối được).
Đây là ngoại lệ mới (trước đây chỉ là vướng mắc mở từ Q&A vòng 46). Ghi chốt vào `quy-uoc-ql-nk.md` (ngoại lệ R03) kèm nguồn xác định ở trên.

### 10. [Q-4.2] Phạm vi áp dụng và lưu vết
**Trả lời:**
- Áp cho **cả Thẻ kho và Thẻ kiểm kê** (các màn dùng chung `qlnk-approval-common.js` nên nhất quán).
- Lưu vết (ai đổi, khi nào, từ ai sang ai, lý do): dùng cấu trúc `lichSuKy` đã có sẵn (đã ghi `tuNguoi`/`denNguoi`/thời điểm), **hiển thị trong lịch sử ký của chứng từ** (panel lịch sử ký trên popup Xem văn bản của bản Đã duyệt). Hiện UI mới có nhánh Chờ duyệt → cần bổ sung hiển thị cho bản Đã duyệt.

### 11. [Q-4.3] Quản trị kho đồng thời là người Phê duyệt gần nhất
**Trả lời (✅ Chốt SaCTM 09/12 — by-person):** **Cho Hủy** — xét theo **người ký**, không theo vai. Khi người đăng nhập đúng là người Phê duyệt gần nhất thì được Hủy, dù họ kiêm vai Quản trị kho. Luật "nút Hủy ẩn với vai QTK" là để chặn QTK **Hủy thay người khác**; khi QTK chính là người phê duyệt cuối thì không phải "hủy thay".
**Tác động code (cần làm):** hiện code xét **theo vai** (`if(isQuanTriKho()) return false` chạy *trước* khi kiểm người duyệt cuối → QTK luôn bị cấm). Theo chốt này phải **đổi thứ tự điều kiện**: ưu tiên kiểm "có phải người Phê duyệt gần nhất" trước (đúng → cho Hủy, kể cả kiêm QTK). md `quy-uoc-ql-nk.md:448` ("luôn ẩn với vai Quản trị kho") sửa lại cho khớp: QTK vẫn ẩn nút Hủy khi KHÔNG phải người phê duyệt cuối; hiện nút khi đúng là người phê duyệt cuối.

---

## D. Tích lượng kho (kg)

### 12. [Q-6.3] Docs còn sót chữ "tấn"
**Trả lời:** OK sửa, nhưng chính xác là:
- `quy-uoc-ql-nk.md:36`: **KHÔNG cần sửa** — nhãn + công thức "đang sử dụng" đã là **kg** và **đã có vế Số dư khởi tạo** ("đang sử dụng = Số dư khởi tạo + PNK Đã duyệt − PXK Đã duyệt"). 2 chữ "tấn" còn lại chỉ nằm trong note lịch sử (ghi lại quá trình đổi m²→tấn→kg), không phải đơn vị hiện hành.
- `phieu-nhap-kho.md`: sửa **3 chỗ** (dev ghi 2 — thực tế 3): thân ô 12a (dòng ~94, 2 chỗ: "Tích lượng kho (tấn)", "tự nhập tay khối lượng (tấn)") + khối in mẫu (dòng ~211, 1 chỗ: "in thêm dòng Tích lượng kho sử dụng (tấn)"). Đổi hết sang **(kg)**.

### 13. [Q-7.1] Chặn vượt sức chứa ở màn Số dư khởi tạo
**Trả lời:** Màn Số dư khởi tạo **hiện không chặn** lưu khi tích lượng Vật tư vượt sức chứa — cả md (`so-du-khoi-tao.md:26`) lẫn code (`validate()` không đối chiếu sức chứa; hằng `CAP_KEY` khai nhưng không dùng). Nên **không có gì để bỏ**. Tích lượng Số dư khởi tạo (Vật tư) chỉ được **cộng vào "số đang sử dụng"** để màn **Phiếu nhập kho** đối chiếu sức chứa, không tự chặn tại màn Số dư khởi tạo. Nếu bạn thấy đang bị chặn, gửi bước tái hiện để kiểm lại.

### 14. [Q-7.2] Sửa/xóa sau khi Chốt
**Trả lời (✅ Chốt SaCTM 09/12 — theo prototype):** Có lệch thật giữa md và prototype:
- md `so-du-khoi-tao.md:28,30`: Chốt là **khóa hẳn** một chiều (không sửa, không mở chốt).
- Prototype: cho **sửa/xóa trong 7 ngày** sau Chốt + bắt **Đơn giá > 0** + nút **Bỏ chốt (demo)**.

**Chốt: cập nhật md theo prototype** — cho sửa/xóa trong **7 ngày** kể từ Thời điểm chốt, **Đơn giá > 0** bắt buộc; nút **Bỏ chốt** chỉ là demo (bản thật không có). Việc dev: sửa `so-du-khoi-tao.md:28,30` ghi rõ luật 7 ngày + Đơn giá > 0 (bỏ câu "khóa hẳn").

### 15. [Q-8.1] Ghi giảm kiểm kê và tích lượng
**Trả lời (✅ Chốt SaCTM 09/12 — KHÔNG tác động):** Theo md (`so-du-khoi-tao.md:25`) và code hiện tại, **QĐ ghi giảm kiểm kê KHÔNG làm giảm tích lượng**. Công thức "đang sử dụng" chỉ gồm: + Số dư khởi tạo, + PNK Đã duyệt, − PXK Đã duyệt. Code `tich-luong-kho-dang-su-dung.js` cũng chỉ xử 3 vế đó; `kiem-ke-source.js` không đụng tích lượng; **không có** chỗ giảm theo "tỷ lệ tồn". **Giữ nguyên hiện trạng, không cần sửa.**
Nhờ dev chỉ rõ **file:line** nếu khẳng định code đang giảm theo tỷ lệ tồn (nhiều khả năng đang nhầm với công thức **tồn kho**, không phải tích lượng).

---

## E. Các điểm khác

### 16. [Q-9.1] Ngày phê duyệt khi trình duyệt bên ngoài
**Trả lời:** Đúng — md hiện **không ràng buộc Ngày phê duyệt** (popup trình ký ngoài chỉ "Ngày phê duyệt do người dùng nhập", không min/max). md **có** ràng buộc Ngày ký PNK (≥ Ngày nhập kho, ≤ hôm nay).
**(Đề xuất BA):** áp cho Ngày phê duyệt của chứng từ nhập theo đúng luật ô Ngày ký và **ghi bổ sung vào md**:
- PNK: ≥ Ngày nhập kho và ≤ hôm nay.
- LNK: ≥ Ngày lập và ≤ Có giá trị đến hết ngày.
- BKCH: ≥ Ngày lập.

(Mốc LNK "≤ Có giá trị đến hết ngày" và BKCH nhờ dev xác nhận lại tại `lenh-nhap-kho.md` / `bang-ke-can-hang.md` vì chưa rà trong đợt này.)

### 17. [Q-13.1] Câu popup bỏ tick phương pháp cân (BKCH)
**Trả lời:** Giữ. Hành vi (hỏi xác nhận → xóa dòng khi bỏ tích phương pháp đã có dòng) đã chốt ở md (`bang-ke-can-hang.md:100`, vòng 48); câu chữ md chưa quy định nên dùng câu dev soạn, ghi bổ sung vào md:
- Tiêu đề: **"Bỏ chọn phương pháp cân"**.
- Nội dung: **"Bỏ chọn Cân giám định sẽ xóa toàn bộ dòng đã nhập ở bảng Cân giám định. Bạn có chắc chắn muốn bỏ chọn?"** (tương tự cho "Không qua cân").

### 18. [Q-15.1] Cột Số bao ở BB giao nhận
**Trả lời (✅ Chốt SaCTM 09/12 — cả DCNB + DCGCC):** Cột Số bao áp cho **mọi luồng điều chuyển Lương thực/Muối** — gồm **cả** "điều chuyển giữa các Chi cục" (NHAP_DCGCC) **và** "điều chuyển nội bộ Chi cục" (NHAP_DCNB), vì đều là giao nhận LT/Muối theo bao. Code đang gate theo nhánh điều chuyển chung (đúng với hướng này) → **không phải lỗi, không sửa code**. Việc dev: **sửa md** `bien-ban-giao-nhan.md:123` ghi rõ "Điều chuyển (nội bộ + giữa các Chi cục)" thay vì chỉ "Điều chuyển nội bộ".

### 19. [Q-17.1] Nút Tải file ở popup Xem văn bản
**Trả lời:** **Không mâu thuẫn.** `quy-uoc-ql-nk.md:364` (§Xem văn bản theo mẫu) nói: nhập hàng có nút **"Tải file"** trên popup Xem văn bản; xuất hàng có nút **"Tải xuống"** ở popup PDF riêng — hai cơ chế bổ trợ, không đối chọi. Câu ở `xuat-hang/0-thiet-ke-tong-quan.md:397` mà bạn dẫn **không định vị được** (grep cả file không có chữ "Tải") — nhờ dev chỉ lại đúng file/dòng.
Điều kiện hiển thị: ở nhập hàng, nút **Tải file hiện ở MỌI trạng thái** (code set `taiFileOnclick` vô điều kiện), không giới hạn Đã duyệt. (Khác với In/Xuất PDF gắn với Đã duyệt.)

---

> **Trạng thái md (09/12/2026, vòng 65):** các mục Q1, Q3, Q9, Q11, Q14, Q16, Q17, Q18 đã được sửa vào md (nhánh `sactm-v109`); Q12 đã có từ vòng 62. Q16 chốt đúng đề xuất BA; mốc LNK/BKCH vẫn nhờ dev xác nhận. (sau khi SaCTM chốt các điểm xác nhận)

| # | Loại | Việc |
|---|---|---|
| Q1 | Sửa docs | Bỏ "KT1 Kiểm tra kho" ở mô tả node ĐCNB (`0-thiet-ke-tong-quan.md §3.5.3`). |
| Q3 | Docs | ✅ A′: KHÔNG sửa code (whitelist ĐCNB nhập đã đúng 3 loại). Ghi rõ vào md: căn cứ ĐCNB nhập = QĐ điều chuyển giữa các Chi cục + QĐ điều chuyển nội bộ Chi cục + QĐ giao nhiệm vụ điểm kho; phân biệt với QĐ giao chỉ tiêu kế hoạch (loại). |
| Q5 | Code+docs | Không dùng cây rút gọn cho ca liên đơn vị; cập nhật `phan-quyen-dieu-chuyen-noi-bo.md` phạm vi mới. |
| Q7 | Code+docs | Thêm nút Hủy ở popup "Việc đã thực hiện" cho người Phê duyệt gần nhất; ghi vào R3 + §Hủy. |
| Q9 | Docs | Chốt định nghĩa "bị khóa / rời đơn vị" + nguồn xác định vào `quy-uoc-ql-nk.md`. |
| Q10 | Code+docs | Áp R03 cho Thẻ kho + Thẻ kiểm kê; hiển thị lịch sử ký ở bản Đã duyệt. |
| Q11 | Code+docs | ✅ by-person: đổi thứ tự điều kiện Hủy (ưu tiên kiểm người phê duyệt cuối trước by-role); sửa `quy-uoc-ql-nk.md:448`. |
| Q12 | Sửa docs | `phieu-nhap-kho.md`: 3 chỗ "(tấn)"→"(kg)". |
| Q14 | Docs | ✅ theo prototype: ghi luật sửa/xóa 7 ngày + Đơn giá>0 vào `so-du-khoi-tao.md:28,30` (bỏ "khóa hẳn"). Không sửa code. |
| Q16 | Docs | Ghi ràng buộc Ngày phê duyệt (PNK/LNK/BKCH) vào md. |
| Q17 | Docs | Ghi câu chữ popup bỏ tick phương pháp cân vào `bang-ke-can-hang.md`. |
| Q18 | Docs | ✅ cả DCNB + DCGCC: `bien-ban-giao-nhan.md:123` ghi "Điều chuyển (nội bộ + giữa các Chi cục)". Không sửa code. |

## Các điểm đã chốt (SaCTM 09/12/2026)
- Q3: căn cứ ĐCNB nhập = 3 loại QĐ (2 điều chuyển + giao nhiệm vụ điểm kho node 2.2); loại QĐ giao chỉ tiêu kế hoạch. Code đã đúng, chỉ ghi rõ md.
- Q6: danh sách lọc theo **cấu trúc chứng từ** (matchesKhoVisibility) — đơn vị đi (chỉ chân ký) KHÔNG thấy chứng từ liên-đơn-vị trên danh sách/Tra cứu, chỉ duyệt qua Việc của tôi. Giữ nguyên.
- Q11: **by-person** — người phê duyệt cuối được Hủy kể cả khi kiêm QTK (đổi thứ tự điều kiện + sửa md).
- Q14: **theo prototype** — cho sửa/xóa trong 7 ngày + Đơn giá > 0 sau Chốt (sửa md).
- Q15: ghi giảm kiểm kê **KHÔNG** tác động tích lượng. Giữ nguyên.
- Q18: Số bao áp cho **cả** DCNB + DCGCC (sửa md).

## Câu hỏi ngược cho dev
- Q15: chỉ rõ file:line nếu khẳng định code giảm tích lượng theo tỷ lệ tồn.
- Q19: chỉ rõ đúng file/dòng ở xuất hàng mà cho là mâu thuẫn (câu trích hiện không tồn tại trong `xuat-hang/0-thiet-ke-tong-quan.md`).
- Q16: xác nhận mốc Ngày ký của LNK + BKCH.
