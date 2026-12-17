# A67-rà — Lọc ô Điểm kho 5 loại chứng từ nhập so với luật v82/85

Nguồn: T-316 (THUONGTD8), kiểm lại trên DB DEV 15/12/2026 (read-only). Chỉ đọc, không sửa.

## Nguồn lọc chung
- Ô Điểm kho (`WAREHOUSE_ID`, nguồn SQL, phụ thuộc `DECISION_NO`) của cả 5 loại đều đọc view `V_NH_LOCATION_SOURCE` theo `DOC_NO = :DECISION_NO`, giao với phân quyền kho.
- View lấy `WAREHOUSE_ID/BRANCH_UNIT_ID` ở mọi lưới của chứng từ có số đó, LOẠI dòng `TRANSFER_DIRECTION='DI'` → với QĐ ĐCNB chỉ ăn dòng **Đến** của lưới INTERNAL_TRANSFER.
- Luật v82 R02: "Điều chuyển nội bộ: theo QĐ giao NV — bảng Điểm kho × Tên hàng".

## Bảng Khớp/Lệch

| Loại | DOC_TYPE_ID / DOC_TYPE_FIELD_ID | Lọc LOC_ROLE='KK' | Docs | QĐ giao NV / Công văn / kiểm kê / quyền kho | ĐCNB |
|---|---|---|---|---|---|
| LNK Lệnh nhập kho | 386 / 32242 | Có | docs/business lenh-nhap-kho.md:85 | Khớp | **Lệch** — lấy dòng Đến của QĐ ĐCNB, không theo bảng QĐ giao NV |
| BKCH Bảng kê cân hàng | 400 / 32688 | Có (chọn đến Lô) | bang-ke-can-hang.md:76 | Khớp | **Lệch** (như trên) |
| BBĐC Biên bản đối chiếu | 281 / 34469 | Không | bien-ban-doi-chieu.md:108 | Khớp | **Lệch** (như trên) |
| BBGN Biên bản giao nhận | 403 / 27675 | Không (đến Lô) | bien-ban-giao-nhan.md:87 | Khớp | **Lệch** (như trên) |
| KLCVHT (BBXNKL nhập) | 306 / 5484 | Không | bien-ban-xac-nhan-klcvht.md:93 | Khớp | **Lệch** (như trên) |

Kiểm lại (DEV): cả 5 `SOURCE_REF` chứa `V_NH_LOCATION_SOURCE`; chỉ 32242, 32688 chứa `'KK'`; DDL view có điều kiện `FIELD_KEY='TRANSFER_DIRECTION' AND VALUE='DI'`.

## Xử lý
- Lệch ĐCNB: **ghi nhận, KHÔNG sửa** — đầu vào D48 (chờ BA chốt).
- [Inference] Khác biệt có lọc 'KK' hay không giữa các loại chưa đối chiếu được với docs vì docs không nêu; ghi để BA xem cùng D48.
- D14 (BKCH lọc theo hợp đồng) giữ nhánh NHAP_DCNB/NHAP_DCGCC lọc như cũ — tức vẫn theo view hiện tại, chịu cùng lệch ĐCNB nêu trên cho tới khi D48 xong.
