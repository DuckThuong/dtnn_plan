# E2E-261211 nhóm C3 — T-219: PM-1995 + PM-2004 (BBXNKL mới, FE local :4400, BE DEV)

Tài khoản admin_dtnn, FE local nhánh `thuongtd6/feat/update-qlnh` (có 4a77aa12), QĐ 891/QĐ-CC-HN (treeRoot 21813). Không commit, không đổi Jira, không sửa code, không mật khẩu trong bằng chứng. Script: `c3.cjs` (create/edit/attach/submit/tai/huy/xem). Ảnh: `anh/<tag>-*.png`.

## Kết luận
| Issue | Kết luận |
|---|---|
| PM-1995 | **KHÔNG ĐẠT ở bản đã lưu (sửa)**; đạt khi lập mới |
| PM-2004 | **ĐẠT** .png/.pdf/.docx: đúng đuôi, SHA-256 tải về = SHA-256 tệp gốc |

## PM-1995 — Chức vụ Bên A theo Họ tên
- Lập mới 37761/37762 chọn Họ tên "T123 Duyệt": form tự điền Chức vụ "Phó Chi cục trưởng", lưu DB `PARTY_A_REP_POSITION`=Phó Chi cục trưởng → **đạt**.
- Sửa bản đã lưu 37760 (tạo với "T175 Chi cục trưởng" → Chức vụ "Chi cục trưởng"), Chỉnh sửa đổi Họ tên sang "T123 Duyệt":
  - FE đổi đúng: Chức vụ hiện "Phó Chi cục trưởng"; PUT `/business-minutes/update` body có `PARTY_A_REP_NAME=T123 Duyệt`, `PARTY_A_REP_POSITION=Phó Chi cục trưởng`, trả 200.
  - **DB sau lưu**: NAME=T123 Duyệt (UPDATED_AT 15:22:47) nhưng POSITION vẫn **Chi cục trưởng** (UPDATED_AT null); mở Xem lại hiện "T123 Duyệt | Chi cục trưởng" (ảnh `c3a-08-xem-lai.png`).
- Nguyên nhân [Inference từ đọc mã, chưa chạy debug]: ô PARTY_A_REP_POSITION cấu hình `READONLY_WHEN=ALWAYS` + `DEFAULT_EXPR=SOURCE_VALUE()`; BE `DocFieldPolicyService.dropIfReadonly` (:161-165) bỏ giá trị client gửi cho ô loại này ("bản đã lưu giữ nguyên") nên Chức vụ không được ghi khi sửa. Lập mới được tính lại từ nguồn nên đúng. Không sửa code theo AC-4.
- Bằng chứng: `anh/c3a-02-chon-ho-ten.png`, `c3a-03-sau-luu.png`, `c3a-05-sua-truoc.png`, `c3a-06-sau-chon.png`, `c3a-07-sau-luu.png`, `c3a-08-xem-lai.png`.

SELECT:
```sql
select DOC_HEADER_ID, FIELD_KEY, "VALUE", UPDATED_AT from DOC_ATTR
where DOC_HEADER_ID in (37760,37761,37762) and FIELD_KEY in ('PARTY_A_REP_NAME','PARTY_A_REP_POSITION');
```
37760: Họ tên T123 Duyệt / Chức vụ Chi cục trưởng (sai). 37761, 37762: T123 Duyệt / Phó Chi cục trưởng (đúng).

## PM-2004 — Tải file (⋮ ở tab Tổng kết nhập hàng > BB xác nhận KL CVHT)
Mỗi BB: lập → Lưu → Chỉnh sửa, đính kèm png/pdf/docx ở lưới "File đính kèm" (DOC_GRID_ATTR ATTACHMENT đủ 3 tệp) → Gửi duyệt (ký ngoài, 1 tệp) → Đã duyệt → Tải file. Hộp ký ngoài chỉ nhận 1 tệp, và 1 bộ chỉ có 1 BB còn hiệu lực ⇒ hủy bản trước rồi lập bản kế.
| Đuôi | BB (ID) | Content-Type | Tên FE lưu | Byte | SHA-256 tải về = tệp gốc |
|---|---|---|---|---|---|
| png | 0801 (37760) | image/png | …BBXNKL_0801_2026_CC-HN.png | 70 | C414CD0E…CE77 (khớp) |
| pdf | 0802 (37761) | application/pdf | …BBXNKL_0802_2026_CC-HN.pdf | 629 | 369CFD22…39E7 (khớp) |
| docx | 0804 (37762) | …wordprocessingml.document | …BBXNKL_0804_2026_CC-HN.docx | 1292 | 415BB0F0…AE86 (khớp) |
SHA-256 đầy đủ: png c414cd0e204de974f73753c7e28d7638e7b3691bb8b1a2bab6b25bb7fed7ce77; pdf 369cfd22f15ac561db92da5802b32a5918791fd524e4f6dd1e9ae89f611739e7; docx 415bb0f0408e22c4d87abf67b26b3ed3c36fce9471fee8341be05f9745b6ae86. Ảnh: `anh/c3png|c3pdf|c3docx-40-danh-sach / 41-menu-ba-cham / 42-sau-tai.png`; tệp: `tai-ve/`.
Ghi chú: tệp ký ngoài PDF mẫu 193 byte bị BE từ chối 400 ("không phải văn bản PDF hợp lệ"), đã thay bằng tệp 629 byte của PM-2004 (nhóm C2) rồi gửi duyệt được. 0803 bị bản tạo lỗi 400 nuốt số (create bị chặn vì bản 37761 còn hiệu lực), không tạo bản ghi.

SELECT trạng thái: 37760 DaHuy / EXTERNAL_APPROVAL e2e-261211-c.png (FILE 32876); 37761 DaHuy / …pdf (32880); 37762 **DaDuyet** / …docx (32881), SIGN_SUBMIT_MODE=EXTERNAL.

## Dữ liệu tạo mới và dọn (AC-3)
- `tao-moi.tsv`: 37760, 37761, 37762 + DOCUMENT 32861, 32865, 32866 (FILE 32876, 32880, 32881) + các tệp đính kèm upload ở lưới.
- `don-du-lieu.sql`: xoá mềm STATUS=0 cho 3 BB, ROLLBACK mặc định — **LEAD chạy trên DEV, tôi chưa chạy**. 37762 còn Đã duyệt (không có nút Xóa trên GUI).
- FE :4400 do tôi khởi động lại (tiến trình `npm run start:dtnn`, pid trong `ng4400.pid`).
