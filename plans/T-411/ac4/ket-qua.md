# T-411 AC-4 (T-416 / T-420) — KẾT QUẢ: AC-1 KHÔNG ĐẠT trên DEV (BE in tổng theo ĐVT CHƯA deploy) · AC-2 ĐẠT · AC-3 ĐẠT

## Vòng 1 (17/12 09:20–09:45) — ca ≥ 2 ĐVT

### Tạo BBGN thử: KHÔNG tạo được → chuyển sang xem trước không lưu
Anh OK 09:18 tạo 1 BBGN thử. Thử `POST /business-minutes/create` (script `tao-bbgn-thu.js`, `tao-bbgn-thu-tu-pnk.js`) — mọi lần đều HTTP 400, **không tạo chứng từ nào** (`tao-moi.tsv` chỉ có dòng tiêu đề):
- Khung 37512 / 37398 / 36585: `Đã có Biên bản giao nhận … còn hiệu lực cho bộ này` (luật 10895 UNIQUE_SCOPED WAREHOUSE_ID × CONTRACT_NO).
- Khung 21963 / 13719 (lô trống): `Thông tin hàng hóa only accepts rows loaded from its source` — lưới GOODS khoá dòng theo nguồn
  (AP_DOMAIN GRID_SOURCE_ROW_KEY = tên hàng × đơn giá, mỗi dòng nguồn dùng 1 lần; `DocSourceGridRegenerator.foreignRowGrid`).
- Khung theo PNK 37578 (lô 1937): grid-rows chỉ trả 1 dòng (nguồn gộp theo hàng × đơn giá).
- SELECT DEV: chỉ 2 bộ lô × HĐ có ≥ 2 cặp hàng × đơn giá trong PNK Đã duyệt (91891/TEST_03-QĐ-CC-KV3, 1775/QA-AUTO-VT-DC-A) và **cả 2 đã có BBGN còn hiệu lực**
  ⇒ muốn tạo phải tạo thêm PNK + duyệt, hoặc huỷ BBGN có sẵn — vượt phạm vi, không làm.

Thay vào đó dùng `POST /config-engine/api/business-minutes/render-preview` (nút Xem văn bản trên form: "KHÔNG ghi CSDL/MinIO, không cấp số" —
`DocHeaderController.java:568`, cùng đường `buildFillData → putUnitTotals` với bản in thật). Script `render-preview-2dvt.js`:
dữ liệu BBGN 37512, dòng 2 đổi sang hàng có sẵn GOODS_ID 1504 (Nhà bạt cứu sinh các loại, UOM 1).

### Kết quả xem trước 2 ĐVT (`bbgn-37512-2dvt-preview.pdf/.txt`, HTTP 200, 2 trang)
```
1Muối ănKg5.0009.50047.500.000
2 Nhà bạt cứu sinh các loại Bộ10.00016710.000100.000.000
CộngKg15.000147.500.000
```
Tổng tính tay: **Kg 5.000 + Bộ 10.000** → PDF in **1 dòng "Kg 15.000"** ⇒ **AC-1 KHÔNG ĐẠT**. 0 chuỗi `${`.

Kiểm lại: `SELECT … FROM DOC_HEADER WHERE DOC_TYPE_CODE='BBGN' AND CREATED_AT >= TRUNC(SYSDATE)` → 0 dòng.

### Nguyên nhân (đã kiểm)
- Dò: gửi thêm `attrs.TOTAL_QTY=12345` → dòng Cộng in `Kg 12.345` ⇒ DEV in ô `${TOTAL_QTY}`/`${UOM}` từ **đầu phiếu**, KHÔNG chạy `putUnitTotals`.
- Cấu hình DEV đúng: DOC_FIELD_RULE 14255 (ACTION_POLICY, STATUS 1, APPLY_WHEN null) có `gridTotalsByUnit.GOODS = {quantityField ACTUAL_QTY, unitField UOM, printTotalField TOTAL_QTY, printUnitField UOM}`; TEMPLATE_PATH = bbgn-261216.
- Code BE `putUnitTotals` ở commit **678e60461** (16/12 16:41) — `git branch -a --contains 678e60461` chỉ ra nhánh local `thuongtd6/feat/update-qlnh`, **chưa push / chưa deploy DEV**.
- ⇒ Muốn AC-1 ĐẠT: push + deploy config-engine-service có 678e60461 lên DEV rồi chạy lại `node plans/T-411/ac4/render-preview-2dvt.js` (GOODS2=1504) — không cần tạo phiếu.

---

# (Vòng 0) Ca 1 ĐVT

Ngày: 17/12/2026. Chỉ đọc DEV (Oracle 10.15.24.105, schema dtnn_business + API GET); KHÔNG sửa/tạo chứng từ.

## Đã xác nhận
- DEV đã trỏ mẫu mới: `DOC_TYPE(BBGN).TEMPLATE_PATH = category/doc-templates/mauin-bbgn-261216/bbgn-261216.docx`
  (UPDATED_BY `nhap-hang-261216-d16-bbgn-tong-dvt`, 17/12/2026 09:04:44).
- Lưới hàng BBGN là `GOODS`; cột ĐVT = `UOM`, SL = `ACTUAL_QTY` (DOC_GRID_ATTR). Luật `gridTotalsByUnit` gom theo `UOM`.

## Tìm BBGN có ≥ 2 ĐVT
```sql
SELECT g.DOC_HEADER_ID, COUNT(DISTINCT g.VALUE) DV
FROM DOC_GRID_ATTR g JOIN DOC_HEADER h ON h.DOC_HEADER_ID = g.DOC_HEADER_ID
WHERE h.DOC_TYPE_CODE='BBGN' AND g.FIELD_KEY='UOM'
GROUP BY g.DOC_HEADER_ID HAVING COUNT(DISTINCT g.VALUE) >= 2;
```
→ **0 dòng**. Các phiếu nhiều dòng 37512, 21674, 37493, 37457, 37398 đều chỉ 1 giá trị UOM.

## In PDF thật — BBGN 37512 (1 ĐVT), mẫu 261216
- Lệnh: `node tools/dev-sql-runner/dev-get-file.js /config-engine/api/business-minutes/37512/render-current-template plans/T-411/ac4/bbgn-37512.pdf`
  → lần 1 HTTP 503 (SERVICE_UNAVAILABLE, tạm thời); thử lại sau 20 giây → **HTTP 200 application/pdf, 109.196 byte, 2 trang**,
  tên tệp `BBGN/0011/2026/CC-KV3-mau-hien-tai-chua-ky.pdf`.
- Trích text bằng pdf-parse (`%LOCALAPPDATA%/Temp/pdfx`) → `plans/T-411/ac4/bbgn-37512.txt`.

Lưới (DOC_GRID_ATTR, GRID_KEY=GOODS):

| ROW_NO | UOM (id) | ACTUAL_QTY |
|---|---|---|
| 1 | 5 | 5000 |
| 2 | 5 | 10000 |

Tổng tính tay: UOM 5 → 5000 + 10000 = **15.000**.

Text PDF (bảng hàng):
```
1Muối ănKg5.0009.50047.500.000
2Muối ănKg10.00016710.000100.000.000
CộngKg15.000147.500.000
```
- Dòng Cộng in **1 dòng ĐVT `Kg`, SL `15.000`** → khớp tổng tay. Thành tiền 47.500.000 + 100.000.000 = 147.500.000 → khớp.
- Phiếu 37512 chỉ in 1 bảng hàng (bảng "Danh mục hàng hóa khi giao (nhận)"); 2 bảng còn lại của mẫu không hiện với phiếu này
  nên dòng Cộng của 2 bảng đó không kiểm được trên PDF thật (đã phủ bằng test `ac1MauMoiCoUomVaTotalQtyODongCongCuaCaBaBang`).
- Số chuỗi `${` trong text PDF: **0** → AC-2 ĐẠT.

## Test render (chạy lại 17/12/2026 09:19, `gradlew :config-engine-service:test --tests "*Bbgn261216UnitTotalsRenderTest" --rerun`)
**3/3 xanh** (0 failure, 0 error, 0 skipped):
- `ac1MauMoiCoUomVaTotalQtyODongCongCuaCaBaBang()`
- `ac3MotDvtDongCongChiCoMotDong()`
- `ac3HaiDvtDongCongCoHaiDongDungThuTuDvtVaSoLuong()`

## Kết luận theo AC
| AC | Kết quả |
|---|---|
| AC-1 (BBGN ≥ 2 ĐVT, dòng Cộng đủ từng ĐVT, khớp tổng tay) | **KHÔNG ĐẠT trên DEV** (vòng 1): xem trước 2 ĐVT in "Kg 15.000" thay vì Kg 5.000 + Bộ 10.000 — BE 678e60461 chưa deploy. Ca 1 ĐVT đúng (Kg 15.000). Test render 3/3 xanh trên mã local. |
| AC-2 (PDF không còn `${`) | **ĐẠT** (0 chuỗi: 37512 bản in thật + bản xem trước 2 ĐVT) |
| AC-3 (không sửa/tạo chứng từ) | **ĐẠT** — 6 lần POST /create đều HTTP 400, không tạo gì; render-preview không ghi CSDL. Danh sách dọn T-417 KHÔNG thêm id nào. |
