# T-422 — E2E của T-393 (D20 + D7) — brief việc con (SL-DEV-GROUP-1, 17/12/2026)

Nền chung: FE local + BE local (code/backend có commit 487a66c15, code/fe-angular có 42ae2ef9 — kiểm `git -C code/backend log --oneline | Select-String 487a66c1`) trỏ DB DEV. Mở chứng từ QUA MENU. Tài khoản/biến môi trường: Brain `ma-nguon/moi-truong/phong.md`, tệp bí mật phòng. KHÔNG ghi mật khẩu/token vào bằng chứng.
Không sửa dữ liệu có sẵn; mọi chứng từ TẠO MỚI ghi vào tệp tsv của việc con (cột: ma_ct, loai_ct, id, so_ct, nguoi_tao, thoi_gian, ghi_chu).
Tham khảo: `plans/T-393/brief.md` (thiết kế D20/D7), Brain `ma-nguon/cong-cu/chay-script-dev.md`, `ma-nguon/gotcha/lo-261216.md`.

## Việc con A — D20 (AC-1) → `d20-ket-qua.md`, `d20-tao-moi.tsv`, ảnh trong `d20-anh/`
QĐ kiểm kê định kỳ/đột xuất của Chi cục (QDNH, DECISION_KIND = 'QĐ kiểm kê định kỳ/đột xuất'). Luật DEV đã có: DOC_FIELD_RULE 14256/14257 SEVERITY=WARN (LEAD chạy 09:12, mã 4c4d219b592e). Trước khi test, SELECT 2 luật đó (MCP oracle, chỉ đọc) để lấy đúng câu cảnh báo.
4 ca:
1. Đột xuất + TRỐNG Số văn bản căn cứ → có cảnh báo (đúng câu luật), vẫn lưu: HTTP 200 + có id.
2. Định kỳ + CÓ căn cứ → có cảnh báo, vẫn lưu: HTTP 200 + id.
3. Định kỳ + trống căn cứ → KHÔNG cảnh báo, lưu được.
4. Đột xuất + có căn cứ → KHÔNG cảnh báo, lưu được.
Mỗi ca ghi: DOM/text cảnh báo (toast/popup), response lưu (status, id, trường `warning`), ảnh. Kết luận ĐẠT/KHÔNG ĐẠT từng ca. Nếu cảnh báo hiện 2 lần (client + server) thì ghi rõ.

## Việc con B — D7 (AC-2, AC-3) → `d7-bat-internal.sql`, `d7-bat-internal-ROLLBACK.sql`, `d7-ket-qua.md`, `d7-tao-moi.tsv`, ảnh `d7-anh/`
BBXNKL (BB xác nhận KLCVHT), ACTION_POLICY 10448, hiện SIGN_SUBMIT_MODES='EXTERNAL'. Luật 77 R07: khi bật INTERNAL, người lập (Bên A) tự Gửi duyệt và tự Phê duyệt.
1. SELECT hiện trạng ACTION_POLICY 10448 (ghi vào bằng chứng).
2. Soạn 2 script PL/SQL theo mẫu dry-run của lô (`update-nhap-hang-261216-d12-pnk-bo-no-co.sql` + ROLLBACK trong config-engine-service/src/main/resources/db/): `c_dry := 1` mặc định (ROLLBACK cuối khối), guard: chỉ UPDATE khi giá trị hiện tại = 'EXTERNAL' (bản bật) / = giá trị đã bật (bản rollback, đưa về 'EXTERNAL'), đếm SQL%ROWCOUNT, raise nếu ≠ 1. Giá trị bật: thêm INTERNAL theo đúng định dạng cột (xem các ACTION_POLICY khác có INTERNAL để chọn định dạng, vd 'EXTERNAL,INTERNAL').
3. Chạy thử `node tools/dev-sql-runner/run-dev-sql.js plans/T-393-e2e/d7-bat-internal.sql` (KHÔNG --execute) cho cả 2 tệp → lấy mã tệp; bản chạy thật là bản sao `plans/T-393-e2e/run/*-exec.sql` đổi `c_dry := 0` (cũng chạy thử lấy mã). Gửi mã tệp cho trưởng nhóm (ask_lead) — trưởng nhóm chuyển LEAD chạy thật + refresh-cache. KHÔNG tự --execute.
4. Sau khi LEAD báo đã bật: SELECT xác nhận INTERNAL; đăng nhập người lập (Bên A), tạo BBXNKL mới qua menu → Gửi duyệt → Phê duyệt bởi chính người đó. Ghi mã BBXNKL, trạng thái trước/sau từng bước, response, ảnh.
5. Ngay sau đó báo trưởng nhóm để LEAD chạy ROLLBACK; SELECT xác nhận SIGN_SUBMIT_MODES = 'EXTERNAL' (dán kết quả).
