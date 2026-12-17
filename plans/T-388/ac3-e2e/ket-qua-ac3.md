# T-405 AC-3 — E2E local: form PNK bỏ ô Nợ/Có, PXK/PHH vẫn còn (16/12/2026)

- Môi trường: FE local `http://localhost:4400` (`npm run start:dtnn`, proxy về DEV), DB DEV. Tài khoản `DTNN_ADMIN_USER` (không ghi mật khẩu).
- Trước khi kiểm: `PUT /category/api/doc-type/refresh-cache` (category DEV, BE đang dùng) → **200**. Không chạy BE local (config-engine không giữ cache DOC_TYPE_FIELD riêng cho bài này; form lấy cấu hình qua category).
- Script D12 đã chạy thật trên DEV (LEAD, 16:37). SELECT DEV lúc kiểm: PNK DEBIT/CREDIT_ACCOUNT STATUS=0 (UPDATED_BY=nhap-hang-261216-d12-pnk-bo-no-co); PXK, PHH STATUS=1.
- Kịch bản: `t405ac3.cjs` (chạy qua harness `dev.cjs`, chặn mọi request ghi qua giao diện — BLOCKED = []). Dò nhãn ô "Nợ"/"Có" + input placeholder "Tài khoản Nợ/Có" trong DOM, ở cả `mode=view` và `mode=edit`.
- Không tạo chứng từ mới trên DEV.

| Phiếu | Mô tả | view | edit | Kết quả |
|---|---|---|---|---|
| PNK/11348/2026/CC-HN (#38118) | PNK mới (15/12), Dự thảo | không có ô Nợ/Có | không có ô Nợ/Có | **ĐẠT** |
| PNK/11344/2026/CC-HN (#37877) | PNK cũ, DOC_ATTR Nợ=1561 / Có=3311 | không có ô Nợ/Có | không có ô Nợ/Có | **ĐẠT** |
| PXK/2784/2026/CC-HN (#37912) | PXK đã duyệt | còn ô Nợ, Có | còn ô Nợ, Có | **ĐẠT** |
| PHH/0645/2026/CC-HN (#36751) | PHH dự thảo | còn ô Nợ, Có | còn ô Nợ, Có (input "Tài khoản Nợ/Có") | **ĐẠT** |

Ảnh: `t405-ac3-<loại>-<id>-<mode>.png` cùng thư mục.
Ghi chú: phiếu cũ 37877 vẫn giữ giá trị Nợ/Có trong DOC_ATTR (script không xoá dữ liệu) — chỉ ẩn trên form.
