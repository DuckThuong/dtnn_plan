# T-438 — Verify E2E D52 (bản in BKCH ô Đơn vị) + D57 (BBGN Vật tư không cột serial) — 17/12/2026

Môi trường: web/BE DEV `http://10.15.24.72:8095`, tài khoản `admin_dtnn` (xem mọi nhánh — nên ô *Đơn vị* in ra không thể là do đơn vị của người đang xem). Harness `dev.cjs` (chặn request ghi, `BLOCKED []`; chỉ có `POST field-options/batch` và `POST grid-rows` là đọc). Kịch bản: `d52-d57/xem.cjs` — mở chứng từ `mode=view` → bấm **Xem văn bản** → bắt response `GET /config-engine/api/business-minutes/{id}/render?attachment=false&view=true` (200 `application/pdf`) → đọc chữ PDF (pdfjs) + tiêu đề cột DOM + ảnh chụp. Bằng chứng: `d52-d57/out/` (PDF, `.txt` chữ từng PDF, ảnh `*-0-form.png`, `*-1-xem-van-ban.png`, `*-pg-pN.png`). Không tạo/sửa dữ liệu, không sửa code/DB.

## Kết quả

| Mã | Kết luận | Giá trị DOM / response |
|---|---|---|
| **D52** — BKCH nhập nhánh **ĐCNB**, Chi cục KV III | **ĐẠT** | BKCH 37371 `BKCH/0001/2026/CC-KV3` (NHAP_DCNB, Đã duyệt). PDF dòng đầu: `ĐƠN VỊ: CHI CỤC DTNN KHU VỰC III`. DB: lô 91891 → BRANCH 90055 «Chi cục DTNN khu vực III» (khớp) |
| **D52** — ĐCNB, Chi cục KV II | **ĐẠT** | BKCH 37013 (Đã duyệt) và 37255 (Chờ duyệt) `…/CC-KV2`: `ĐƠN VỊ: CHI CỤC DTNN KHU VỰC II`. DB: lô 91883 → BRANCH 90070 «Chi cục DTNN khu vực II» (khớp) |
| **D52** — BKCH nhập hình thức khác (đối chứng, ngoài ĐCNB) | **ĐẠT** | BKCH 34087 (NHAP_KHAC) và 33504 (NHAP_DTHAU), `…/CC-HN`: `ĐƠN VỊ: CHI CỤC DTNN KHU VỰC I`; DB BRANCH tên «DTNN khu vực I» |
| **D52** — BKCH ĐCNB ký ngoài hệ thống (36350 `…/CC-HN`) và 38199 (NHAP_KHAC KV3, ký ngoài) | **KHÔNG ÁP DỤNG** | «Xem văn bản» trả tệp đã tải lên (PDF 621/593 byte, chữ `QA1201 ky ngoai he thong - tai lieu test`), không phải mẫu in nên không có ô *Đơn vị* để kiểm. Đã thay bằng 37371/37013/37255 (ký trong hệ thống) |
| **D57** — BBGN Vật tư, DOM lưới hàng hoá | **ĐẠT** | 5 BBGN Vật tư (35503 Chờ duyệt, 35425 Từ chối, 23381 Đã duyệt ĐCNB, 23348 Chờ duyệt ĐCNB, 13095 Dự thảo ĐCNB) đều có cùng tiêu đề lưới: `STT · Tên VTHH · Đơn vị tính · Số lượng · Đơn giá · Thành tiền (đ) · Ghi chú`. Không có cột serial / quy cách thiết bị |
| **D57** — BBGN Vật tư, bản in | **ĐẠT** | Bảng in cả 5 chứng từ: `STT · Tên VTHH · Đơn vị tính · Số lượng · Đơn giá · Thành tiền (đ) · Ghi chú` (hàng chữ cột `A B D 1 2 3 E`); dòng mẫu 35503: `1 Phao tròn cứu sinh - 2026 - xuất xứ trong nước · Chiếc · 3 · 1.500.000 · 4.500.000`. Tìm chữ `serial|seri|số máy|thiết bị|model|imei` ⇒ 0 kết quả; chữ `quy cách` chỉ nằm ở tiêu đề mục *2. Quy cách, chất lượng hàng hóa và tài liệu kèm theo* / câu *2.1* (văn bản chung của mẫu, không phải cột) |
| **D57** — DB | **ĐẠT** | `DOC_TYPE` BBGN (id 403) có 78 `DOC_TYPE_FIELD` đang dùng; 0 trường có `FIELD_KEY`/`LABEL` chứa serial/seri/«quy cách thiết bị». Lưới `GOODS`: GOODS_ID, GOODS_NAME, BROKEN_RATIO, CROP_SEASON, IMPORT_YEAR, ORIGIN, UOM, ACTUAL_QTY, BAG_QTY (chỉ LT/MUOI), UNIT_PRICE, AMOUNT, LINE_NOTE, IMPORT_VOUCHER_NO, PNK_QTY — không có serial |

## Mức bằng chứng
- Dòng D52 ĐCNB/đối chứng và D57 DOM/bản in: **E2E giao diện** trên web DEV (mở chứng từ → Xem văn bản → PDF + DOM + ảnh). Dòng «DB»/so WAREHOUSE: SELECT DEV qua MCP oracle. Dùng web DEV thay vì FE local :4400 vì chỉ đọc bản ghi có sẵn (không sửa code).
- Không tạo dữ liệu mới: 	ao-moi.tsv chỉ có dòng tiêu đề.

## Giới hạn / ghi chú
- D52: các Chi cục kiểm là KV II, KV III (ĐCNB) và KV I (hình thức khác). Mọi chứng từ ĐCNB trong DEV có người lập cùng Chi cục với kho nên **chưa có ca ĐCNB mà Chi cục của người lập khác Chi cục của kho**; ca đó chỉ phân biệt được nguồn lấy ô (kho đã chọn hay người lập). Bù lại: người xem là `admin_dtnn` (Cục) mà bản in vẫn ra tên Chi cục của kho. Đã so với DB `WAREHOUSE` (đi ngược cây tới `WH_LEVEL='BRANCH'`).
- D52: chưa chạy PNK/LNK đối chứng (tác vụ chỉ yêu cầu BKCH).
- D57: 36637, 36529 (BBGN Vật tư ký ngoài hệ thống) không có nút «Xem văn bản» mẫu in; 31773 trả tệp đã tải lên (676 byte) — loại khỏi kết quả, dùng 5 ca còn lại.
- Chưa mở BBGN Vật tư **Đã duyệt** hình thức ký trong hệ thống ngoài ĐCNB (DEV chỉ có ca Đã duyệt ĐCNB 23381); các hình thức khác dùng cùng lưới `GOODS` nên kết quả DOM/DB không đổi.

## Bug đề xuất (AC-2)
Không có ca KHÔNG ĐẠT ⇒ không đề xuất Bug.

