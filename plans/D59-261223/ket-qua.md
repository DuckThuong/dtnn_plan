# E2E local D59 (23/12/2026)

Môi trường: FE local :4400, config-engine local :8104, inventory local :8103, DB DEV `dtnn_business`. BE nhánh `thuongtd6/feat/update-qlnh` (có `110ee8aeb`, `78f9562c6`, `d9e190a75`). Tài khoản: `admin_dtnn`.
Kịch bản: `scen/*.cjs`. Kết quả thô: `out/`. Chứng từ tạo mới: `tao-moi.tsv`.

## Tóm tắt

| Ca | Kết luận |
|---|---|
| D59-b — bản thay thế Đã duyệt đảo bút toán ghi giảm của bản cũ (config-engine) | **ĐẠT** |
| D59-b — gọi lại không đảo 2 lần | **KHÔNG CHẠY ĐƯỢC** bằng E2E (không có thao tác nào gọi lại lượt duyệt). Dữ liệu sau 1 lượt duyệt: chỉ có 1 dòng đảo. |
| D59-b — Lịch sử biến động (inventory) hiện dòng đảo là Nhập "Đảo ghi giảm chênh lệch kiểm kê" | **KHÔNG CHẠY ĐƯỢC** trên màn: màn chỉ hiện nhánh đã Kết thúc, nhánh 08/QĐ-CC-HN đang thực hiện. Đã chạy lại riêng biểu thức hiển thị bằng SELECT: ra đúng. |
| D59-a — API Hủy QĐ xử lý chênh lệch Đã duyệt trả 400 với câu báo mới, trạng thái không đổi | **ĐẠT** |
| D59-a — cờ `cancelLocked` = true trên GET chi tiết | **ĐẠT** |
| D59-a — UI ẩn nút Hủy | Nút Hủy **không hiện**, nhưng **không chứng minh được do cờ `cancelLocked`** (xem mục 3.3) |
| D59-a — Chờ duyệt vẫn Hủy (rút lại) / Từ chối được | **KHÔNG CHẠY ĐƯỢC**: QĐ nhập (QDNH) chỉ có `EXT_SYSTEM` (QLVB) và `EXTERNAL`. `EXTERNAL` chuyển thẳng sang Đã duyệt. Muốn có bản Chờ duyệt thì phải gửi QLVB thật, mà việc này bị cấm. Ca này chỉ có unit test của commit. |
| D59-c (`d9e190a75`) | test-only, không E2E |

## 1. Chứng từ đã tạo

- **38554 — 410/QĐ-CDTNN**: QĐ xử lý chênh lệch kiểm kê, bản thay thế 309/QĐ-DTNN (id 36629). Trình ký ngoài `EXTERNAL` (số E2E-D59-261223), chuyển thẳng sang **Đã duyệt**. Không gửi QLVB.
- Tệp văn bản ký ngoài: 34292 (gắn với 38554) và 34291 (mồ côi). Tệp 34291 được tải lên ở lần thử đầu, khi thay thế 312/QĐ-DTNN. Lần thử đó bị 400 vì hàng hoá là nhóm hàng (luật issue 27): *"Hàng hoá "Gạo tẻ trắng các loại" là nhóm hàng — chỉ được chọn hàng hoá cấp cuối."* Vì vậy đã chuyển sang 309/QĐ-DTNN (Muối ăn 1515, hàng cấp cuối).

Lý do chọn 309/QĐ-DTNN:
- Đây là QĐ xử lý Đã duyệt, có ghi giảm (dòng 2953, -10).
- Nhánh chưa Kết thúc, nên câu báo của khoá nhánh không lấn mất ca D59-a.
- Hàng hoá là hàng cấp cuối.
- BBKK 36607 Đã duyệt, cùng QĐ kiểm kê 36602.

## 2. D59-b

### 2.1 Lô bị tác động: STOCK_INVENTORY 2878 (Ngăn/Lô 92185, Muối ăn 1515, giá 8000)

TRƯỚC (SELECT 09:36, trước khi tạo):

| MOVEMENT_ID | TYPE | VOUCHER | TOTAL_QTY | BALANCE_AFTER | STATUS | FROM_MOVEMENT_ID | APPROVED_AT | Chi tiết lô |
|---|---|---|---|---|---|---|---|---|
| 2950 | IMPORT | – | 1000 | 1000 | APPROVED | – | 20/11/2026 | 8696:+1000@8000 |
| 2953 | STOCKTAKE | 36629 (309/QĐ-DTNN) | -10 | 990 | APPROVED | – | 02/12/2026 16:37:34 | 8696:-10@8000 |

Tồn: STOCK_INVENTORY.TOTAL_QTY = **990**. Lô 8696 = 990.

SAU (bản thay thế duyệt lúc 09:38:06):

| MOVEMENT_ID | TYPE | VOUCHER | TOTAL_QTY | BALANCE_AFTER | STATUS | FROM_MOVEMENT_ID | APPROVED_AT | Chi tiết lô |
|---|---|---|---|---|---|---|---|---|
| 2950 | IMPORT | – | 1000 | 1000 | APPROVED | – | 20/11/2026 | 8696:+1000 |
| 2953 | STOCKTAKE | 36629 (309) | -10 | 990 | APPROVED | – | 02/12/2026 16:37:34 | 8696:-10@8000 (giữ nguyên, UPDATED_AT vẫn 16/12) |
| **3064** | STOCKTAKE | **36629 (309)** | **+10** | 1000 | APPROVED | **2953** | **23/12/2026 09:38:06.647** | 8696:+10@8000 |
| **3065** | STOCKTAKE | **38554 (410)** | **-10** | 990 | APPROVED | – | **23/12/2026 09:38:06.647** | 8696:-10@8000 |

Tồn sau: TOTAL_QTY = **990**, lô 8696 = 990, HOLD = 0.

So với yêu cầu:
- Dòng gốc 2953 giữ nguyên.
- Dòng đảo 3064 là dòng dương, có FROM_MOVEMENT_ID = dòng gốc, mang chứng từ của bản cũ, trả đúng lô 8696 và đúng giá 8000.
- Dòng đảo và dòng ghi giảm mới 3065 cùng mốc duyệt của bản thay thế.
- Tồn chỉ giảm một lần: vẫn 990.

→ **ĐẠT**

Trạng thái chứng từ sau: 38554 = DaDuyet. 36629 vẫn **DaDuyet**, không chuyển Hết hiệu lực. Bản 314/QĐ-DTNN bị 408/QĐ-CDTNN thay thế ngày 18/12 cũng như vậy. [Inference] Có thể loại QDNH nằm trong `replacement.keep-approved-doc-types`. Tôi chưa kiểm cấu hình này; nó nằm ngoài phạm vi D59.

### 2.2 Gọi lại không đảo 2 lần

Sau lượt duyệt, 36629 có đúng 1 dòng đảo (3064). Không có thao tác hợp lệ nào kích hoạt lại `sync` cho bản 410 đã duyệt: Hủy bị chặn (D59-a), còn duyệt lại không có. Nên ca này không chạy E2E được. Tính chất này chỉ được kiểm bằng unit test `StockStocktakeAdjustmentTest` của commit `110ee8aeb`.

### 2.3 Inventory: Lịch sử biến động

- `POST /inventory/api/stock-movement-lookup/search` (local :8103) trả **0 dòng** với cả 3 bộ lọc: Ngăn/Lô 92185 + hàng 1515, từ khoá 309/QĐ-DTNN, từ khoá 410/QĐ-CDTNN. Xem `out/lookup-sau-*.json` và ảnh `out/ui-lich-su-sau.png`.
- Nguyên nhân là luật sẵn có, không phải lỗi D59: màn chỉ hiện chứng từ thuộc cây đã Kết thúc. Luật nằm ở `StockMovementLookupRepository.java:78-87` (`DONE_DOC`: EXECUTION_STATUS = HoanThanh hoặc có EXEC_FINISHED_AT). Nhánh 08/QĐ-CC-HN đang thực hiện. Muốn Kết thúc nhánh thì phải ghi vào chứng từ không do tôi tạo, nên tôi không làm.
- Đối chứng bằng SELECT: tôi chạy lại đúng các biểu thức `DISPLAY_DIRECTION`, nhãn và `MOVEMENT_DAY` của commit, cùng điều kiện lọc gốc trừ phần DONE, trên bảng STOCK_MOVEMENT. Đây là bản chạy lại bằng tay, không phải chạy qua API.

| MOVEMENT_ID | Hướng hiển thị | Nhãn | Ngày biến động | Qua bộ lọc gốc |
|---|---|---|---|---|
| 2953 | EXPORT (Xuất) | Ghi giảm chênh lệch kiểm kê | 02/12/2026 | Y |
| 3064 | **IMPORT (Nhập)** | **Đảo ghi giảm chênh lệch kiểm kê** | **23/12/2026** | Y |
| 3065 | EXPORT (Xuất) | Ghi giảm chênh lệch kiểm kê | 23/12/2026 | Y |

- Thẻ kho (`GET /inventory/api/bin-card/book?warehouseId=…`): sổ S21-H chỉ đọc thẻ kho đã lập, không đọc trực tiếp dòng STOCKTAKE. Ngăn/Lô này chưa có thẻ, nên không có dữ liệu để chụp. Thứ tự xếp dòng đảo trong `BinCardStockHistory` chưa E2E được.

## 3. D59-a

### 3.1 API Hủy: ĐẠT

Kịch bản `scen/d59a-cancel.cjs`, chạy `ALLOW_WRITE=1`, chỉ gửi 1 request ghi:
`PUT http://localhost:8104/api/business-minutes/38554/cancel`
- Người gọi: admin_dtnn, cũng là `cancelUser` của bản.
- Header: `X-Doc-Screen: DOCUMENT_MANAGEMENT`.
- Body: `confirmFollowers=false`.

Kết quả: **400** `BUSINESS_VALIDATION_FAILED`:
> Không Hủy được Quyết định xử lý chênh lệch kiểm kê đã duyệt (410/QĐ-CDTNN) — muốn điều chỉnh thì lập văn bản thay thế; bản thay thế được duyệt sẽ đảo bút toán ghi giảm của bản này.

- Trước: DaDuyet, cancelLocked = true.
- Sau: DaDuyet, cancelLocked = true. DB: 38554 vẫn DaDuyet, UPDATED_AT vẫn 09:38:07. Các dòng 2953/3064/3065 vẫn APPROVED. Tồn vẫn 990.
- Bằng chứng: `out/d59a-cancel-response.json`.

### 3.2 Cờ `cancelLocked`

- `GET /business-minutes/38554` (local): `cancelLocked: true`, `cancelUser: admin_dtnn`, `signSubmitMode: EXTERNAL` → **ĐẠT**. Xem `out/doc-38554-a.json`.
  - Với bản EXTERNAL không thuộc nhánh đã Kết thúc, cờ true chỉ có thể đến từ luật mới `approvedResolution`.
- Bản 408/QĐ-CDTNN (38316, EXTERNAL, lập ngày 18/12) cũng có cờ true.
- 36629 (EXT_SYSTEM): cờ true, nhưng vốn đã true vì ký qua QLVB, nên không dùng làm bằng chứng.

Hai điểm lệch (không chặn, ghi lại để dev xem):
1. Response của `save-and-submit` (bản vừa Đã duyệt) trả `cancelLocked: false`. Gọi GET ngay sau đó thì trả true.
   - [Inference] Nguồn nghi vấn là DTO trả về ở `DocHeaderServiceImpl.submitExternal` (`toDetailDto(saved)`, quanh :1680-1710). Có thể cờ được tính khi DOC_ATTR chưa đọc lại. Chưa xác minh.
   - Ảnh hưởng FE thấp: `loadCancelLock` của workspace gọi lại GET chi tiết.
2. `POST /business-minutes/row-flags [38554, 36629]` trả `cancelLocked: false` cho cả 2. Đây là do thiết kế: `applyCancelFlags` (`DocHeaderServiceImpl.java:2996-3011`) chỉ tính cờ cho dòng có nút Hủy, mà request của tôi không có header màn, nên dòng là `readOnlyRecord=true`. Chưa thử lại với header `X-Doc-Screen`.

### 3.3 UI

- Màn Quản lý văn bản `/document-management/38554/view`: chỉ có nút "Xem văn bản" (`out/d59a-qd-410-view-a.png`).
  - Màn này nhúng workspace với `[externalApprovalManaged]="true"` (`document-management-detail.component.html:106`). Với cờ này, `canCancelDocument` luôn false, nên nút Hủy không bao giờ hiện, có hay không có D59-a.
- Cây tiến trình `/document-dynamic/menu/NHAP_HANG_QT/38554?...`: chọn node 410/QĐ-CDTNN thì form Đã duyệt không có nút Hủy (`out/d59a-410-that.png`).
  - Tôi đã chạy một lần đối chứng: sửa cờ `cancelLocked=false` ngay trong trình duyệt (`out/d59a-410-doi-chung-cancelLocked-false.png`). Kết quả cũng không có Hủy. Lần đối chứng này không tạo được khác biệt vì trang không gọi GET chi tiết 38554: `readOnlyRecord=true` làm `loadCancelLock` dừng sớm.
- Kết luận UI: nút Hủy **không hiện**, nhưng nút bị ẩn bởi `readOnlyRecord` / `externalApprovalManaged`, không chứng minh được là nhờ `cancelLocked`. Lớp chặn thật là API (3.1), và lớp này ĐẠT.
- Trên ảnh có toast "Danh sách chọn của trường REPLACED_DOC_NO đang tải chậm". Lý do: harness đóng context khi `field-options/batch` còn đang chạy ("Request context disposed"), không phải lỗi BE.

## 4. Số lần gọi BE local (harness)

Các request ghi và đọc chính (`save-and-submit`, `documents/upload`, `PUT cancel`, GET chi tiết, `row-flags`, `lookup/search`) đi thẳng tới `http://localhost:8104` / `http://localhost:8103` qua `ctx.request`. URL đầy đủ có in trong log từng lần chạy. Bộ đếm `CE_LOCAL hits` / `INV_LOCAL hits` chỉ đếm request của trình duyệt.

| Lần chạy | CE_LOCAL hits | INV_LOCAL hits | BLOCKED |
|---|---|---|---|
| probe (đọc) | 2 | 0 | [] |
| lookup trước (đọc) | 3 | 4 | [] |
| book trước (đọc) | 2 | 0 | [] |
| create 312 (ghi, 400) | 2 | 0 | [] |
| create 309 → 38554 (ghi) | 2 | 0 | [] |
| d59a-read + UI QLVB | 7 (gồm `GET /api/business-minutes/38554?includeDocument=false`, `/render?code=QDNH&id=38554`) | 0 | [] |
| d59a-ui (cây, 2 lần) | 7 / 7 (gồm `/38554/decision-tree`, `field-options/batch`) | 0 | [] |
| d59a-cancel (ghi 1 request) | 2 | 0 | [] |
| lookup sau (đọc) | 3 | 4 (`stock-movement-lookup/search` ×3) | [] |

## 5. Ảnh hưởng thông báo VIS-1812 (09:29 23/12)

Không ảnh hưởng. Mọi chứng từ dùng trong E2E đều Đã duyệt, và 410/QĐ-CDTNN do chính admin_dtnn lập, nên VIS-1812 (Dự thảo / Chờ duyệt) không ẩn chứng từ nào.

## 6. Bug / nghi vấn

- Không thấy bug chặn trong D59-a / D59-b.
- Nghi vấn nhẹ: response `save-and-submit` trả `cancelLocked=false` cho QĐ xử lý vừa Đã duyệt (mục 3.2). Chưa sửa.
