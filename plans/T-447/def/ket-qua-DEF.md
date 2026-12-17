# T-449 — Kết quả D9 ca D, E, F (17/12/2026)

Môi trường: FE :4400, config-engine :8116 (jar `ce-t447.jar`, commit `7078369fd`), DB DEV. E, F chạy `-Write 0` (tài khoản `admin_dtnn`); D chạy `-Write 1` (tài khoản `luong_chicuc3`, Chi cục III). Mỗi lần chạy `CE_LOCAL hits` > 0 và trỏ `:8116`. Đã tắt :8116 sau khi xong.

| Ca | Kết quả |
|---|---|
| D | **ĐẠT** |
| E — 36097, 22220 | **ĐẠT** |
| E — 11243 (node 205 đã ngừng) | **KHÔNG QUAN SÁT ĐƯỢC** (xem dưới) |
| F — 35486, 18673 | **ĐẠT** |

## D — Vật tư, QĐ ĐCNB Chi cục tự tạo (Dự thảo)
- Tạo qua FORM Căn cứ quản lý hàng → Thêm mới → **Lưu** (không Lưu và gửi trình): Nhập hàng · Vật tư · Điều chuyển nội bộ · Quyết định · Cấp Chi Cục · Loại văn bản `QĐ điều chuyển nội bộ Chi cục` · Đơn vị ban hành = `Chi cục DTNN khu vực III` (X = 90055, form tự điền theo tài khoản) · lưới 1 dòng: Điểm kho Vũ Thư (WAREHOUSE 90056, cha = 90055), Bè nhẹ cứu sinh, **Đến**, SL 1. Trích yếu `[T447-D] E2E D9 ca D…`.
- Bản tạo: **id 38294**, `DOC_NO` 29/QĐ-CC-KV3, `DuThao`, `DATA_SOURCE=LOCAL`.
- DB: `BRANCH_KEY` = **`38294:90055`**; DOC_ATTR `ISSUING_ORG_NAME` = `Chi cục DTNN khu vực III`, `GOODS_CATEGORY_CODE` = `VT`.
- Cây (API `decision-tree`): `treeKey SELF:38294`, 1 nhánh `branchUnitId 90055`, `branchKey 38294:90055`, QĐ 38294 trong nhánh. DOM cây (`cdtnn-process-tree`): `1 | Chi cục DTNN khu vực III | Chưa thực hiện`. Ảnh `d-cay-38294.png`.
- Xoá: nút **Xóa** trên giao diện → `DELETE /business-minutes/delete/38294` 200. SELECT lại: `STATUS = 0` (xoá mềm), `BRANCH_KEY` vẫn `38294:90055`. Không còn bản `[T447-D]` nào có `STATUS=1`. Id ghi ở `tao-moi.tsv`.
- Hạn chế: điểm kho ở lưới cùng Chi cục với Đơn vị ban hành, nên ca này không tách được "theo Đơn vị ban hành" khỏi "theo điểm kho" (ca B của thành viên 1 làm việc đó).
- Log: `log-d-tao.txt`, `log-d-cay.txt`, `log-d-xoa.txt`; kịch bản `d-tao.cjs`, `d-cay.cjs`, `d-xoa.cjs`.

## E — nhánh có sẵn (chỉ đọc)
So `decision-tree` (API, `log-ef-api.txt`) và DOM (`log-ef-cay.txt`, `cay-<id>.png`) với `DOC_HEADER.BRANCH_KEY` trong DB (chỉ tính `STATUS=1`).

- **36097** (LT, `SELF:36097`): 1 nhánh `6` "DTNN khu vực I", `branchKey 36097:6`. QĐ: 36097, 36102 — khớp DB. Chứng từ: 16 bản (36151, 36424, 36590, 37560, 37580, 37727, 37745, 38148, 36182, 36203, 36350, 36359, 36382, 36393, 36614, 38248) — khớp đủ DB `36097:6`; 3 bản `STATUS=0` (36557, 37566, 37581) không hiện đúng. DOM: `1 | DTNN khu vực I | (1524/QĐ-CC-HN) | Đang thực hiện | … 14 Báo cáo kết quả`.
- **22220** (Vật tư, `SELF:22220`): 1 nhánh `6`, `branchKey 22220:6`. QĐ 22220, 22281; chứng từ 23359, 23366, 23369, 23371, 23381, 23383, 23384 — khớp đủ DB. DOM: `QĐ điều chuyển nội bộ Chi cục (940/QĐ-CC-HN) Hoàn thành | DTNN khu vực I (951/QĐ-CC-HN) Hoàn thành | …`.
- **11243** (`GRID:11243`): DB còn `BRANCH_KEY = 11243:205` trên 11244, 12822, 12830 (không đổi), lưới QĐ Cục có dòng Đến 205 (WAREHOUSE 205 `STATUS=0`, cha 204) và dòng Đi 6. Cây trả về **0 nhánh** (API) và DOM chỉ có `1 | QĐ điều chuyển giữa các Chi cục | (QDNH/1947/2026/KV1) | Đang thực hiện`.
  - **Chưa quan sát được node 205.** Nguyên nhân tìm ra: luật `BRANCH_VIEW_OWN_UNIT_ONLY` (AP_DOMAIN, `STATUS=1`, VALUE=IMPORT) lọc nhánh theo quyền xem của người xem (`DocBranchUserScope.canView` qua `applyUserScope`). `admin_dtnn` có quyền kho 5, 6, 9; kho 205 nằm dưới 204, không thuộc cây của 5; `WAREHOUSE_PERMISSION` không có ai có quyền ở 205/206. Nên mọi tài khoản hiện có đều không thấy node 205. Đây là lọc theo quyền xem, không nằm trong mã D9 (`selfUnitOf`/`branchOfIssuer`) — **[Inference]** vì chưa chạy bản không bật luật để so.
  - Để quan sát: cấp tạm quyền xem kho 205 cho một tài khoản (ghi DB — ngoài phạm vi), hoặc tắt luật ở môi trường thử. Cần trưởng nhóm quyết định.
  - Phần "11243 vẫn là 205" chỉ xác nhận được ở DB (mã nhánh không đổi), chưa ở cây.

Lưu ý khác ở E (không phải lỗi D9, ghi để đối chiếu): 18673 xem ở F.

## F — giữa các Chi cục (chỉ đọc)
- **35486** (`GRID:22022,35486`): lưới QĐ Cục (DB): dòng 1 Chi cục **6, Đi**; dòng 2 Chi cục **90070, Đến**. Cây: chỉ 1 nhánh `90070` "Chi cục DTNN khu vực II", `branchKey 35486:90070`; **không có node Chi cục 6**. QĐ trong nhánh 37122 (03/QĐ-CC-KV2, `branchOpening true`), chứng từ 37125 — khớp DB `35486:90070`. `viewOnly true` với `admin_dtnn` (không có quyền thao tác 90070). DOM: `1184/QĐ-TTg → QĐ điều chuyển giữa các Chi cục (08/QĐ-DTNN) → Chi cục DTNN khu vực II (03/QĐ-CC-KV2) → …`.
- **18673** (`GRID:18673`): lưới (DB): 1 dòng Chi cục **6, Đến**. Cây: 1 nhánh `6`, `branchKey 18673:6`. QĐ trong nhánh: 18674 (Đã thay thế, `BRANCH_KEY` trên chính QĐ trống), 21815, 18724; văn bản phụ 20431 (841/QĐ-CC-HN, giao nhiệm vụ); chứng từ 19040, 19066, 19270, 19273, 19277, 19282, 19299, 19300 — khớp đủ DB `18673:6` (19274 `STATUS=0` không hiện đúng).
  - Chỗ lệch nhỏ: 18724 (727/QĐ-CC-HN, Dự thảo) có trong `decisions` của API nhưng **không thấy trong DOM cây**; chưa xác định lý do (**chưa quan sát**, không suy ra). 18674 không mang `BRANCH_KEY` trong DB nhưng vẫn xếp vào nhánh 6 theo luật cũ — đúng dữ liệu gốc đã ghi ở `huong-dan.md`.

## Việc còn mở cho trưởng nhóm
1. 11243: chọn cách quan sát node 205 (cấp quyền xem tạm hoặc chấp nhận "chỉ xác nhận ở DB").
2. 18724 không hiện trên DOM — có cần tra không.
3. Không sửa mã, không commit, không đổi Jira.
