# T-381 / PM-2543 B2b — E2E tạo LNK Dự thảo MỚI qua UI: mất "Ghi chú" dòng hàng

Ngày 16/12/2026. Thao tác 100% qua UI (Playwright, tài khoản admin_dtnn), không gọi API ghi trực tiếp, không ghi SIT, không sửa code. Ca E7–E9 chỉ sửa 6 LNK Dự thảo do T-381 tạo (không đụng 38208, không tạo thêm LNK/HĐ).
Môi trường: **web DEV** http://10.15.24.72:8095 · **FE local** :4400 → BE DEV (cùng DB DEV).
Kịch bản: phương thức **Nhập theo kế hoạch / Đấu thầu (NHAP_DTHAU)**, Lương thực, QĐ gốc `1313/QĐ-CC-HN` (doc 30812, Gạo Tẻ, có 8+ HĐ) — giống SIT (LNK theo HĐ mua bán). Kho `E2E1114BLK NK BG lt-dthau`.
Script: `e2e-lnk-ca.cjs` (tạo mới), `e2e-lnk-edit.cjs` (chỉnh sửa E7/E8/E9) (+`lib.cjs`). Log JSON `log-<env>-<ca>.json`, ảnh `<env>-<ca>-{1-truoc-luu,2-sau-luu,3-xem}.png`. Mật khẩu/token không ghi ra tệp.

## Kết luận

**C2 (đổi Số hợp đồng sau khi đã gõ Ghi chú) TÁI HIỆN được, trên cả 2 môi trường**: đổi HĐ làm UI dựng lại dòng hàng ⇒ ô Ghi chú bị xoá trắng ngay trên màn hình, request `LINE_NOTE:""`, DB lưu **dòng LINE_NOTE có VALUE NULL** — đúng triệu chứng SIT 31273 (có hàng LINE_NOTE, VALUE rỗng).
Gõ Ghi chú rồi Lưu (có blur hay không blur) **lưu đúng** ⇒ C1/đường lưu thông thường không phải nguyên nhân trong ca này.
**Đường đúng theo Jira (Chỉnh sửa trên LNK đã lưu)**: gõ Ghi chú mới → Lưu **lưu đúng** (E7), kể cả khi sửa thêm Số lượng (E8); nhưng **đổi Số hợp đồng ở chế độ Chỉnh sửa vẫn xoá trắng Ghi chú và lưu LINE_NOTE rỗng** (E9, local) ⇒ C2 tái hiện cả ở chế độ sửa. Ô Số hợp đồng ở chế độ sửa **không bị khoá**.
C1 (E2) và C3 (E4) **không thao tác được** trên form tạo của DTHAU (xem dưới) ⇒ không tái hiện được, không phải "không lỗi".

## Bảng ca × môi trường

| Ca | Thao tác | Môi trường | LNK (id · số) | DOM Ghi chú trước Lưu | Payload `gridAttrs.GOODS[0].LINE_NOTE` | DOC_GRID_ATTR (ROW_NO,FIELD_KEY,VALUE,CREATED_AT,UPDATED_AT) | Màn Xem | Kết quả |
|---|---|---|---|---|---|---|---|---|
| E1 baseline | chọn HĐ (sinh dòng hàng) → gõ Ghi chú → blur → Lưu | FE local | 38209 · LNK/3145/2026/CC-HN | `GC-T381-E1-900314` | `GC-T381-E1-900314` | 1, LINE_NOTE, `GC-T381-E1-900314`, 16/12 15:15:41, NULL | Hiện | OK (không lỗi) |
| E1 | như trên | web DEV | 38213 · LNK/3148/2026/CC-HN | `GC-T381-E1-209818` | `GC-T381-E1-209818` | 1, LINE_NOTE, `GC-T381-E1-209818`, 16/12 15:20:50, NULL | Hiện | OK |
| **E3 (C2)** | gõ Ghi chú → blur → **đổi Số hợp đồng** → Lưu | FE local | 38210 · LNK/3146/2026/CC-HN | **rỗng** (đã gõ `GC-T381-E3-961220`, mất sau đổi HĐ) | `""` | 1, LINE_NOTE, **NULL**, 16/12 15:16:46, NULL | **Trống** | **TÁI HIỆN** |
| **E3 (C2)** | như trên | web DEV | 38214 · LNK/3149/2026/CC-HN | **rỗng** (đã gõ `GC-T381-E3-293058`) | `""` | 1, LINE_NOTE, **NULL**, 16/12 15:22:18, NULL | **Trống** | **TÁI HIỆN** |
| E6 | gõ Ghi chú, KHÔNG blur, bấm Lưu ngay | FE local | 38211 · LNK/3147/2026/CC-HN | `GC-T381-E6-145753` | `GC-T381-E6-145753` | 1, LINE_NOTE, `GC-T381-E6-145753`, 16/12 15:19:46, NULL | Hiện | Không tái hiện |
| E6 | như trên | web DEV | 38215 · LNK/3150/2026/CC-HN | `GC-T381-E6-368358` | `GC-T381-E6-368358` | 1, LINE_NOTE, `GC-T381-E6-368358`, 16/12 15:23:28, NULL | Hiện | Không tái hiện |
| **E7-EDIT** | Xem → **Chỉnh sửa** → đổi Ghi chú dòng 1 → Lưu → Xem (LNK đã lưu) | FE local | 38209 · LNK/3145/2026/CC-HN | GC-T381-E7-096934 (cũ GC-T381-E1-900314) | PUT update: GC-T381-E7-096934 | 1, LINE_NOTE, GC-T381-E7-096934, 16/12 15:15:41, **16/12 15:35:36** | Hiện giá trị mới | OK (HTTP 200) |
| **E7-EDIT** | như trên | web DEV | 38213 · LNK/3148/2026/CC-HN | GC-T381-E7-146548 (cũ GC-T381-E1-209818) | PUT update: GC-T381-E7-146548 | 1, LINE_NOTE, GC-T381-E7-146548, 16/12 15:20:50, **16/12 15:36:26** | Hiện giá trị mới | OK |
| **E8-EDIT-Ô-KHÁC** | Chỉnh sửa → đổi Ghi chú → **giảm Số lượng** 2.000→1.999 → Lưu → Xem | FE local | 38211 · LNK/3147/2026/CC-HN | GC-T381-E8-197472 (cũ GC-T381-E6-145753) | PUT update: GC-T381-E8-197472, DOC_QTY 1999, AMOUNT 49975000 | 1, LINE_NOTE, GC-T381-E8-197472, 16/12 15:19:46, **16/12 15:37:18**; DOC_QTY 1999 | Hiện Ghi chú mới + SL 1.999 | OK |
| **E8-EDIT-Ô-KHÁC** | như trên (SL 1.999→1.998) | web DEV | 38215 · LNK/3150/2026/CC-HN | GC-T381-E8-248871 (cũ GC-T381-E6-368358) | PUT update: GC-T381-E8-248871, DOC_QTY 1998, AMOUNT 49950000 | 1, LINE_NOTE, GC-T381-E8-248871, 16/12 15:23:28, **16/12 15:38:09**; DOC_QTY 1998 | Hiện Ghi chú mới + SL 1.998 | OK |
| **E9-EDIT (C2 chế độ sửa)** | Chỉnh sửa → gõ Ghi chú → blur → **đổi Số hợp đồng** QA1129-QL-LT1-02 → QA1201-QL-LT1-02 → Lưu → Xem | FE local | 38210 · LNK/3146/2026/CC-HN | **rỗng** (đã gõ GC-T381-E9-970873, mất sau đổi HĐ) | PUT update: CONTRACT_NO QA1201-QL-LT1-02/HĐMB, LINE_NOTE:"" | 1, LINE_NOTE, **NULL**, 16/12 15:16:46, NULL (DOC_ATTR CONTRACT_NO đã đổi, UPDATED 15:50:17) | **Trống** | **TÁI HIỆN** |
| **E9-EDIT (C2 chế độ sửa)** | như trên, HĐ QA1201-QL-LT1-01 → QA1201-QL-LT1-04 (lần 2) | web DEV | 38214 · LNK/3149/2026/CC-HN | **rỗng** (đã gõ GC-T381-E9-183948) | PUT update: CONTRACT_NO QA1201-QL-LT1-04/HĐMB, LINE_NOTE:"" | 1, LINE_NOTE, **NULL**, 16/12 15:22:18, NULL (DOC_ATTR CONTRACT_NO đã đổi, UPDATED 15:53:50) | **Trống** | **TÁI HIỆN** |
| E9-EDIT lần 1 | như trên, đổi sang QA1201-QL-LT1-03 | web DEV | 38214 | **rỗng** (dòng hàng bị dựng lại trống: Hàng hoá "-- Chọn --", SL rỗng) | — (FE chặn Lưu: "Vui lòng thêm ít nhất 1 dòng cho Chi tiết hàng hóa", không có request) | không đổi | không đổi | Không lưu được; Ghi chú vẫn bị xoá (ảnh dev-E9-38214-lan1-HD03-*) |
| E2 (C1) | gõ Ghi chú → đổi Hàng hoá cùng dòng | local + DEV | — (không lưu) | — | — | — | — | **N/A**: ô Hàng hoá của dòng DTHAU là chữ tự điền theo HĐ, không phải p-select. Với DCNB thì có p-select nhưng options rỗng ("Không có dữ liệu", field-options GOODS_ID trả `[]` cho QĐ 1525 + HĐ QA1201-NHAP-LT2A-R2-01) ⇒ cũng không chọn được |
| E4 (C3) | có Ghi chú → đổi Quyết định | local + DEV | — (không lưu) | — | — | — | — | **N/A**: ô "Số QĐ điều chuyển / giao NV nhập hàng" bị **disabled** khi tạo từ cây tiến trình (cả DTHAU lẫn DCNB) |
| E5 | — | — | — | — | — | — | — | Không làm (không thuộc 3 ca bổ sung được yêu cầu) |
| E7/E8/E9 (Lưu và gửi trình) | — | — | — | — | — | — | — | **Bỏ có chủ đích**: bấm sẽ đẩy chứng từ vào quy trình duyệt, khó dọn |

Câu SELECT đã dùng (MCP Oracle DEV): `SELECT ROW_NO,FIELD_KEY,VALUE,CREATED_AT,UPDATED_AT FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID IN (38209,38210,38211,38213,38214,38215) AND GRID_KEY='GOODS' AND FIELD_KEY='LINE_NOTE'`.

## Diễn giải C2 (đọc từ log)

- Sau khi chọn HĐ, UI sinh dòng 1 (Gạo Tẻ, SL = số lượng HĐ, đơn giá 25.000, ô Ghi chú `INPUT[Ghi chú]`).
- Đổi sang HĐ khác ⇒ dòng được dựng lại từ HĐ mới (local E3: "Thóc Tẻ…, 3.000, 75.000.000, INPUT[Ghi chú]= rỗng"; GOODS_ID đổi 16→9). Ghi chú đã gõ bị mất, **không báo gì**.
- Request create gửi `LINE_NOTE:""`; BE Oracle lưu chuỗi rỗng thành NULL ⇒ có dòng LINE_NOTE nhưng VALUE NULL, khớp SIT.
- ~~Kết luận đề xuất: lỗi ở FE khi đổi HĐ, không phải cấu hình~~ — **đính chính (THUONGTD6, T-371)**: ROOT CAUSE là **cấu hình** LNK `GOODS.LINE_NOTE` (DOC_TYPE_FIELD 32262, SIT = DEV) khai `DEPENDS_ON='CONTRACT_NO,GOODS_ID'` + `CLEAR_ON_PARENT_CHANGE=1`. Vì vậy engine FE xoá ô theo đúng cấu hình: đổi HĐ → `onHeaderChangedForGrids` → `clearColInAllRows(LINE_NOTE)`; GOODS_ID bị xoá → `cascadeRow` → `resetRowCol(LINE_NOTE)`. `buildSaveData` gửi đúng giá trị đang có trên màn (`""`). Sửa: `CLEAR_ON_PARENT_CHANGE` 1 → 0 (`plans/T-371/sql/05-line-note-giu-khi-doi-cha.sql`, rollback `95-…`). Mức 2 không đủ vì `resetRowCol` chỉ chừa 0 và 4. Hệ quả: đổi HĐ mà dòng đổi mặt hàng thì Ghi chú cũ vẫn giữ. Spec: `dynamic-document-workspace-pm2543-line-note.spec.ts` (commit df2741fb). **Đã áp dụng trên DEV**: LEAD chạy 05 lúc 16/12 16:00:22 (mã 206b04ac2085, COMMIT; 32262 CLEAR_ON_PARENT_CHANGE 1 → 0, DEPENDS_ON giữ; refresh-cache 200). E2E lại: xem mục "E2E lại sau khi chạy 05" bên dưới. SIT chưa chạy.
- [Inference] Dữ liệu SIT 31273 chưa thể xác nhận đi qua đúng đường này (không có log thao tác của người dùng SIT); ca E3 chỉ chứng minh đường này **đủ** để tạo ra triệu chứng.

## Ghi chú phụ

- Tạo thử lần đầu bị BE 400 "vượt số lượng còn lại của hợp đồng" (HĐ QA1127R2-RT-G-DT đã lập hết) và FE chặn "Có giá trị đến hết ngày"/"Căn cứ"/"Số lượng" — không tạo chứng từ nào. Mỗi LNK ngốn hết SL HĐ (số lượng mặc định = còn lại) nên mỗi ca dùng HĐ khác: local E1 QA1129-QL-LT1-01, E3 01→02, E6 -04; DEV E1 -05, E3 -03→QA1201-QL-LT1-01, E6 QA1201-LT2.
- LNK/3144 (id 38208, luong_chicuc1, 15:12) **không phải của tôi**.
- 6 LNK Dự thảo tạo ra đã ghi ở `plans/T-371/tao-moi.tsv` để dọn (xoá mềm qua UI hoặc chờ OK); HĐ bị tiêu thụ: -01, -02, -04, -05, -03, QA1201-QL-LT1-01, QA1201-LT2 (SL) [Unverified: chưa kiểm xoá/huỷ Dự thảo có trả lại SL còn lại của HĐ không].
- Không dùng QĐ gốc SYNC 38204/HĐ T371-PM2543 đã INSERT (QĐNH giao NV chưa dựng qua UI); chưa chạy `99-rollback.sql`.

## Ghi chú E7–E9 (Chỉnh sửa LNK đã lưu)

- Đường vào: mở màn Xem LNK → nút **Chỉnh sửa** (URL chuyển mode=edit) — không đi qua menu thao tác ở màn danh sách. Sửa xong chỉ bấm **Lưu** (không "Lưu và gửi trình"), rồi mở lại màn Xem để kiểm.
- Ở chế độ sửa, Số lượng là ô nhập, Số hợp đồng **không bị khoá** (mở được danh sách 15 HĐ) ⇒ E9 làm được, không phải N/A.
- DOC_GRID_ATTR sau E7/E8: LINE_NOTE đúng giá trị mới, UPDATED_AT được cập nhật; sau E9: LINE_NOTE NULL và UPDATED_AT **không** đổi (NULL→NULL). Câu SELECT: `SELECT DOC_HEADER_ID,ROW_NO,FIELD_KEY,VALUE,CREATED_AT,UPDATED_AT FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID IN (38209,38210,38211,38213,38214,38215) AND GRID_KEY='GOODS' AND FIELD_KEY IN ('LINE_NOTE','DOC_QTY','GOODS_ID')`.
- Ca E9 đã đổi Số hợp đồng của 38210/38214 sang HĐ khác (DOC_ATTR CONTRACT_NO: 38210 → QA1201-QL-LT1-02, 38214 → QA1201-QL-LT1-04); E8 giảm SL 38211 (1.999) và 38215 (1.998). Các LNK này vẫn Dự thảo.
- DEV 38214 lần 1 đổi sang -03: UI dựng dòng trống và FE chặn Lưu; không có dữ liệu nào bị ghi. [Inference] -03 không trả dòng hàng tự điền như -02/-04; chưa tra nguyên nhân.
- FE local :4400 đã được bật lại (`npm run start:dtnn`, trỏ BE DEV) vì lúc đầu đang tắt; tiến trình còn chạy. Đăng nhập DEV có lúc báo "Không truy cập được kho phiên đăng nhập" (HTTP 400 ở `/auth/sso/login`), tự hết sau ~1 phút — chạy lại là được.
- Ảnh/log: `<env>-<ca>-<docId>-{0-edit-mo,1-truoc-luu,2-sau-luu,3-xem}.png`, `log-<env>-<ca>-<docId>.json`.
## E2E lại sau khi chạy 05 (T-371, THUONGTD6, 16/12 ~16:03–16:11)

Điều kiện: DEV `DOC_TYPE_FIELD` 32262 = `DEPENDS_ON='CONTRACT_NO,GOODS_ID'`, `CLEAR_ON_PARENT_CHANGE=0`, UPDATED_BY nhãn T-371, UPDATED_AT 16:00:22 (SELECT kiểm trước khi chạy). Dùng lại LNK 38210/38214 (không tạo LNK/HĐ mới). Script `e2e-lnk-edit.cjs <env> E9 <docId> TAG=<E3R|E9R> PFX=GC-T371 C2=<HĐ>`: Xem → Chỉnh sửa → gõ Ghi chú → blur → đổi Số hợp đồng → Lưu (không gửi trình) → mở lại Xem. Vì không tạo mới nên ca E3 (form tạo) được chạy lại theo đường Chỉnh sửa trên chính LNK của ca E3. FE local = nhánh `thuongtd6/feat/update-qlnh` (HEAD d2817190, có df2741fb).

| Ca | Môi trường | LNK | Đổi HĐ | DOM Ghi chú sau đổi HĐ / trước Lưu | Payload `GOODS[0]` (PUT update, HTTP) | DOC_GRID_ATTR dòng 1 | Màn Xem | Kết quả |
|---|---|---|---|---|---|---|---|---|
| E3R | FE local | 38210 · LNK/3146 | QA1201-QL-LT1-02 → QA1201-QL-LT1-01 (Thóc Tẻ 3.000 → Gạo Tẻ 2.000) | `GC-T371-E3R-799651` (giữ) | LINE_NOTE `GC-T371-E3R-799651`, GOODS_ID 16, DOC_QTY 2000 (200) | bị ca E9R ghi đè sau đó (không SELECT riêng) | Hiện `GC-T371-E3R-799651` | **OK — hết lỗi** |
| E3R | web DEV | 38214 · LNK/3149 | QA1201-QL-LT1-04 → QA1129-QL-LT1-02 (Gạo Tẻ 2.000 → Thóc Tẻ 3.000) | `GC-T371-E3R-855023` (giữ) | LINE_NOTE `GC-T371-E3R-855023`, GOODS_ID 9, DOC_QTY 3000 (200) | bị ca E9R ghi đè sau đó (không SELECT riêng) | Hiện `GC-T371-E3R-855023` | **OK — hết lỗi** |
| E9R | web DEV | 38210 · LNK/3146 | QA1201-QL-LT1-01 → QA1201-QL-LT1-02 (Gạo Tẻ → Thóc Tẻ 3.000) | `GC-T371-E9R-959137` (giữ) | LINE_NOTE `GC-T371-E9R-959137`, GOODS_ID 9 (200) | LINE_NOTE = `GC-T371-E9R-959137`, UPDATED 16:06:46; GOODS_ID 9; CONTRACT_NO QA1201-QL-LT1-02 | Hiện `GC-T371-E9R-959137` | **OK — hết lỗi** |
| E9R | FE local | 38214 · LNK/3149 | QA1129-QL-LT1-02 → QA1201-QL-LT1-01 (Thóc Tẻ → Gạo Tẻ 2.000) | `GC-T371-E9R-209417` (giữ) | LINE_NOTE `GC-T371-E9R-209417`, GOODS_ID 16 (200) | LINE_NOTE = `GC-T371-E9R-209417`, UPDATED 16:10:56; GOODS_ID 16; CONTRACT_NO QA1201-QL-LT1-01 | Hiện `GC-T371-E9R-209417` | **OK — hết lỗi** |
| E9R thử 1 | FE local | 38214 | → QA1201-QL-LT1-04 | `GC-T371-E9R-912953` vẫn giữ dù dòng bị dựng lại trống (Hàng hoá "-- Chọn --", SL rỗng) | — FE chặn: "Số lượng (bảng Chi tiết hàng hóa, dòng 1) không được để trống", không có request | không đổi | — | Không lưu (giống DEV lần 1 với -03); Ghi chú KHÔNG bị xoá. FE local bị tắt giữa chừng (không do script), đã bật lại |
| E9R thử 2 | FE local | 38214 | (HĐ không đổi được) | trang mới bật còn nạp lại ⇒ ô Ghi chú bị nạp lại giá trị DB | LINE_NOTE `GC-T371-E3R-855023` (giá trị cũ, 200) | — | — | Nhiễu khởi động, bỏ; log `log-local-E9R-38214-lan1-nhieu-khoi-dong.json` |

SELECT kiểm (MCP Oracle DEV, sau E9R): `SELECT DOC_HEADER_ID,FIELD_KEY,VALUE,CREATED_AT,UPDATED_AT FROM DOC_GRID_ATTR WHERE DOC_HEADER_ID IN (38210,38214) AND GRID_KEY='GOODS' AND ROW_NO=1 AND FIELD_KEY IN ('LINE_NOTE','GOODS_ID','DOC_QTY')` + `DOC_ATTR` CONTRACT_NO. (Giờ DB lệch giờ trình duyệt ~+36 giây.)

Kết luận sau sửa: so với E3/E9 trước 05 (LINE_NOTE `""` → NULL, màn Xem trống), sau 05 đổi Số hợp đồng **không còn xoá Ghi chú** trên cả web DEV lẫn FE local, payload gửi đúng nội dung đã gõ, DOC_GRID_ATTR LINE_NOTE = nội dung đã gõ, màn Xem hiển thị đúng. Hệ quả như đã nêu: dòng đổi mặt hàng (Thóc ↔ Gạo) thì Ghi chú vẫn giữ.
Kiểm mã FE (16/12): spec `dynamic-document-workspace-pm2543-line-note.spec.ts` Karma **5/5 SUCCESS**; `tsc -p projects/dtnn/tsconfig.spec.json --noEmit` 0 lỗi; `biome lint` thư mục `features/document-dynamic` 0 lỗi (163 cảnh báo có sẵn; tệp *.spec.ts bị biome.json bỏ qua).
Ảnh/log: `<env>-<E3R|E9R>-<docId>-{0-edit-mo,1-truoc-luu,2-sau-luu,3-xem}.png`, `log-<env>-<E3R|E9R>-<docId>.json`.
