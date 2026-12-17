# PM-2013 — Ký hiệu LNK / Mã số PNK vật tư lấy theo GOODS_CODE (T-204, 11/12/2026)

Phạm vi: kiểm DEV chỉ đọc + rà mọi chỗ còn dùng `GOODS.SYMBOL`. KHÔNG ghi DEV, KHÔNG commit, KHÔNG sửa `update-lnk-ky-hieu-goods-code-261211.sql`.
Theo chốt của trưởng nhóm: script mới **không chạy trên DEV** — nộp kèm báo cáo, trưởng nhóm trình chạy cùng đợt PM-2012 rồi tự in lại LNK 845.

Chi tiết từng phần: `KIEM-DEV.md` (kiểm DEV, T-206), `RA-SYMBOL.md` (bảng rà, T-207). Bằng chứng: `T-206/*.pdf`, `T-204/shots/*.png`.

## 1. Kết quả theo AC

| AC | Kiểm | Kết quả | Bằng chứng |
|---|---|---|---|
| AC-1 cấu hình | `DOC_TYPE_FIELD` 32255 (LNK/GOODS/GOODS_SYMBOL) SOURCE_REF = `SELECT g.GOODS_CODE VALUE FROM GOODS g WHERE g.GOODS_ID=TO_NUMBER(:GOODS_ID)`, UPDATED_BY `lnk-ky-hieu-goods-code-261211` 10:11:50 | Đạt | SELECT (KIEM-DEV.md dòng AC-1) |
| AC-1 SELECT nguồn với GOODS_ID thật | Chạy câu nguồn 32255: GOODS_ID 28 → `MRXCAHKD30kVA`; 25 → `TESTPROTO-VT-001` — trùng `GOODS.GOODS_CODE` | Đạt | SELECT |
| AC-1 ảnh form tạo mới (chọn hàng) | Đăng nhập **quản trị** (chỉ đọc, chặn request ghi ở route — 0 request bị chặn vì không thao tác ghi), mở `/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&goodsGroup=VT`, chọn Vật tư: **Số QĐ giao NV nhập hàng bị khoá, Số hợp đồng "Không có dữ liệu"** → không chọn được hàng, cột Ký hiệu chưa hiện | **Không chụp được** — thay bằng SELECT nguồn ở dòng trên (theo phương án dự phòng trưởng nhóm chốt) | `T-204/shots/s2-lnk-vt.png`, `s3-HD.png` |
| AC-2 form PNK | Quản trị mở PNK 879 / LNK 845 (CC-HN) qua cây tiến trình: API trả **400 "Bạn không có quyền đối với chứng từ hoặc dòng dữ liệu này"** (`GET /config-engine/api/business-minutes/879`) — quản trị không có phân quyền dữ liệu CC-HN | **Không chụp được form**; cấu hình `DOC_TYPE_FIELD` 34134 (PNK Mã số) lấy GOODS_CODE theo GOODS_ID — Đạt | `T-204/shots/form-pnk-879.png` |
| AC-2 bản in PNK (mẫu hiện tại) | `GET /config-engine/api/business-minutes/879/render-current-template` qua `dev-get-file.js`: cột **Mã số = `TESTPROTO-VT-001`** (= GOODS_CODE hàng 25) | **Đạt** | `T-206/pnk-879.pdf` |
| AC-2 bản in LNK | Render LNK 845: cột **Ký hiệu TRỐNG** (cả 35414). Nguyên nhân: `DOC_TEMPLATE_FIELD` 12424 (`${GOODS_GOODS_SYMBOL}`, `OPTION_LABEL(NH_GOODS_SYMBOL_TEXT)`); `DOC_FIELD_KEY.NH_GOODS_SYMBOL_TEXT` trả LABEL = `UNISTR('\00A0')` từ 02/12 (`song-xuan-drop-cot-261202`) | **CHỜ CHẠY SCRIPT** `update-nhap-hang-261211-goods-symbol-code.sql` — trưởng nhóm in lại LNK 845 sau khi chạy | `T-206/lnk-845.pdf`, `lnk-35414.pdf` |
| AC-3 | Bảng rà ở mục 2; 1 chỗ cần sửa mới có script + ROLLBACK, chạy thử không lỗi | Đạt (chạy thử cú pháp; chưa chạy thật theo chốt) | mục 3 |
| AC-4 | Chỉ SELECT + GET render + mở form không Lưu; trước = sau cho 32255 / 34134 / 12424 / NH_GOODS_SYMBOL_TEXT (KIEM-DEV.md, RA-SYMBOL.md). Không commit (`git status`: 2 tệp script mới ở trạng thái `??`). Không đổi code Java/TS → không cần test | Đạt | SELECT, git status |

## 2. Bảng rà chỗ còn dùng SYMBOL (tóm tắt — đầy đủ ở `RA-SYMBOL.md`)

`GOODS.SYMBOL` đã bỏ (`USER_TAB_COLUMNS` 0 dòng). `REGULATION_TYPES.SYMBOL`, `DOC_TYPE.SYMBOL`, FE `RegulationType.symbol` là cột khác — ngoài phạm vi.

| Chỗ | Hiện trạng | Xử lý |
|---|---|---|
| `DOC_TYPE_FIELD` 32255 LNK/GOODS/GOODS_SYMBOL | Đã lấy GOODS_CODE | Đã sửa bằng `update-lnk-ky-hieu-goods-code-261211.sql` — không đụng |
| `DOC_TEMPLATE_FIELD` 12424 LNK `GOODS_GOODS_SYMBOL` → `DOC_FIELD_KEY` NH_GOODS_SYMBOL_TEXT | Trả NBSP → bản in Ký hiệu trống | **SỬA**: `update-nhap-hang-261211-goods-symbol-code.sql` (+ROLLBACK), LABEL = `g.GOODS_CODE` |
| `DOC_TEMPLATE_FIELD` 14158 LNK `GOODS_GOODS_CODE` → NH_LNK_GOODS_SYMBOL_SUFFIX | Trả NBSP (hậu tố sau tên hàng) | Không sửa — đổi sẽ in mã hàng sau tên hàng, cần BA chốt |
| `DOC_TYPE_FIELD` BBLM_VT/GOODS 5182, BBLM/VT_SAMPLING_GOODS 23180, BBBGM/SAMPLE_GOODS 19759, BBBGM_VT/GOODS 4533; template 15074, 9222 | Ô nhập tay / đọc giá trị đã lưu trong `DOC_GRID_ATTR`, không đọc GOODS | Không sửa (tự điền GOODS_CODE là đổi hành vi — cần BA) |
| View `V_NH_GOODS_SOURCE.GOODS_SYMBOL`, `V_LNK_HANG_HD.SYMBOL` | `CAST(NULL ...)`, không nơi nào tiêu thụ | Không sửa |
| Data API 1190/1351/1359/1368/1372 | Đọc `DOC_GRID_ATTR` | Không sửa |
| Data API 2199 `/partner/goods` | `SYMBOL` = NULL cố định | Không sửa — hợp đồng API Liên danh, SA/BA quyết |
| Báo cáo / NTF_TEMPLATE / DOC_CONTENT | 0 dòng | — |
| Code BE / FE | Không có chỗ đọc `Goods.symbol` | Không sửa |
| Mẫu in .docx (MinIO) | Chưa mở được tệp mẫu; đã kiểm qua bản render LNK/PNK ở mục 1 | — |
| docs/business `lenh-nhap-kho.md:109,172` | LNK có cột "Ký hiệu" chỉ cho vật tư — không mâu thuẫn GOODS_CODE | Ghi nhận, không đổi |

## 3. Script mới (CHƯA chạy DEV — chờ trưởng nhóm trình chạy cùng đợt PM-2012)

Thư mục `code/backend/config-engine-service/src/main/resources/db/`:

| Tệp | SHA-256 (12) | Chạy thử `run-dev-sql.js` (không --execute) |
|---|---|---|
| `update-nhap-hang-261211-goods-symbol-code.sql` | `59b16d743fec` | 1 khối PL/SQL, "CHẠY THỬ — chưa kết nối DB", exit 0 |
| `update-nhap-hang-261211-goods-symbol-code-ROLLBACK.sql` | `82167a135b35` | 1 khối PL/SQL, exit 0 |

- Khoá theo `DOC_FIELD_KEY.FIELD_KEY = 'NH_GOODS_SYMBOL_TEXT'` (không phải DOC_TYPE_FIELD vì ô in đi qua khoá này; chỉ LNK dùng). Chạy lại an toàn: đã là GOODS_CODE thì bỏ qua; câu nguồn lạ / số dòng lệch thì RAISE.
- ROLLBACK chỉ đụng dòng mang UPDATED_BY `nhap-hang-goods-symbol-code-261211`, trả về bản NBSP cũ.
- Sau khi chạy: `PUT /category/api/doc-type/refresh-cache`, in lại LNK 845 (`render-current-template`) — kỳ vọng cột Ký hiệu = `TESTPROTO-VT-001`.
- Lưu ý: run-dev-sql.js cảnh báo khối PL/SQL có COMMIT bên trong (chủ ý, theo mẫu các script 261211 khác).

## 4. Việc còn mở
- Ảnh form chọn hàng LNK / form PNK: cần tài khoản thuộc CC-HN có QĐ giao NV + hợp đồng Vật tư (quản trị bị chặn phân quyền dữ liệu, `thuong_test` thuộc KV3).
- NH_LNK_GOODS_SYMBOL_SUFFIX (placeholder GOODS_GOODS_CODE): chờ BA.
- SELECT kiểm lại khi DEV kết nối lại (11/12, sau khi lập báo cáo) — khớp số liệu trước: 32255 `lnk-ky-hieu-goods-code-261211` 11/12 10:11:50; 34134 `admin_dtnn` 13/11 15:54:53; 12424 `lnk-mauin-ky-hieu-261113` 13/11 14:14:15; `NH_GOODS_SYMBOL_TEXT` `song-xuan-drop-cot-261202` 02/12 13:35:11 (script mới chưa chạy). Nguồn 32255: GOODS_ID 28 → `MRXCAHKD30kVA`, 25 → `TESTPROTO-VT-001` = GOODS.GOODS_CODE. SHA-256 và chạy thử 2 script kiểm lại: `59b16d743fec` / `82167a135b35`, exit 0.

## 5. Công cụ đã dùng (chỉ đọc)
`plans/PM-2013/T-204/tools/admin-view.js` — đăng nhập quản trị bằng `DTNN_ADMIN_USER`/`DTNN_ADMIN_PASSWORD` của phòng (không in giá trị), chặn PUT/PATCH/DELETE và POST `/create|update|delete|save|submit|approve|sign|...`; các bước `s2-lnk.js`, `s3-lnk.js`, `s4-view.js`.
