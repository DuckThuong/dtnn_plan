# T-418 (T-394a) — Verify BBKK: D21 (= V84-Q14) + D23 (verify Q19) — 17/12/2026

Phạm vi theo tiêu đề việc: **chỉ D21 và D23**. D5/D13/D4-E2E có trong AC-1 nhưng không nằm ở tiêu đề → không làm, ghi rõ ở mục 4.

⚠ Phương pháp: **chạy lại đúng câu SQL cấu hình trên DB DEV (MCP oracle, chỉ đọc), thay bind bằng giá trị thật**. KHÔNG đăng nhập SSO, KHÔNG mở form / không tạo chứng từ ⇒ chưa phải E2E giao diện. Không có DOM; "giá trị" dưới đây là kết quả SQL.

## D21 (= V84-Q14) — BBKK chỉ nạp dòng tồn khớp cặp (điểm kho × tên hàng của QĐ)

**Kết luận: KHÔNG ĐẠT (lệch đặc tả BA) — đề xuất task Update DB/BE.**

Đặc tả: `docs/business/.../quyet-dinh/chi-cuc-bb-kk.md:69` — "chỉ nạp hàng có Tên hàng trong bảng của QĐ kiểm kê mở nhánh … áp theo cặp (điểm kho × tên hàng) của từng dòng QĐ".

Bằng chứng:
1. `DOC_TYPE_GRID` 1196 (STOCKTAKE_RESULT, SOURCE_KIND=SQL, UPDATED_BY `bbkk-ngan-lo-dong-261215`): câu nguồn chỉ lọc `m.WAREHOUSE_ID IN (cây con của LOT/COMPARTMENT/STOREHOUSE/WAREHOUSE_ID)` + `:CATEGORY_CODES`. **Không có bảng/đối chiếu nào tới dòng của QĐ kiểm kê** (không JOIN DOC_GRID_ATTR / DOC_CROSS_REF).
2. `DOC_TYPE_GRID_PARAM` của 1196: **0 dòng** ⇒ không có tham số nào truyền hàng QĐ vào.
3. `STOCKTAKE_ITEM_KEY` (DOC_TYPE_FIELD 23797) cũng không lọc theo QĐ (chỉ theo ROW_LOT_ID / CATEGORY_CODE).
4. BE: `grep STOCKTAKE_RESULT|STOCKTAKE_ITEM_KEY` trong `config-engine-service/src/main/java` chỉ ra `DocStocktakeRowLotGuard` (kiểm cây vị trí), không lọc theo hàng QĐ.
5. Phần "kho × hàng" của chính lưới đúng ở mức vị trí (chạy SQL lưới, mốc SYSDATE):
   - Lô 311 "G1 Lô LT 02" ⇒ Gạo tẻ trắng các loại (15000, SL 60) + Muối ăn (10000, SL 36200) — đúng 2 hàng có tồn của lô (khớp `SO_HANG=2`).
   - Lô 323 "G3 Lô LT 02" ⇒ chỉ Muối ăn (10000, SL 48000) — khớp `SO_HANG=1`; không lẫn hàng của lô 311.
   ⇒ Lọc theo ĐIỂM KHO đúng; thiếu lọc theo TÊN HÀNG của QĐ: QĐ chỉ liệt kê Muối ăn cho điểm kho chứa lô 311 thì BBKK vẫn nạp cả Gạo.

Chưa làm: ca E2E giao diện (QĐ kho A×X, kho B×Y) — cần tạo QĐ + BBKK trên DEV. [Unverified] có cơ chế lọc ở FE; chưa đọc FE.

**Đề xuất Bug/Update DB**: "BBKK lưới 1196 (+ 23797) lọc thêm theo (điểm kho × tên hàng) trong bảng QĐ kiểm kê mở nhánh; QĐ không có hàng ở lô ⇒ bảng rỗng + câu 'Chưa có hàng để kiểm kê'". Cần SA/BA chốt cách lấy bảng QĐ vào câu SQL (tham số mới ở DOC_TYPE_GRID_PARAM hay BE) — thuộc SA.

## D23 (verify Q19) — Tên hàng của dòng thêm

**Kết luận: ĐẠT ở mức SQL, kèm 1 quan sát cần BA/SA xem.**

Nguồn: nhánh `NH_SOURCE_ROW<>'1'` của DOC_TYPE_FIELD 23797 (có `ROW_LOT_ID`), chạy với bind ROW_LOT_ID:
- Lô trống 231 "E2E Lô 07" (không có STOCK_MOVEMENT / STOCK_INVENTORY): **45** mặt hàng lá = đúng tổng mặt hàng lá đang hiệu lực toàn hệ thống (45) — chưa áp `CATEGORY_CODES` vì không có nhóm hàng trong bind ⇒ phần lọc theo loại hàng chưa kiểm.
- Lô có hàng 311: chỉ trả **Muối ăn (1515|0)**.
- ⚠ Quan sát: lô 311 còn tồn **Gạo tẻ trắng các loại** (1503, là hàng CHA của 1519 "Gạo tẻ trắng") — lưới nạp dòng Gạo nhưng ô Tên hàng của dòng thêm KHÔNG có Gạo vì điều kiện "mặt hàng lá". BA nói "lô đang có hàng chỉ cho thêm đúng mặt hàng đó" ⇒ với hàng cha có tồn, không thêm được dòng hàng thừa Gạo. Dữ liệu tồn ở hàng không lá có thể là dữ liệu test; cần BA xác nhận có coi là lỗi không.

## AC
- AC-1: D21 KHÔNG ĐẠT (có đề xuất Bug ở trên); D23 ĐẠT ở mức SQL (không phải DOM). D5/D13/D4-E2E: không thuộc tiêu đề T-418 → chưa làm.
- AC-3: `tao-moi.tsv` cùng thư mục — **không tạo dữ liệu DEV nào** (chỉ đọc).

## 4. Chưa làm / hạn chế
- Không chạy giao diện (SSO/Playwright), không tạo QĐ/BBKK.
- D5, D13, D4-E2E: ngoài tiêu đề việc.
