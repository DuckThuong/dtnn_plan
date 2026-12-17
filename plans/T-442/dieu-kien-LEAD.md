# T-442 (D56) — Chốt của LEAD, 17/12/2026

Hướng (1): mọi chứng từ nhánh ĐCNB lấy Số QĐ theo gốc cây; nhóm 3 sửa cả BE, FE và script.
Căn cứ: `0-thiet-ke-tong-quan.md` §4.4.1 (:559, :566; đoạn "Khóa liên kết chứng từ ↔ nhánh = mã nhánh").

## Phạm vi tệp
- Sửa: `DocExecutionStatusService`, `DocImportQuotaService`, `DocDecisionBranchGuard`, `DocBranchKeyService` (nếu cần), FE `import-tree-branch-nodes.ts`, script.
- KHÔNG sửa `DocDecisionTreeService` (D9+D48, LEAD làm). Cần đổi thì nhắn LEAD trước.

## A. Năm điều kiện bắt buộc
1. **Kiểm mã nhánh TRƯỚC khi gom theo `BRANCH_KEY`.** `DocBranchKeyService.compute` chép mã từ QĐ mà chứng từ căn cứ; QĐ cấp Cục không có mã thì rơi xuống `decisionTree.branchKeyOf`; `treeHint` chỉ dùng khi các bước trước đều rỗng. Đổi `DECISION_NO` sang gốc cây có thể làm `BRANCH_KEY` trống hoặc sai nhánh. Phải có test: chứng từ gắn QĐ Cục / QĐ ĐCNB Chi cục nhận đúng mã `<id QĐ mở nhánh>:<id Chi cục>`, gồm ca một QĐ Cục có 2 Chi cục Đến và ca một Chi cục có 2 QĐ giao NV.
2. **`requireSameBranch`:** sửa chứng từ ĐCNB cũ đang gắn QĐ giao NV không được bị báo đổi nhánh.
3. **Cách gom** = hợp của cách duyệt cũ và chứng từ cùng `BRANCH_KEY`, khử trùng theo `DOC_HEADER_ID`. Giữ bộ lọc `otherImportProcess` và lọc hiệu lực / bản thay thế. `BRANCH_KEY` trống thì chạy như cũ.
4. **`DocDecisionBranchGuard`:** `requireBranchFinished` VÀ `requireBranchNotFinished` đều xét mốc Kết thúc ở QĐ mở nhánh (suy từ `BRANCH_KEY`). Chỉ sửa hàm đầu thì nhánh đã Kết thúc vẫn lập thêm được chứng từ gắn QĐ Cục.
5. **Không đổi hành vi khác:** các hình thức nhập khác và LT·Muối ngoài ĐCNB giữ nguyên, có test khoá.

## B. Script và nhánh đang chạy
1. Thêm kind 'QĐ điều chuyển giữa các Chi cục' cho BKCH 32677, BBGN 27659, BBXNKL 5477, TBNH 31594, BCKQ 5579; sửa nguồn BBĐC 34462. Chỉ áp cho `NHAP_DCNB` / `NHAP_DCGCC`. Có ROLLBACK, mã dry-run, kiểm mẫu cũ trước khi sửa.
2. 32677, 27659, 5477, 34088 có điều kiện `EXISTS V_NH_LOCATION_SOURCE`: SELECT kiểm với một QĐ Cục thật; QĐ không có trong view thì thêm kind vẫn bị loại.
3. Nhánh đã có ít nhất một chứng từ còn hiệu lực gắn QĐ giao NV thì chứng từ mới tiếp tục dùng số đó tới hết nhánh; nhánh chưa có chứng từ nào thì dùng gốc cây. Quyết theo đúng `BRANCH_KEY`, không theo ngày. Không cập nhật dữ liệu cũ. Test cả hai ca và ca nhánh chỉ còn chứng từ Đã hủy / Từ chối. (Đã báo @thuongtd6; nếu anh đổi ý LEAD sẽ nhắn lại.)
4. Không sửa 31580, 31582. Ô PNK 34092 đang `STATUS=0`; nếu PNK lấy Số lệnh từ ô khác thì kiểm ô đó.

## C. Bàn giao
- BE và FE commit cùng lượt, không commit FE trước. Không push.
- Script gửi LEAD chạy DEV; nhóm không tự chạy.
- E2E local: thực nhập khác 0; popup Kết thúc liệt kê đủ chứng từ Chờ duyệt / Dự thảo; lập được BCKQ sau Kết thúc. Chỉ ghi lên chứng từ tự tạo, chốt id trước khi lưu.
