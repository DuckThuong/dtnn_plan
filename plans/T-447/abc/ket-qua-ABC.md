# T-448 — Kết quả D9 ca A, B, C (17/12/2026)

Môi trường: FE :4400, config-engine :8115 (jar `ce-t447.jar`, commit `7078369fd`), DB DEV. Ghi dữ liệu `-Write 1` bằng tài khoản `luong_chicuc3` (Chi cục DTNN khu vực III, X = 90055). Mọi lần chạy `CE_LOCAL hits` > 0 và trỏ `:8115`. Đã tắt :8115 sau khi xong. Mọi đường `submit / save-and-submit / approve / reject / cancel / start / finish` đều bị chặn (`BLOCKED []`, không có bước nào bị chạm).

| Ca | Kết quả |
|---|---|
| A (Lương thực) | **ĐẠT** |
| B | **KHÔNG CHẠY ĐƯỢC qua giao diện** (xem dưới) |
| C | **KHÔNG CHẠY ĐƯỢC qua giao diện** (xem dưới) |

## A — Lương thực, QĐ ĐCNB Chi cục tự tạo (Dự thảo)
- Tạo qua FORM Căn cứ quản lý hàng → Thêm mới → **Lưu** (không Lưu và gửi trình): Nhập hàng · Lương thực · Điều chuyển nội bộ · Quyết định · Cấp Chi Cục · Loại văn bản `QĐ điều chuyển nội bộ Chi cục` · Đơn vị ban hành = `Chi cục DTNN khu vực III` (form tự điền và khoá) · lưới 1 dòng: Điểm kho Vũ Thư (WAREHOUSE 90056, cha 90055), Gạo trắng thơm, **Đến**, SL 1. Trích yếu `[T447-A] E2E D9 ca A: …`.
- Bản tạo: **id 38296**, `DOC_NO` 30/QĐ-CC-KV3, `DuThao`, `DATA_SOURCE=LOCAL`. Toast "Lưu chứng từ thành công."
- DB: `BRANCH_KEY` = **`38296:90055`**; DOC_ATTR `ISSUING_ORG_NAME` = `Chi cục DTNN khu vực III`, `GOODS_CATEGORY_CODE` = `LT`, `DECISION_KIND` = `QĐ điều chuyển nội bộ Chi cục`.
- Cây (API `decision-tree`): `treeKey SELF:38296`, 1 nhánh `branchUnitId 90055` "Chi cục DTNN khu vực III", `branchKey 38296:90055`, QĐ 38296 (`branchOpening true`). DOM `cdtnn-process-tree`: `1 | Chi cục DTNN khu vực III | (30/QĐ-CC-KV3) | Chưa thực hiện`. Ảnh `a-cay-38296.png`.
- Xoá: nút **Xóa** trên giao diện → `DELETE /business-minutes/delete/38296` 200. SELECT lại: `STATUS = 0` (xoá mềm), `BRANCH_KEY` vẫn `38296:90055`. Không còn bản `[T447-A]` nào khác. Id ghi ở `tao-moi.tsv`.
- Hạn chế: điểm kho trong lưới cùng Chi cục với Đơn vị ban hành, nên ca A không tách được "theo Đơn vị ban hành" khỏi "theo điểm kho". Chưa chạy riêng Muối (chỉ Lương thực).
- Log: `log-a-tao.txt`, `log-a-cay.txt`, `log-a-xoa.txt`; kịch bản `a-tao.cjs`, `a-cay.cjs`, `a-xoa.cjs`.

## B — lưới CHỈ có điểm kho của Y, Đơn vị ban hành X: KHÔNG CHẠY ĐƯỢC
Form không cho dựng được tình huống này, nên không có câu chặn để ghi nguyên văn:
- Ô **Đơn vị ban hành** bị khoá theo tài khoản đăng nhập (`p-disabled`, `aria-disabled="true"`) ở cả Thêm mới lẫn Chỉnh sửa. `luong_chicuc3` → luôn "Chi cục DTNN khu vực III"; `admin_dtnn` → luôn "Cục Dự trữ Nhà nước", Loại văn bản tự đặt thành "QĐ điều chuyển giữa các Chi cục" và cũng khoá (không có `QĐ điều chuyển nội bộ Chi cục`).
- Ô **Tên điểm kho** trong lưới là chữ, không có danh sách chọn. Nguồn là `field-options/batch` với `params: {ISSUING_ORG_NAME: "Chi cục DTNN khu vực III"}` → chỉ trả `[{"value":"90056","label":"Điểm kho Vũ Thư"}]`. Tức điểm kho luôn bị lọc theo Đơn vị ban hành; không thể đưa điểm kho của Y vào lưới khi ĐVBH là X.
- Muốn ép ca này phải ghi bằng API (luật ghi dữ liệu của việc cấm: `api(...)` chỉ để đọc / xoá). **Không làm.**
- Bù: logic BE đã có unit test — `DocDecisionTreeServiceImportRulesTest.newSelfRaisedBranchTakesTheIssuerBranchEvenWhenTheGridHasNoWarehouseOfIt` (lưới chỉ có điểm kho Chi cục A, ĐVBH Chi cục B → node B, `branchKeyOf` = `22:20`) và `selfRaisedDecisionBranchIsTheIssuerBranchNotTheFirstWarehouseOfTheGrid`. Đây là kết quả ĐỌC test, tôi **chưa chạy lại** gradle (luật không chạy gradle); không tính là E2E.

## C — sửa Đơn vị ban hành của bản A sang Y rồi Lưu: KHÔNG CHẠY ĐƯỢC
- Bản A (38296) → nút **Chỉnh sửa** → các ô mở sửa được: Loại văn bản, Ngày ban hành, Trích yếu, Số văn bản căn cứ, Văn bản bị thay thế. **Đơn vị ban hành vẫn khoá** (`p-disabled`, `aria-disabled`, `tabindex=-1`); bấm vào bị `locator.click` quá 5 s vì phần tử bị vô hiệu (`log-c-click.txt`, ảnh `c-click.png`). Không có giá trị "trước → sau" nào để ghi.
- Cách khác trên giao diện (đăng nhập tài khoản Chi cục II để tạo bản của Y) không phải ca C — bản đó có `ISSUING_ORG_NAME` là Y ngay từ đầu, không "sửa".
- Bù: unit test `unissuedSelfRaisedDecisionFollowsItsChangedIssuer` (QĐ chưa ban hành, mã nhánh cũ `22:10`, đổi ĐVBH sang Chi cục 20 → node B) và `openedSelfRaisedBranchKeepsTheBranchOfItsStoredKey` (đã ban hành giữ `22:10`). Chỉ đọc, chưa chạy lại.

## Việc còn mở cho trưởng nhóm
1. B, C không thao tác được trên giao diện vì ĐVBH + điểm kho bị khoá theo đơn vị người dùng. Chọn: (a) chấp nhận phủ bằng unit test; (b) cho phép tôi ghi qua API trên bản `[T447-…]` tự tạo (ngoài luật hiện tại); (c) tài khoản có quyền ĐVBH khác Chi cục kho (nếu có).
2. Không sửa mã, không commit, không đổi Jira.
