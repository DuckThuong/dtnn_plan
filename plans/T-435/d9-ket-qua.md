# D9 — Kết quả E2E giao diện: node Chi cục của nhánh ĐCNB (T-447, 17/12/2026)

Đề: `plans/T-435/d9-e2e-de-bai.md`. Mã D9: BE `2241af082`. Chạy trên FE :4400 + config-engine jar riêng (commit `7078369fd`, đã chứa D9), DB DEV.

| Ca | Kết quả | Người chạy |
|---|---|---|
| A — Lương thực tự tạo | ĐẠT (chưa chạy riêng Muối) | LINHDT101 |
| B — lưới chỉ có điểm kho của Chi cục khác | KHÔNG CHẠY ĐƯỢC trên giao diện, chỉ có unit test | LINHDT101 |
| C — sửa Đơn vị ban hành | KHÔNG CHẠY ĐƯỢC trên giao diện, chỉ có unit test | LINHDT101 |
| D — Vật tư tự tạo | ĐẠT | THUONGTD6 |
| E — 36097, 22220 | ĐẠT | THUONGTD6 |
| E — 11243 | CHƯA QUAN SÁT ĐƯỢC node 205 trên cây | THUONGTD6 |
| F — 35486, 18673 | ĐẠT | THUONGTD6 |

Chi tiết A, B, C: `plans/T-447/abc/ket-qua-ABC.md`; D, E, F: `plans/T-447/def/ket-qua-DEF.md`. Trưởng nhóm đã đọc lại `DOC_HEADER` (theo `BRANCH_KEY`), log và mã; không tự chạy lại kịch bản.

**Giới hạn chung:** ở A và D, điểm kho trong lưới cùng Chi cục với Đơn vị ban hành. Vì vậy chưa có ca giao diện nào phân biệt được "node theo Đơn vị ban hành" với "node theo điểm kho"; phần này chỉ có unit test.

## A
QĐ 38296, Đơn vị ban hành Chi cục DTNN khu vực III: `BRANCH_KEY` = `38296:90055`, cây hiện đúng node. Đã xoá mềm (`STATUS=0`).

## B, C
- Với hai tài khoản đã thử, ô Đơn vị ban hành tự điền và bị khoá: `luong_chicuc3` ra Chi cục DTNN khu vực III, `admin_dtnn` ra Cục Dự trữ Nhà nước và Loại văn bản "QĐ điều chuyển giữa các Chi cục".
- B: với `luong_chicuc3`, danh sách điểm kho lọc theo Đơn vị ban hành, chỉ trả điểm kho Vũ Thư, nên không đưa được điểm kho của Chi cục khác vào lưới (theo báo cáo của thành viên, không có log riêng).
- C: vào Chỉnh sửa bản 38296, ô Đơn vị ban hành vẫn khoá.
- Không ghi qua API để ép hai ca này, vì luật của việc chỉ cho lưu qua form.
- Unit test `DocDecisionTreeServiceImportRulesTest`: 32 ca, 0 lỗi (tệp xml sẵn có, chạy 16:44 ngày 17/12; trưởng nhóm đọc, không chạy lại). Ca B: `newSelfRaisedBranchTakesTheIssuerBranchEvenWhenTheGridHasNoWarehouseOfIt`. Ca C: `unissuedSelfRaisedDecisionFollowsItsChangedIssuer`. Nhánh đã mở giữ mã: `openedSelfRaisedBranchKeepsTheBranchOfItsStoredKey`.
- `DocDecisionTreeService`, `DocBranchScope` và tệp test này không đổi từ `2241af082` tới HEAD `84d455360`.

## D
QĐ 38294, Đơn vị ban hành Chi cục DTNN khu vực III: `BRANCH_KEY` = `38294:90055`, cây hiện đúng node. Đã xoá mềm (`STATUS=0`). Điểm kho trong lưới cùng Chi cục với Đơn vị ban hành, nên ca này không tách được hai cách suy (xem Giới hạn chung).

## E — 11243
- DB: `11243:205` còn nguyên trên 11244, 12822, 12830.
- Cây trả 0 nhánh với `admin_dtnn`. Theo mã, luật `BRANCH_VIEW_OWN_UNIT_ONLY` ẩn nhánh ngoài quyền kho của người xem (`DocDecisionTreeService.scopedBranches`, `DocBranchUserScope.canView`); đoạn này có từ trước, D9 không sửa. Chưa chạy bản tắt luật để so.
- 14 tài khoản DEV nhóm có mật khẩu đều đã được cấp quyền kho; không quyền nào còn hiệu lực nằm ở 204, 205, 206, 207, 254. Tài khoản chưa có quyền kho nào thì theo mã sẽ thấy node này (đính chính câu "mọi tài khoản đều không thấy" trong `ket-qua-DEF.md`).
- Theo mã, `placeChild` / `placedBranchId` lấy mã nhánh đã lưu trước Đơn vị ban hành. Đây là đọc mã, không phải quan sát trên giao diện.

LEAD chốt 17/12: chấp nhận "chỉ xác nhận ở DB, chưa quan sát trên cây", không cấp quyền hay tắt luật để xem.

## Tồn đọng — 18724 (ca F) không có node trên cây 18673
LEAD chốt 17/12: ghi tồn đọng, không tra thêm trong việc này. Ghi nhận đến lúc chốt: không phải do D9. FE (`import-tree-branch-nodes.ts`, `buildBranchChildren`) chỉ vẽ QĐ hết hiệu lực và văn bản phụ làm node con; QĐ hiện hành chỉ có một số đặt lên node Chi cục (ở đây 893/QĐ-CC-HN). 18724 là QĐ Dự thảo thứ hai nên không có node riêng. Kết luận từ đọc mã.
