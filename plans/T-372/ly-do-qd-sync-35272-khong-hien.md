# Vì sao QĐ SYNC 35272 không hiện ở ô "Số văn bản căn cứ" của Chi cục (T-372 / PM-2543)

Ngày 16/12/2026, DEV (MCP oracle, chỉ SELECT — không ghi gì).

## Nguồn dữ liệu của ô
`DOC_TYPE_FIELD` QDNH.DECISION_NO ("Số văn bản căn cứ"), SOURCE_KIND=SQL, đọc từ `V_QDNH_INFO` JOIN `DOC_HEADER`.
Với Chi cục tạo QĐ giao nhiệm vụ cho điểm kho (`ISSUER_LEVEL=4`, `DECISION_KIND='Quyết định giao nhiệm vụ nhập hàng cho các điểm kho'`), một QĐ gốc chỉ hiện khi đủ TẤT CẢ:

| # | Điều kiện | 35272 `SYNC-261130-NN-NH-LT-040/QĐ-TTg` | Kết quả |
|---|---|---|---|
| 1 | `DIRECTION='IMPORT'`, `APPROVAL_STATUS='DaDuyet'`, `REPLACED=0` | IMPORT / DaDuyet / 0 | đạt — **không phải lọc theo trạng thái** |
| 2 | Hàng: `CATEGORY` rỗng/`-`/trùng nhóm hàng; `METHOD_N` rỗng/`-`/trùng hình thức | LT / NHAP_DTHAU | đạt |
| 3 | **Cấp đơn vị `v.LVL='3'`** (ISSUER_LEVEL của QĐ gốc = Cục) | `LVL='1'` (Cấp Nhà Nước, Thủ tướng) | **LOẠI** |
| 4 | **Loại văn bản**: `IMPORT_BRANCH_ROOT_LIMITED_KIND` của PROCESS_KEY (NHAP_LTM_DTHAU ⇒ `Công văn nhập hàng` hoặc `Quyết định giao chỉ tiêu kế hoạch nhập hàng`) chứa `v.KIND` | `DECISION_KIND` = NULL | **LOẠI** |
| 5 | Vị trí: `DOC_NO` ∈ `V_NH_LOCATION_SOURCE` có WAREHOUSE_ID thuộc DOWN của Chi cục (`w.NAME=:ISSUING_ORG_NAME`) | WAREHOUSE 6 (CC-HN, có self-DOWN) | đạt |

⇒ 35272 bị loại bởi **cấp đơn vị (LVL=1, chỉ hiện cho ISSUER_LEVEL 2/3) và loại văn bản (KIND NULL)**; KHÔNG phải trạng thái. Dữ liệu SYNC 1xx dòng "SYNC-261130-NN-*" (LVL 1, KIND NULL) và "SYNC-261130-BO-*" (LVL 2, KIND NULL) đều bị lọc giống vậy khi Chi cục chọn.

## Yêu cầu cho QĐ gốc SYNC mới (để không bị lọc)
- DOC_ATTR `ISSUER_LEVEL='3'`, `DECISION_KIND='Quyết định giao chỉ tiêu kế hoạch nhập hàng'` (hoặc `Công văn nhập hàng`), `GOODS_CATEGORY_CODE='LT'`, `ISSUING_ORG_NAME`.
- DOC_HEADER `DATA_SOURCE='SYNC'`, `APPROVAL_STATUS='DaDuyet'`, `STATUS=1`, `PROCESS_KEY='NHAP_LTM_DTHAU'`, `METHOD='NHAP_DTHAU'`.
- Lưới `ALLOCATION` có `BRANCH_UNIT_ID` (hoặc WAREHOUSE_ID) thuộc DOWN của CC-HN (đơn vị 6).
- Chỉ QĐ `LVL=3` (Cục) hiện cho Chi cục; seed TEST-NHKH-LT-01/QĐ-CDTNN (38064) đúng dạng này nhưng trỏ CC-KV3 (90055), không phải CC-HN.

## Phát hiện thêm
- Danh mục hàng DEV được seed lại 16/12 10:03 (`song-xuan-seed-danh-muc-hang-261216`): **GOODS_ID 8 và 16 không còn**. "Gạo tẻ" hiện là 1503 (nhóm) / 1519 "Gạo tẻ trắng" (cat 77, UOM 5). Seed TEST-NHKH-LT-01 còn trỏ GOODS_ID=8 (mồ côi). Cần anh xác nhận id Gạo tẻ muốn dùng (script đang đặt 1519).
- Hôm nay chưa có chứng từ nào do thuongtd6 tạo trên DEV (đã SELECT) — T-372 chưa ghi gì.

## Script dry-run
`seed-sync-qd-cuc-cchn-DRYRUN.sql` — mặc định `v_apply=FALSE` (ROLLBACK), CHƯA CHẠY.
