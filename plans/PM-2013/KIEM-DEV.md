# PM-2013 — Kiểm DEV chỉ đọc (T-206, 11/12/2026)

Không Lưu, không ghi DB, không commit, không sửa code/script. Bằng chứng PDF: `plans/PM-2013/T-206/`.

| AC | Bước | Kỳ vọng | Thực tế | Bằng chứng | Kết quả |
|---|---|---|---|---|---|
| AC-1 (cấu hình) | SELECT DOC_TYPE_FIELD 32255 (LNK/GOODS/GOODS_SYMBOL) | SOURCE = SELECT GOODS_CODE | `SELECT g.GOODS_CODE VALUE FROM GOODS g WHERE g.GOODS_ID=TO_NUMBER(:GOODS_ID)`, UPDATED_BY `lnk-ky-hieu-goods-code-261211` 10:11:50 11/12; VISIBLE_WHEN `CATEGORY_CODE = 'VT'` | SELECT | Đạt |
| AC-1 (đối chiếu) | Chạy SQL nguồn với GOODS_ID=28 / 25 | = GOODS.GOODS_CODE | 28 → `MRXCAHKD30kVA`; 25 → `TESTPROTO-VT-001` (khớp bảng GOODS) | SELECT | Đạt |
| AC-1 (form) | Form tạo mới LNK Vật tư, chọn hàng, chụp cột Ký hiệu | Ký hiệu = GOODS_CODE | **CHƯA KIỂM ĐƯỢC.** Mở được form tạo mới `/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&goodsGroup=VT` bằng `thuong_test` (Chi cục KV3), nhưng ô Số QĐ giao NV bị khoá và Số hợp đồng không có lựa chọn → không chọn được hàng, cột Ký hiệu chưa hiện. Không có ảnh | — | Chưa có |
| AC-2 (form PNK) | Chụp cột "Mã số (C)" | = GOODS_CODE | **CHƯA KIỂM ĐƯỢC** (cùng lý do; `thuong_test` không xem được phiếu của CC-HN — mở LNK 845 báo "Không tìm thấy chứng từ / không có quyền"). Cấu hình DOC_TYPE_FIELD 34134 đạt: SQL lấy GOODS_CODE theo GOODS_ID | SELECT | Chưa có ảnh |
| AC-2 (bản in PNK) | GET `/config-engine/api/business-minutes/879/render-current-template` | Mã số = GOODS_CODE | PDF 200 OK, cột Mã số = `TESTPROTO-VT-001` (= GOODS_CODE hàng 25). Ghi chú: cột "Tên, nhãn hiệu…" trống ở dòng này (ngoài phạm vi PM-2013) | `T-206/pnk-879.pdf` | **Đạt** |
| AC-2 (bản in LNK) | GET render-current-template phiếu LNK 845 (Vật tư, hàng 25) và 35414 | Ký hiệu = GOODS_CODE | **KHÔNG ĐẠT: cột Ký hiệu TRỐNG** ở cả 845 (PDF đã xem). Nguyên nhân: mẫu in dùng `DOC_TEMPLATE_FIELD` 12424 (DOC_TYPE 386, placeholder `${GOODS_GOODS_SYMBOL}`, `TRANSFORM = OPTION_LABEL(NH_GOODS_SYMBOL_TEXT)`, sửa cuối `lnk-mauin-ky-hieu-261113`). `NH_GOODS_SYMBOL_TEXT` (DOC_FIELD_KEY) có `SOURCE_REF = SELECT :OPTION_VALUE VALUE, UNISTR('\00A0') LABEL FROM GOODS ...` → LABEL luôn là khoảng trắng, không lấy GOODS_CODE. Phiếu đã lưu cũng có `DOC_GRID_ATTR.GOODS_SYMBOL = NULL` (845, 35414) | `T-206/lnk-845.pdf`, `lnk-35414.pdf` | **Không đạt — báo trưởng nhóm, KHÔNG tự sửa** |
| AC-4 | SELECT DOC_TYPE_FIELD 32255, 34134, DOC_TEMPLATE_FIELD 12424 (UPDATED_BY/AT) đầu và cuối lượt | không đổi | Trước = sau: 32255 `lnk-ky-hieu-goods-code-261211` 10:11:50; 34134 `admin_dtnn` 13/11; 12424 `lnk-mauin-ky-hieu-261113` 13/11. Chỉ dùng SELECT + GET render | SELECT | Đạt |

## Đề xuất (cần trưởng nhóm quyết, không tự làm)
- Sửa bản in LNK: đổi `DOC_TEMPLATE_FIELD` 12424 (hoặc `DOC_FIELD_KEY.NH_GOODS_SYMBOL_TEXT`.LABEL) để lấy `g.GOODS_CODE` thay vì NBSP — cần chốt theo hướng nào (đổi nguồn của NH_GOODS_SYMBOL_TEXT sẽ ảnh hưởng mọi mẫu dùng key này; cần rà trước).
- Để chụp ảnh form AC-1/AC-2 cần tài khoản có QĐ giao NV/hợp đồng Vật tư (vd `admin_dtnn` hoặc tài khoản CC-HN) — tôi không đổi tài khoản được vì phiên đăng nhập trình duyệt giữ SSO của `thuong_test`.
