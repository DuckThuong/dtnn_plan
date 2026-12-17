# T-447 — Hướng dẫn chung cho 2 thành viên

Đề gốc (đọc trước): `plans/T-435/d9-e2e-de-bai.md`. Đặc tả: `docs/business/docs/nhap-hang/0-thiet-ke-tong-quan.md` dòng 142, 403.
Mã D9: BE `2241af082` — `DocDecisionTreeService` (`selfBranchUnit`, `selfUnitOf`, `branchOfIssuer`), `DocBranchScope.activeBranches`.

## Môi trường (sửa 17/12 ~15:50: mỗi người tự bật config-engine của mình)
- FE `http://localhost:4400` (của nhóm khác, chỉ dùng, không tắt / bật).
- config-engine: T-448 dùng `:8115`, T-449 dùng `:8116`, cùng jar `%TEMP%\t447-be\ce-t447.jar` (commit `7078369fd`; các tệp D9 trùng HEAD). Log `%TEMP%\t447-be\p<cổng>\ce.log`.
  - Bật: `powershell -ExecutionPolicy Bypass -File plans\T-447\be.ps1 -Port <cổng>` (đặt timeout 600000 ms). Chỉ bật bằng script này.
  - Tiến trình mất khi bạn kết thúc lượt. Bật rồi chạy hết các ca TRONG CÙNG LƯỢT; sang lượt mới thì gọi lại script.
  - Mỗi lúc chỉ một cổng chạy (máy thiếu RAM); script tự chờ 5 phút. Báo `CHƯA BẬT` thì gọi lại, quá 4 lần thì báo trưởng nhóm. Trong lúc chờ: soạn kịch bản, đọc DB.
  - Chạy xong thì tắt NGAY để nhường: thêm `-Stop`. Không tắt cổng của người kia.
- `:8114` và proxy `:4401` là của T-439: KHÔNG dùng, không đụng.
- Mỗi người chỉ chạy 1 trình duyệt một lúc, không chạy gradle.
- DB DEV: chỉ SELECT qua MCP oracle.
## Chạy kịch bản
`powershell -File plans\T-447\run.ps1 -Scen <tệp .cjs> [-Who DTNN_ADMIN] [-Write 1] [-Port 8116]` (mặc định 8115; T-449 phải truyền `-Port 8116`)
- Kịch bản: `module.exports = async ({ page, api, log, BASE, reqs, blocked }) => {...}`. Mẫu mở cây: `plans/T-439-e2e/b-cay.cjs`.
- `-Write 0` (mặc định) chặn mọi request ghi: BẮT BUỘC cho ca E, F. `-Write 1` chỉ cho A, B, C, D.
- Với `-Write 1`, đầu kịch bản phải chặn thêm (`page.route` → abort) các đường dẫn kết thúc bằng `submit`, `save-and-submit`, `approve`, `reject`, `cancel`, và bắt đầu / kết thúc thực hiện.
- Cuối mỗi lần chạy in `CE_LOCAL hits`: phải > 0 và trỏ đúng cổng của bạn, nếu không thì kết quả không tính.

## Ghi dữ liệu
- Trích yếu bản tự tạo bắt đầu bằng `[T447-<ca>]`. Chỉ ghi / xoá đúng bản mang dấu này và do mình tạo.
- Thao tác Lưu phải đi qua FORM trên giao diện. `api(...)` chỉ để đọc và để xoá bản tự tạo nếu giao diện không xoá được (ghi rõ).
- Ghi id ngay khi tạo. Đọc `BRANCH_KEY`, đơn vị ban hành từ DB TRƯỚC khi xoá. Xoá xong SELECT lại `STATUS` và ghi vào kết quả.

## Số liệu gốc (trưởng nhóm đọc DB 17/12/2026 ~15:40)
| QĐ | Số | BRANCH_KEY trên chính QĐ | Nhánh đang có |
|---|---|---|---|
| 36097 | 1524/QĐ-CC-HN | `36097:6` | `36097:6` |
| 22220 | 940/QĐ-CC-HN | `22220:6` | `22220:6` |
| 11243 | QDNH/1947/2026/KV1 | trống | `11243:205` (11244, 12822, 12830) |
| 35486 | 08/QĐ-DTNN | trống | `35486:90070` (37122, 37125) |
| 18673 | F1-261116-muoi-dcnb-CUC/QĐ-CDTKV1 | trống | `18673:6` |

Nhóm khác vẫn dùng DB DEV: số chứng từ có thể tăng, so theo `BRANCH_KEY` và node, đừng so tổng số.

## Tiêu chí nghiệm thu từng ca (AC-2)
**Thành viên 1 — A, B, C** (tệp `ket-qua-ABC.md`, kịch bản và log trong `abc/`). Gợi ý X = CC-KV3 (90055), Y = CC-KV2 (90070).
- A: Lương thực hoặc Muối, lưới có điểm kho của X. Sau Lưu Dự thảo: `BRANCH_KEY` = `<id>:<X>`, cây hiện node X.
- B: lưới CHỈ có điểm kho của Y, Đơn vị ban hành X. Node X, không phải Y. Form không cho lưu thì ghi nguyên văn câu chặn và bước gây chặn.
- C: sửa Đơn vị ban hành của bản A sang Y rồi Lưu. Không bị chặn, mã nhánh và node đổi theo; ghi giá trị trước và sau.

**Thành viên 2 — D, E, F** (tệp `ket-qua-DEF.md`, kịch bản và log trong `def/`). Làm E, F trước với `-Write 0`, rồi mới D.
- D: như A, hình thức Vật tư. Gợi ý X = CC-KV3 (90055).
- E: cây 36097 (node 6), 22220 (node 6), 11243 (node vẫn là 205 đã ngừng). Chứng từ trong nhánh khớp các bản cùng `BRANCH_KEY` trong DB; chỗ khác thì liệt kê id và lý do.
- F: cây 35486, 18673. Đối chiếu dòng Đi / Đến trong lưới QĐ Cục (DB) với node trên cây: không có node của Chi cục chỉ ở dòng Đi.

## Kết quả mỗi ca
ĐẠT / KHÔNG ĐẠT / KHÔNG CHẠY ĐƯỢC (kèm lý do) + `BRANCH_KEY` đọc từ DB + DOM cây hoặc response rút gọn + tệp log / ảnh. Không quan sát được thì ghi là chưa quan sát, không suy ra ĐẠT. Không token, không mật khẩu, không chụp trang đăng nhập.
KHÔNG ĐẠT: ghi bằng chứng, báo trưởng nhóm ngay, không sửa mã. Không commit, không đổi Jira.
