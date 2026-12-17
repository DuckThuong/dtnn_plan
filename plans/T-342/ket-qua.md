# T-342 (PM-2540) — Tổng hợp 15/12/2026

| AC | Việc con | Kết quả |
|---|---|---|
| AC-1 dropdown Văn bản bị thay thế | T-348 (Phần A) — đã duyệt | Commit backend `5ef5465d7` fix(config-engine): [PM-2540] bỏ lọc căn cứ ở nguồn Văn bản bị thay thế QDNH, thêm lọc Hình thức/Loại hàng (script + ROLLBACK + `ReplacedDocSourceScriptTest`) |
| AC-2 duyệt VB thay thế | T-349 (Phần B) — đã duyệt | Đạt E2E local, không sửa code. Chi tiết `plans/T-349/ket-qua.md`. Tự kiểm DB DEV: 37878 20/QĐ-CC-KV3 DaDuyet REPLACED=1; 38178 27/QĐ-CC-KV3 DaDuyet REPLACED=0 |
| AC-3 test + câu hỏi BA | — | `gradlew :config-engine-service:test` → tests=3342 failures=0 errors=0. Câu hỏi BA: `plans/T-349/cau-hoi-ba.md` |

## Push + MR
- backend: push `thuongtd6/feat/update-qlnh` (1e14bb7a6..5ef5465d7), MR → main: https://gitlab.fis.vn/pb8-product/dtnn/code/backend/-/merge_requests/1255 (merge-tree với origin/main: không xung đột).
- Lần push này kèm cả các commit chưa push trước đó trên cùng nhánh (D-series, PM-2543 test `baa0d02b9`).
- fe-angular: không có commit PM-2540 ⇒ không push.

## Còn mở (chờ BA)
1. Thứ tự node: QĐ mới ở node Chi cục, QĐ cũ "Đã thay thế" ngay dưới (theo 0-thiet-ke-tong-quan.md:500) — ngược chữ "sau" trong AC.
2. Nhánh QĐ cũ đã Kết thúc rồi thay thế: chưa dựng E2E (Kết thúc không hoàn tác).
3. Ô Số QĐ của Lệnh nhập kho vẫn còn QĐ đã bị thay thế.
4. Ca 07/QĐ-CC-KV1 trên SIT: chưa kiểm được (Oracle SIT NJS-510).
