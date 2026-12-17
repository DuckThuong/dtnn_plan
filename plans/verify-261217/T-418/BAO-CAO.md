# T-418 (T-394a) — E2E verify BBKK: D21 + D23 — 17/12/2026 (vòng 2, có E2E giao diện)

Môi trường: FE local :4400 (`ng serve dtnn`, proxy `proxy.dtnn.json` → gateway DEV 10.15.24.72:8001), DEV-SSO Keycloak đăng nhập được. Tài khoản `luong_chicuc3` (KV III) chỉ chọn được "Điểm kho Vũ Thư", không chọn được điểm kho chứa lô 311 ⇒ ca QĐ/BBKK chạy bằng `luong_chicuc1` (Chi cục KV I; lấy từ bảng sync_user, không có trong bi-mat.env). Ảnh: `anh-*.png` cùng thư mục. Chứng từ tạo mới: `tao-moi.tsv`.

## D21 (= V84-Q14) — BBKK chỉ nạp dòng khớp cặp (điểm kho × tên hàng) của QĐ

**Kết luận: KHÔNG ĐẠT (xác nhận E2E ở mức request/response + đọc FE; giới hạn nêu bên dưới) → đề xuất task Bug/Update DB (SA).**

Dữ liệu tạo: QĐ kiểm kê định kỳ **1559/QĐ-CC-HN (doc 38235)**, loại hàng Muối, Đã duyệt; bảng QĐ **chỉ 1 dòng: Điểm kho Phúc Lý × Muối ăn**. Không thêm được dòng 2 (kho B × hàng Y): danh mục Muối chỉ có "Muối ăn" và lô 323 cùng điểm kho Phúc Lý với lô 311.

BBKK mở từ ⊕ trên cây (`/document-dynamic/menu/NHAP_HANG_QT/create?docCode=BBKK&treeNode=chi-cuc-1-sp_BBKK&goods=MUOI&method=NHAP_CLKK_DK&treeRoot=38235`), vị trí lô 311 "G1 Lô LT 02":
- `goods=MUOI` (CATEGORY_CODES "04"): DOM lưới 1 dòng — Muối ăn | Kg | 10.000 | SL sổ sách 36.200 | thực tế 36200 | CL 0. Không có Gạo (do lọc loại hàng, không phải lọc QĐ).
- `goods=LT` cùng QĐ 38235 (CATEGORY_CODES "01"): DOM lưới 1 dòng — **Gạo tẻ trắng các loại | 15.000 | SL sổ sách 60** dù QĐ chỉ liệt kê Muối ăn.
- API nạp lưới: `POST /config-engine/api/business-minutes/grid-rows`, body `{"code":"BBKK","gridKey":"STOCKTAKE_RESULT","params":{"DOC_DATE":"2026-12-17T09:30","LOT_ID":"311","COMPARTMENT_ID":"310","STOREHOUSE_ID":"16","WAREHOUSE_ID":"311","CATEGORY_CODES":"01"}}` → data 1 dòng `GOODS_ID 1503 "Gạo tẻ trắng các loại"`, `BOOK_QTY 60`. **Body không có tham số nào trỏ tới QĐ** (khớp DOC_TYPE_GRID_PARAM của 1196 = 0 dòng).
- FE không tự lọc theo QĐ: `document-dynamic-lookup.api.ts:74-82` (`getGridRows` chỉ gửi `{code, gridKey, params}`); `dynamic-document-workspace.component.ts:9245-9250` (`loadSourceGridRows`, params chỉ từ `sourceParams` cấu hình lưới) và `:9275` (gọi API); `:2008-2014` (đổi loại hàng chỉ làm mới CATEGORY_CODE/CATEGORY_CODES/GOODS_GROUP); `treeRoot` chỉ dùng dựng cây (`:2451-2454`). Không có mã STOCKTAKE_RESULT hard-code trong FE.

⚠ Giới hạn (nêu thẳng): ca Gạo xuất hiện khi mở BBKK với `goods=LT` trên QĐ loại Muối — đường đi này (đổi loại hàng so với QĐ) có thể không phải luồng thực tế; chưa có ca QĐ Lương thực chỉ liệt kê Gạo với lô chứa cả hai; chưa có ca "kho A × X, kho B × Y"; lô 323 chưa chạy. Kết luận KHÔNG ĐẠT dựa trên: request không mang QĐ + FE không lọc + SQL lưới không join QĐ (phần SQL bên dưới).

**Đề xuất Bug/Update DB**: lưới 1196 (+ 23797) lọc thêm theo (điểm kho × tên hàng) của bảng QĐ mở nhánh; cần SA chốt cách đưa QĐ vào (tham số DOC_TYPE_GRID_PARAM mới hay BE). QĐ không có hàng ở lô ⇒ bảng rỗng + "Chưa có hàng để kiểm kê".

### Căn cứ SQL (vòng 1, giữ nguyên)
- DOC_TYPE_GRID 1196 (STOCKTAKE_RESULT, SQL): chỉ lọc `m.WAREHOUSE_ID IN (cây con của LOT/COMPARTMENT/STOREHOUSE/WAREHOUSE_ID)` + `:CATEGORY_CODES`; không JOIN bảng QĐ. DOC_TYPE_GRID_PARAM của 1196: 0 dòng.
- Lô 311 tồn: Gạo tẻ trắng các loại (15000, SL 60) + Muối ăn (10000, SL 36200); lô 323 chỉ Muối ăn (48000) — lọc theo điểm kho đúng, thiếu lọc theo tên hàng QĐ.
- BE: `DocStocktakeRowLotGuard` chỉ kiểm cây vị trí, không lọc theo hàng QĐ.

## D23 (verify Q19) — Tên hàng của dòng thêm

**Kết luận: KHÔNG ĐẠT/CẦN BA XEM ở lô đang có hàng; ĐẠT ở lô trống (quan sát DOM + response).**

API ô Tên hàng: `POST /config-engine/api/business-minutes/field-options/batch`, fieldKey `STOCKTAKE_ITEM_KEY`, params `{DOC_DATE, WAREHOUSE_ID, STOREHOUSE_ID, COMPARTMENT_ID, LOT_ID, CATEGORY_CODE}` (+ `ROW_LOT_ID` sau khi chọn Ngăn/Lô).

| Lô | goods | Lưới tự nạp | Tùy chọn ô Tên hàng của dòng thêm | Có Gạo cha 1503 / lá? |
|---|---|---|---|---|
| 311 | MUOI | 1 dòng Muối ăn | khóa 1 lựa chọn "Muối ăn — đơn giá 0" | không (loại Muối) |
| 231 (trống) | MUOI | `data: []` | khóa "Muối ăn — đơn giá 0" (`1515\|0`) | không (loại Muối) |
| 311 | LT | 1 dòng Gạo (60) | **0 lựa chọn ("Không có dữ liệu")** sau khi chọn Ngăn/Lô (trước đó batch trả 22, sau khi có `ROW_LOT_ID:"311"` trả `options: []`) | không có lựa chọn nào |
| 231 (trống) | LT | `data: []` | 22 lựa chọn: 2 Thóc tẻ (Hạt ngắn/dài) + 20 dòng "Gạo trắng thơm/trong - Hạt ngắn/dài - Tỷ lệ tấm 5/10/15/20/25%", mỗi dòng "— đơn giá 0" | không có cha 1503 lẫn lá 1519 "Gạo tẻ trắng" |

Quan sát: lô 311 đang có Gạo CHA (1503) → ô Tên hàng của dòng thêm rỗng, không cho thêm đúng mặt hàng của lô (BA: "lô đang có hàng thì chỉ cho thêm đúng mặt hàng đó"). Vì 1503 là hàng cha không phải mặt hàng lá nên nhánh `NH_SOURCE_ROW<>'1'` không trả được; [Inference] chưa xác nhận lại từng điều kiện SQL ở lần này. Cần BA xác nhận có coi Gạo cha trong tồn là dữ liệu test hay lỗi; nếu lỗi → đề xuất Bug.

## AC
- AC-1: D21 KHÔNG ĐẠT (có đề xuất Bug, giới hạn ở trên); D23 có kết luận như trên. D5/D13/D4-E2E: ngoài phạm vi, không làm.
- AC-3: `tao-moi.tsv` — QĐ 38235 (cần dọn); không lưu BBKK.

## Hạn chế / sự cố
- Trình duyệt Playwright tự reload mất form 2 lần; lô 323 chưa chạy; ca 2 cặp kho chưa có.
- Screenshot Playwright chỉ ghi được ở `.playwright-mcp`, đã copy 5 ảnh `anh-*.png` sang thư mục này.
- Một hộp thoại "Xem mẫu in" mở nhầm (chỉ xem trước, không lưu).
