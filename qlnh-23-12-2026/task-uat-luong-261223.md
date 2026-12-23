| # | Task (chị Lương báo UAT 23/12) | Docs yêu cầu | FE sửa | BE / Mẫu in / DB sửa |
|---|---|---|---|---|
| 1 | Bản in PNK 38736 + BKCH in sẵn tên ở chân ký khi ký ngoài / chưa ký | `phieu-nhap-kho.md:214`: ký ngoài chỉ in chức danh; ký trong HT chỉ ô đã ký số mới in tên (trừ Người giao hàng, Người lập). BKCH `bang-ke-can-hang.md:164` | — | Điền tên chân ký chỉ khi đã ký số; ký ngoài để trống |
| 2 | Số tiền xuống dòng (Đơn giá, Thành tiền) | — | — | Mẫu in: nới cột số, sửa chung mọi chứng từ, đủ DEV/SIT/UAT (đang làm ở `MAUIN-COT-SO-261223`). Trả lời chị: sửa chung |
| 3 | Chân ký "Phòng TCKT" → "Phòng Tài chính – Kế toán" | Anh đã chốt chữ | — | DB: đổi nhãn chân ký như LXK + sửa mẫu in |
| 4 | Mùa vụ hiện "0" trong tên hàng PNK 38736 | `phieu-nhap-kho.md:39`: mùa vụ hiện tên theo danh mục CROPSEASON | — | Data UAT: `SYNC_CONTRACT_GOODS.CROP_SEASON` của HĐ `HD2600391208_2612081430` về mã có trong `AP_DOMAIN` (code in nguyên mã khi tra không ra: `DocListGoodsNames.java:242`). Chưa kiểm UAT (VPN rớt) |
| 5 | Bản in BBGN thiếu tên khu vực ("…khu vực ☐ 02 bản") | — | — | Mẫu in BBGN: tìm nguồn tên khu vực (nghi liên quan PM-2540 đổi tên Chi cục) |
| 6 | Bản in PNK chọn sai LNK (LNK/0002 ngày ký 23/12 > ngày nhập 22/12) | BA vòng 105 R01: LNK Đã duyệt, ngày ký lệnh ≤ ngày nhập kho | — | Lọc LNK theo điều kiện (chưa đối chiếu code) |
| 7 | Bản in PNK dòng "Nhập tại kho" vỡ bố cục ("Địa điểm" chen giữa tên lô) | Mẫu PNK: "Nhập tại kho (ngăn kho): <ngăn - lô>", bên phải "Địa điểm: …" | — | Mẫu in PNK |
| 8 | Chờ chốt | ĐVT Kg/Tấn hợp đồng (hướng A/B) + chỉ chị cách sửa tay; 3 điểm hỏi (ĐVT/mã hàng, ngày giao 24/12 tương lai, dòng Chứng từ kèm theo). BBBGHSO 38740 kg/mẫu – tấn: đúng md, không sửa | — | — |
