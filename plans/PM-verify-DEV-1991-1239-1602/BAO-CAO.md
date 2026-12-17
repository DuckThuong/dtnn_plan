# T-195 — Verify trên DEV: PM-1991 · PM-1239 · PM-1602 (chỉ đọc) — 11/12/2026

DEV: http://10.15.24.72:8095 · DB DEV `dtnn_business` (chỉ SELECT). Chi tiết từng issue: `PM-1991.md` (T-199), `PM-1239-PM-1602.md` (T-200). Tệp này là bản tổng hợp + phần bổ sung PNK 37391 / PNK lập sau 10/12.

## Kết luận

| Issue | Kết luận DEV | Ghi chú ngắn |
|---|---|---|
| PM-1991 — BBGN mọi luồng LT/Muối (+VT) | **Đạt** | Quét lại vòng 2: 60/62 cây có node "BB giao nhận" (2 cây còn lại là bản ghi Chưa thực hiện, cây thu gọn), đứng sau KNCL sau nhập kho, trước BB đối chiếu; tab Tổng kết có BBGN ở cả 13 tổ hợp LT(5)/Muối(5)/VT(3) |
| PM-1239 — TBGH nhánh đã Kết thúc chỉ Xem/Xóa | **Đạt** | Bản Dự thảo TBNH 37471 (nhánh đã Kết thúc): chỉ còn Xóa; đối chứng 37470 (chưa Kết thúc): đủ Lưu nháp/Gửi |
| PM-1602 — PNK ĐCNB 1 cột đơn giá từ PXK Đã duyệt | **Đạt với chứng từ lập sau 10/12; dữ liệu cũ (37391, 37511) còn sai Thành tiền** | Cấu hình đúng, PNK lập sau script tính đúng; 2 PNK lưu trước script còn AMOUNT theo giá cũ → cần vá dữ liệu |

## AC-2 — Commit và bản DEV

| Commit | Nội dung | Có trên origin/main |
|---|---|---|
| BE `716953aa3` (10/12 14:21) | PM-1239 T-137 TBNH nhánh Kết thúc chỉ Xem/Xóa | **Có** (`git branch -r --contains` → origin/main) |
| BE `f00bbb5a0` (10/12 17:49) | Lô 10/12: BBGN mọi luồng, nhánh kiểm kê, mẫu in BBGN | **Có** |
| FE `68faca9b` (10/12 17:49) | process-tree: BBGN mọi hình thức LT/Muối | **Có** |

origin/main hiện tại: BE `54ec8b2fc`, FE `66169b65` (11/12 ~10:30).

Bản DEV đang chạy: **không xác định được commit cụ thể** — DEV không mở endpoint phiên bản (`/assets/version.json`, `/config-engine/actuator/info` đều trả về trang index của SPA). Bằng chứng gián tiếp:
- PM-1239: API render trả `readOnlyRecord=true` cho TBNH Dự thảo 37471 thuộc nhánh đã Kết thúc → hành vi này chỉ có từ `716953aa3`.
- PM-1991: flow-definition DEV có node BBGN ở NHAP_LTM_DTHAU v56, TTIEP v41, DCNB v50, KHAC v40, CLKK_DK v49, DCGCC v25; VT DTHAU v43 / DCNB v29 / KHAC v43 → cấu hình lô 10/12 đã chạy.
- PM-1602: DOC_TYPE_FIELD PNK cập nhật 10/12 14:42 bởi `nhap-hang-261210-pnk-dcnb-don-gia`.

## PM-1991 — Đạt
Báo cáo đầy đủ (vòng 2): `../PM-1991-v2/PM-1991.md`. Ảnh: `../PM-1991-v2/anh/` (`tree-<hàng>-<hình thức>-<n>.png`, `tk-<hàng>-<hình thức>.png`); dữ liệu quét: `scan-LT|MUOI|VT.json`, `sum.txt`.
**Ảnh ở `anh/PM-1991/` (vòng 1) bị gắn nhãn lệch, KHÔNG dùng làm bằng chứng.** Lý do: script vòng 1 truyền `method=NHAP_DCGCC/NHAP_CLKK_CUC` lên URL, giao diện không có các chip này nên lùi về chip "Nhập theo kế hoạch".

- Giao diện DEV có 5 chip Hình thức cho LT/Muối và 3 chip cho VT. ĐCGCC nằm trong chip "Điều chuyển nội bộ" (QĐ điều chuyển giữa các Chi cục 389/QĐ-CDTNN của LT; 385, 315/QĐ-DTNN của Muối). CLKK_CUC nằm trong chip "Nhập chênh lệch kiểm kê" (QĐ kiểm kê từ Cục). Mọi cây đã sinh bước đều có BBGN.
- Script vòng 2 đọc lại chip đang chọn trên từng trang: 88/88 điểm khớp tên tệp. Tôi đã tự xem `tree-MUOI-NHAP_KHAC-0.png`: BB giao nhận ở bước 11, sau "KNCL sau khi nhập kho", trước "BB đối chiếu".
- Lưu ý ngoài phạm vi PM-1991, nên báo BA/SA: ở LT (Kế hoạch / Mua trực tiếp / ĐCNB / Khác), nút "KNCL sau khi nhập kho" hiện 2 lần. Nút thứ 2 là nhóm độ kín (`grp_KTCL_SAU2`) nhưng `treeLabel` trùng tên với nút 1. Chưa xác nhận được nút này có ẩn với LT không phải Gạo không. Ở LT·CLKK_DK trên DEV không có nút 2, trong khi BPMN trong repo có. Hướng xử lý: đặt nhãn "KNCL sau khi nhập kho (độ kín)", kiểm điều kiện hiện theo tên hàng, đối chiếu bản BPMN đã deploy với repo.

## PM-1239 — Đạt
Xem `PM-1239-PM-1602.md` §1. Ảnh chính:
- `anh/PM-1239/DTNN_CHICUC3-tbnh-37471-du-thao-edit-cuoi.png` (nhánh 03/QĐ-CC-KV3 đã Kết thúc 10/12 13:29 → chỉ còn nút Xóa)
- `anh/PM-1239/tbnh-37470-du-thao-chua-ket-thuc-edit-cuoi.png` (đối chứng: nhánh chưa Kết thúc → có Hủy/Lưu nháp/Gửi thông báo)

Còn lại (không ảnh hưởng kết luận): chưa mở menu thao tác ở màn danh sách, mới kiểm ở màn chi tiết và cờ API. Chặn ghi ở API (Sửa/Gửi) mới xác nhận qua mã và test BE (`DocBranchActionGuardTest`), chưa gọi thật vì brief yêu cầu chỉ đọc.

## PM-1602 — Cấu hình đạt, dữ liệu cũ chưa đạt

### Cấu hình (DOC_TYPE_FIELD PNK/GOODS) — đạt
`TRANSFER_PRICE` bị ẩn (`VISIBLE_WHEN=FALSE`); `UNIT_PRICE` "Đơn giá (3)" sửa được khi NHAP_DCNB/NHAP_DCGCC, nguồn chọn là PXK `APPROVAL_STATUS='DaDuyet'` khớp hàng; `AMOUNT = ROUND(ACTUAL_QTY × UNIT_PRICE)`. Màn xem 37511 chỉ còn 1 cột đơn giá (`anh/PM-1602/luoi-pnk-37511-view-2.png`).

### Dữ liệu — SELECT DOC_GRID_ATTR (GRID_KEY=GOODS, dòng 1)

| PNK | Trạng thái | Lập / sửa cuối | Thực nhập | UNIT_PRICE | TRANSFER_PRICE | AMOUNT | Đúng (SL × UNIT_PRICE) |
|---|---|---|---|---|---|---|---|
| 37391 PNK/0004/2026/CC-KV3 | Đã hủy | 08/12 11:27 / 08/12 16:15 | 5.000 | 9.500 | 10.000 | 50.000.000 | 47.500.000 ✗ |
| 37511 PNK/0007/2026/CC-KV3 | Đã duyệt | 09/12 18:15 / 09/12 18:16 | 5.000 | 9.500 | 10.000 | 50.000.000 | 47.500.000 ✗ |
| 37580 PNK/11332/2026/CC-HN | Đã duyệt | 10/12 19:51 / 10/12 20:13 | 3 | 25.000 | (không có) | 75.000 | 75.000 ✓ |
| 37581 PNK/11333/2026/CC-HN | Dự thảo, đã xóa mềm | 10/12 19:57 / 19:58 | 3 | 25.000 | (không có) | 75.000 | 75.000 ✓ |

**Kết luận về bản in 37391 (ghi chú của trưởng nhóm):** Thành tiền 50.000.000 = 5.000 × 10.000 (TRANSFER_PRICE). Đây là **dữ liệu cũ**: lưu ngày 08/12, trước script cấu hình 10/12 14:42. Bản in chỉ đọc AMOUNT đã lưu, không tính lại. 37511 cũng vậy (lưu ngày 09/12). Cả 2 PNK ĐCNB lập sau script (37580, 37581) đều không lưu TRANSFER_PRICE và AMOUNT = SL × UNIT_PRICE → **logic hiện tại không còn lỗi**.

Form thêm mới PNK, Muối · ĐCNB, nhánh 03/QĐ-CC-KV3, không lưu (`anh/bosung/pnk-dcnb-them-moi-03QD-luoi.png`, `pnk-dcnb-them-moi-ds-don-gia.png`):
- Lưới "Chi tiết hàng hóa" chỉ có 1 cột **Đơn giá (3)** (bắt buộc, kiểu chọn) và cột **Thành tiền (4)**. Không còn cột "Đơn giá theo phiếu xuất", đạt ý "bỏ trường đơn giá theo phiếu xuất".
- Danh sách chọn Đơn giá hiện "Không có dữ liệu", vì dòng hàng chưa có hàng hóa (chưa chọn Lệnh/hàng). Vì vậy tôi **chưa chứng minh được qua giao diện** rằng danh sách lấy giá từ PXK điều chuyển Đã duyệt. Phần này hiện chỉ dựa vào cấu hình DOC_TYPE_FIELD ở trên.

[Unverified] Tôi chưa đối chiếu đơn giá 25.000 của 37580 với PXK điều chuyển Đã duyệt của cùng chuỗi QĐ.

### Nguyên nhân · phần thiếu · hướng xử lý
- Nguyên nhân: script `update-nhap-hang-261210-pnk-dcnb-don-gia` chỉ đổi cấu hình, không vá AMOUNT của PNK ĐCNB/ĐCGCC đã lưu trước đó.
- Thiếu:
  1. Script vá dữ liệu `AMOUNT = ROUND(ACTUAL_QTY × UNIT_PRICE)` cho PNK NHAP_DCNB/NHAP_DCGCC có TRANSFER_PRICE ≠ UNIT_PRICE (hiện có 37391 và 37511), có bước ROLLBACK. BA cần quyết có được sửa số liệu bản Đã duyệt/Đã hủy không.
  2. Script trong repo khác cấu hình đang chạy trên DEV. Repo đổi nhãn TRANSFER_PRICE và ẩn UNIT_PRICE; DEV làm ngược lại (hiện UNIT_PRICE, ẩn TRANSFER_PRICE). Cần đồng bộ trước khi chạy lên SIT/PROD.
- Phần việc: Dev viết script vá và sửa script repo cho khớp DEV; BA chốt việc vá chứng từ Đã duyệt. Đề xuất giao cho team đang làm PM-1944/PM-2012 (cùng phạm vi đơn giá ĐCNB).

## AC-4 — Không ghi DEV, không lộ mật khẩu
- Playwright `page.route` chặn các request ghi. Script PM-1991 (`lib.cjs`) chặn mọi phương thức khác GET/HEAD/OPTIONS, chỉ cho qua POST tra cứu (`search|list|page|tree|route|query`) và đăng nhập Keycloak. Script bổ sung PM-1602 (`shot2.cjs`, tài khoản `thuong_test`) chặn URL chứa `create|update|delete|save|send|submit|approve|draft`. Bộ lọc này lỏng hơn, nhưng tài khoản `thuong_test` không tạo hay sửa DOC_HEADER nào sau 10:18.
- SELECT trước/sau: DOCUMENT 31949 → 31970, DOC_HEADER 30930 → 30946, DOC_TYPE 194 → 194, DOC_SIGNATURE 25600 → 25608. Mốc trước là 10:22:12, mốc sau là 11:11:09, tôi kiểm lại lúc 11:12:54 thì số không đổi. DOC_TYPE (cấu hình) không đổi. Các bản ghi tạo thêm là của người dùng khác (qa9.hn.cct, bm26_test7_tdk, phamvanthu…).
- **Đính chính bản trước:** bản trước ghi "`admin_dtnn` không tạo hay sửa bản ghi nào" là **sai**. SELECT theo `UPDATED_BY` (từ 10:18) cho thấy `admin_dtnn` đã tạo/sửa 3 PNK NHAP_DTHAU của CC-HN:
  - 37691 PNK/11337: tạo 10:51:44, sửa 10:53:07
  - 36214 PNK/2388: sửa 10:53:32
  - 37227 PNK/2433: sửa 10:55:09

  [Inference] Tôi không quy 3 bản ghi này cho việc kiểm tra này, vì: (a) script PM-1991 chặn mọi request ghi; (b) các script PM-1991/PM-1602 không mở PNK NHAP_DTHAU của CC-HN; (c) PNK 37691 được tạo trước lần mở trình duyệt đầu tiên của T-199 (khoảng 10:52:40). Tôi **không xác định được** phiên nào đã sửa (cùng tài khoản admin dùng chung với nhóm khác). Cần hỏi nhóm đang kiểm PM-2012 hoặc nhóm khác để xác nhận.
- Phần bổ sung 37391/37580 chỉ dùng SELECT.
- Đã quét thư mục bằng chứng: không có giá trị mật khẩu. Script chỉ đọc tên biến `*_PASSWORD` trong bi-mat.env khi chạy.
