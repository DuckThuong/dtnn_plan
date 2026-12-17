# E2E-261211 nhóm C2 — PM-2004 "Tải file" (⋮) BBXNKL trên FE local :4400 (BE DEV) — T-223

**Kết luận: ĐẠT** cho 3 đuôi .png / .pdf / .docx. Tài khoản dmin_dtnn lập + ký ngoài (BB ở CC-HN không có tài khoản vai CC-HN trong bộ được cấp). Không sửa code, không commit, không đổi Jira. Mật khẩu không có trong tệp nào.

## Cập nhật theo chỉ đạo của SL-DEV-GROUP-3 (chọn hướng 2, khớp quyết định LEAD cho T-219 hướng 3)
Kết quả chính thức của T-223 = bản chạy bằng **admin_dtnn** ở trên (không cấp thêm tài khoản, không nạp SYNC_*). Hai điểm cần ghi rõ:
- (a) **Lệch ràng buộc DEV_ACC_\***: ràng buộc yêu cầu dùng tài khoản theo vai CC-KV2/CC-KV3, nhưng các BB này lập/ký bằng admin_dtnn.
- (b) **Lý do** (theo SL-DEV-GROUP-3): SYNC_CONTRACT không có hợp đồng DICH_VU nào gắn QĐ của KV2/KV3, nên không lập được bản theo vai KV2/KV3. [Unverified bởi tôi — chưa tra lại SYNC_CONTRACT vì không có mạng.]
- **Chặn mạng**: lần chạy lại bị chặn — không kết nối được BE DEV 10.110.10.11:443 (TCP/ping fail, proxy báo ETIMEDOUT ở /auth/sso/login). Chưa chạy lại / chưa verify thêm gì sau thời điểm này.
- PM-1995 không phụ thuộc vai người lập ⇒ kết luận PM-1995 của nhóm C vẫn dùng được. PM-2004: bản chạy trên có đủ bước Tải file + SHA-256 trên bản đã duyệt/ký ngoài (mục SHA-256 bên dưới) nên không phải ghi "chưa verify".
- **37750 (nhóm C, BBXNKL/0796/2026/CC-HN, Dự thảo)** thuộc dữ liệu E2E-261211, đã đưa vào tao-moi.tsv nhóm C2. Trạng thái: **CHỜ DỌN**. Ảnh `nhom-C/anh/don-37750-3-sau-xoa.png` (15:12) cho thấy giao diện về danh sách sau thao tác Xóa, nhưng **chưa SELECT STATUS xác nhận** (mất mạng) ⇒ không coi là đã xóa. Khi có mạng: chạy `nhom-C/xoa-37750.cjs 37750` nếu còn Dự thảo (hoặc xem don-du-lieu.sql), rồi SELECT STATUS và cập nhật báo cáo.

## Dữ liệu mới (tiền tố E2E-261211) — xem 	ao-moi.tsv
| DOC_HEADER_ID | Số BB | Nội dung công việc | Tệp ký ngoài | Trạng thái cuối |
|---|---|---|---|---|
| 37743 | BBXNKL/0795/2026/CC-HN | E2E-261211-C2 PM-2004 | goc-32480.png | Đã hủy |
| 37752 | BBXNKL/0799/2026/CC-HN | E2E-261211-C2 PM-2004 pdf | goc-30835.pdf | Đã hủy |
| 37757 | BBXNKL/0800/2026/CC-HN | E2E-261211-C2 PM-2004 docx | goc-159.docx | Đã duyệt |
Không dùng bản ghi PM-1995 của THUONGTD6. Tệp mẫu lấy từ plans/PM-2004/ac2/.

**Vì sao 3 bản ghi thay vì 1:** lập bản thứ hai bị chặn "Đã có BBXNKL ... còn hiệu lực cho bộ này. Chỉ lập mới khi bản đó Từ chối hoặc Đã hủy" ⇒ tôi hủy từng bản (nút "Hủy văn bản") sau khi tải xong rồi lập bản kế tiếp. Hộp "Hình thức trình ký" chỉ nhận 1 tệp (ký ngoài) ⇒ mỗi đuôi cần 1 bản. Bản 37743 còn đính 3 tệp png/pdf/docx ở lưới "File đính kèm biên bản đã ký".

## Chuỗi giao diện (FE local, ảnh ở nh/)
Lập: c2-01-chon-cct.png, c2-01b-cuoi-form.png, c2-01c-them-dong.png (lưới khối lượng: bắt buộc ≥1 dòng, toast c2-02a-toast.png) → lưu Dự thảo c2-02-sau-luu.png → Chỉnh sửa + đính kèm c2-04-them-dong-file.png, c2-05-da-chon-file.png, c2-06-sau-luu-dinh-kem.png → Gửi duyệt (ký ngoài) c2-11-gui-duyet.png, c2-12-dialog-da-dien.png, c2-13-sau-xac-nhan.png (hiện "Đã duyệt") → danh sách tab Tổng kết nhập hàng > BB xác nhận KL CVHT, menu ba chấm: png-20-ds-bbxnkl.png, png-21-menu-ba-cham.png, png-22-sau-tai.png (+ cùng bộ pdf-*, docx-*). Ảnh c2-11..13 là của lần chạy docx (ghi đè các lần trước, cùng giao diện); hủy: c2-30-huy-vb.png, c2-31-sau-huy.png.
Menu ba chấm có 2 mục: "Tải file", "Hủy văn bản".

## Phản hồi nút "Tải file" (bắt trực tiếp trên trình duyệt)
| Doc | GET | Content-Type | Content-Disposition | Tên tệp FE lưu |
|---|---|---|---|---|
| 37743 | /config-engine/api/business-minutes/37743/render?attachment=true&view=false | image/png;charset=UTF-8 | attachment; filename="goc-32480.png" | Biên bản xác nhận khối lượng công việc hoàn thành BBXNKL_0795_2026_CC-HN.**png** |
| 37752 | .../37752/render... | application/pdf;charset=UTF-8 | filename="goc-30835.pdf" | ...BBXNKL_0799_2026_CC-HN.**pdf** |
| 37757 | .../37757/render... | application/vnd.openxmlformats-officedocument.wordprocessingml.document;charset=UTF-8 | filename="goc-159.docx" | ...BBXNKL_0800_2026_CC-HN.**docx** |
(Đuôi .png trước đây bị FE đặt thành .pdf — đã sửa ở nhánh; bản chạy local đúng đuôi.)

## SELECT
```sql
select h.DOC_HEADER_ID,h.DOC_NO,h.APPROVAL_STATUS,h.SIGN_SUBMIT_MODE,l.LINK_ROLE,f.FILE_ID,f.FILE_NAME,f.FILE_SIZE
from DOC_HEADER h join DOCUMENT_LINK l on l.OBJECT_ID=h.DOC_HEADER_ID join DOCUMENT_FILE f on f.DOCUMENT_ID=l.DOCUMENT_ID
where h.DOC_HEADER_ID in (37743,37752,37757);
```
Kết quả: 37743 DaHuy/EXTERNAL/EXTERNAL_APPROVAL/32820/goc-32480.png/313077; 37752 DaHuy/EXTERNAL/…/32844/goc-30835.pdf/629; 37757 DaDuyet/EXTERNAL/…/32866/goc-159.docx/1292.

## SHA-256 (tệp tải về 	ai-ve/ = tệp gốc đã tải lên) — khớp cả 3
| Đuôi | Byte | SHA-256 |
|---|---|---|
| png | 313077 | 6CF77E8B7CA6975EAB8BC55340393182E542E40924BB28EB79F1144F57E6C6B9 |
| pdf | 629 | 369CFD22F15AC561DB92DA5802B32A5918791FD524E4F6DD1E9AE89F611739E7 |
| docx | 1292 | 415BB0F0408E22C4D87ABF67B26B3ED3C36FCE9471FEE8341BE05F9745B6AE86 |
Các hash này trùng hash tệp gốc plans/PM-2004/ac2/goc-* và trùng bảng của PM-2004/BAO-CAO.md (tải qua API).

## Dọn dữ liệu (AC-3)
don-du-lieu.sql (xoá mềm STATUS=0 cho 37743/37752/37757, ROLLBACK mặc định) — DO LEAD CHẠY, tôi chưa chạy. Phần tệp ở lưới đính kèm chưa truy ra bảng lưu: nêu trong script.

## Ghi chú / giới hạn
- Phạm vi T-223 là PM-2004. Chuỗi ảnh PM-1995 (AC-1 cha) không làm ở việc này: tôi chỉ lập BB mới cho PM-2004, các ảnh pm1995-* ở 
hom-C/anh là của lần dò trước, chưa lưu bản PM-1995.
- FE :4400 bị ai đó khởi động lại 2 lần giữa chừng (lần đầu làm 1 lần lưu thất bại "Http failure 0", đã lưu lại thành công); không ảnh hưởng dữ liệu.
- Hộp ký ngoài cần "Ngày phê duyệt" gõ tay dd/mm/yyyy (11/12/2026).
- Script: c2-lap.cjs, c2-attach.cjs, c2-act.cjs, c2-tai.cjs (dùng DOCID/CONTENT/UPFILE qua biến môi trường).
