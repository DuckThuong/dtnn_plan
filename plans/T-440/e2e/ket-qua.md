# T-440 phần 2 — E2E trùng cặp Serial thiết bị + Mã bộ phận (V84-B8)

Trạng thái: **ĐÃ CHẠY 17/12/2026 16:20–16:24 — 4/4 ca ĐẠT** (BE LOCAL).

- BE: `config-engine-service` chạy LOCAL bằng `gradlew :config-engine-service:bootRun --offline` (cổng 8124, context `/api`, `CONFIG_ENGINE_WARMUP=false`), mã nhánh `thuongtd6/feat/update-qlnh` HEAD `885412591` (cây làm việc lúc chạy có thêm thay đổi chưa commit ở `DocTransferHeldDecision*`, không liên quan grid-import). CSDL DEV.
- FE: local `http://localhost:4400`; Playwright route mọi `/config-engine/api/**` của trang sang `http://localhost:8124/api`. Chặn mọi request ghi trừ POST `business-minutes/grid-import` (chỉ đọc) và Keycloak; danh sách bị chặn khi chạy: rỗng (không có request ghi nào phát sinh). Không bấm Lưu.
- Tài khoản: `DTNN_ADMIN_USER` (bi-mat.env phòng). Không ghi token/mật khẩu vào bằng chứng.
- Kịch bản: `chay-e2e-local.cjs` (env `ONLY=api|ui`, `AB=1` để chạy thêm ca tham khảo qua BE DEV).

Phiếu dùng: NHVK `NHVK/0122/2026` (DOC_HEADER_ID 29556, Dự thảo, nhánh 22205:6, admin_dtnn tạo) → PNK `PNK/2153/2026/CC-HN` (DOC_HEADER_ID 29619, Dự thảo), mặt hàng GOODS_ID 1528 "Máy phát điện 30kVA" (trên FE hiện "Máy phát điện loại 30 KVA"), Số lượng thực nhập 1. **Không phải phiếu tự tạo cho T-440** (đặc tả mục 4) — dùng theo chỉ đạo của ghế chính; chỉ thao tác đọc, chưa lưu serial nào (DOC_GRID_ATTR SERIAL* của phiếu 29619 trống trước khi chạy).

## Tệp mẫu (sinh bằng `tao-excel-mau.ps1` từ `Mau_serial_tb_bp.xlsx`)
- `trung.xlsx`: Serial TB `T440-TB-001`; Excel dòng 5 và 6 cùng Mã bộ phận `PK-MF-01` (Serial bộ phận `T440-BP-004` / `T440-BP-005`).
- `khong-trung.xlsx`: `BP-MF-01`, `PK-MF-01` có ở cả `T440-TB-001` và `T440-TB-002`; không cặp nào lặp. 4 dòng.
- Đã đối chiếu DB DEV: `GOODS_COMPONENT` GOODS_ID 1528 có BP-MF-01..04, PK-MF-01, PK-MF-02 (STATUS 1) ⇒ tệp khớp mặt hàng, không cần sinh lại.

## Ca kiểm
| # | Lớp | Tệp | Mong đợi | Thực tế | Bằng chứng | Kết quả |
|---|---|---|---|---|---|---|
| 1 | BE local trực tiếp (POST `localhost:8124/api/business-minutes/grid-import`, code=NHVK, gridKey=SERIAL_PART) | trung.xlsx | HTTP 400, câu `Tệp có dòng trùng, chưa nhập dữ liệu. Dòng 5, 6: Mã bộ phận PK-MF-01 bị trùng (T440-TB-001).`, không lưu | HTTP 400, `code=BUSINESS_VALIDATION_FAILED`, `detail` = `Tệp có dòng trùng, chưa nhập dữ liệu. Dòng 5, 6: Mã bộ phận PK-MF-01 bị trùng (T440-TB-001).` (trace 2dac382a) | `api-trung.json`, `be-local-log-trich.txt` | ĐẠT |
| 2 | BE local trực tiếp | khong-trung.xlsx | HTTP 200, đủ 4 dòng | HTTP 200, 4 dòng (T440-TB-001/BP-MF-01, T440-TB-001/PK-MF-01, T440-TB-002/BP-MF-01, T440-TB-002/PK-MF-01); log BE `Đọc Excel nhập lưới SERIAL_PART: 4 dòng` (trace 7ecc9d24) | `api-khong-trung.json`, `be-local-log-trich.txt` | ĐẠT |
| 3 | Giao diện :4400 → BE local, PNK/2153 kiểu 3 | trung.xlsx | đúng MỘT thông báo lỗi, lưới giữ nguyên | FE gọi grid-import 2 lần: SERIAL → 200 (5 dòng), SERIAL_PART → 400 (trace d77df656). Đúng 1 toast: `Lỗi — Tệp có dòng trùng, chưa nhập dữ liệu. Dòng 5, 6: Mã bộ phận PK-MF-01 bị trùng (T440-TB-001).` Lưới trước/sau đều "Tổng số thiết bị: 0 / 1", không thêm dòng | `ca3-trung-thongbao.png`, `ca3-trung-luoi.png` | ĐẠT |
| 4 | Giao diện :4400 → BE local | khong-trung.xlsx | nhập được, lưới đủ thiết bị + serial bộ phận | SERIAL → 200, SERIAL_PART → 200 (log `SERIAL_PART: 4 dòng`). Toast `Đã nhập 2 dòng vào "Danh sách serial nhập kho" và 4 dòng vào "Danh sách serial bộ phận" từ Excel.` Lưới: Thiết bị 1 `T440-TB-001` (BP-MF-01=T440-BP-011, PK-MF-01=T440-BP-012), Thiết bị 2 `T440-TB-002` (BP-MF-01=T440-BP-013, PK-MF-01=T440-BP-014), mỗi thiết bị "Bộ phận: 2/6". Không Lưu | `ca4-khong-trung-thongbao.png`, `ca4-khong-trung-luoi.png`, `ca4-khong-trung-luoi-thiet-bi-2.png` | ĐẠT |
| A/B | BE DEV `10.15.24.72:8095` (không route, tham khảo) | trung.xlsx | — | HTTP 200, trả đủ 5 dòng gồm 2 dòng trùng ⇒ BE DEV chưa có chặn | `api-trung-be-dev-thamkhao.json` | tham khảo |

## Chạy lại 17/12/2026 16:43–16:48 theo điều kiện của trưởng nhóm (bằng chứng "không lưu")
- BE local `:8124` (không phải :8117 — không có tiến trình nào nghe :8117 trên máy này), nối CSDL DEV `10.15.24.105:1521/orcl` (cùng CSDL với MCP `oracle`), commit `885412591`. Dùng NHVK 29556 / PNK 29619 CHỈ để nhập Excel; không Lưu, Gửi duyệt, Ký, Xoá.
- Trước khi chạy: 29556 `APPROVAL_STATUS=DuThao`, STATUS=1, kiểu 3 (màn hiển thị "Quản lý serial theo thiết bị và bộ phận", có Serial thiết bị + Mã bộ phận).
- Danh sách cho phép (đặt trong `chay-e2e-local.cjs` trước khi mở phiếu): GET/HEAD/OPTIONS, Keycloak (đăng nhập), POST `/business-minutes/grid-import` (mã BE `DocGridImportService` chỉ gọi find*, không ghi), và POST chỉ đọc dạng search/options/lookup/batch… (không chứa save/create/update/delete/submit/approve/sign/upload/cancel). Mọi POST/PUT/PATCH/DELETE khác bị abort. **Request ghi bị chặn: 0** (`BLOCKED []`).
- Đếm trước / sau (SELECT `DOC_GRID_ATTR`, `DOC_HEADER`):

| | Trước (16:44:38) | Sau (16:47:56) |
|---|---|---|
| 29556: số dòng lưới (DOC_GRID_ATTR) | 3 | 3 |
| 29556: thời điểm cập nhật lớn nhất lưới / DOC_HEADER | 2026-11-26 12:48:25 / 12:48:24 | y nguyên |
| 29556: APPROVAL_STATUS | DuThao | DuThao |
| 29619: số dòng lưới / thời điểm cập nhật lớn nhất | 11 / 2026-12-16 22:50:34 | y nguyên |

- Kết quả chạy lại: AC-1 gọi thẳng BE → 400 `Tệp có dòng trùng, chưa nhập dữ liệu. Dòng 5, 6: Mã bộ phận PK-MF-01 bị trùng (T440-TB-001).`; qua giao diện → đúng 1 toast câu đó, lưới giữ nguyên (không thêm dòng, "Tổng số thiết bị: 0 / 1"). AC-2 gọi thẳng BE → 200, 4 dòng đúng giá trị; qua giao diện → toast nhập 2 + 4 dòng, lưới lên đủ Thiết bị 1/2 với serial bộ phận T440-BP-011..014; rời trang, không Lưu. Ảnh `ca3-*`, `ca4-*` được ghi đè bằng lượt này.
- **Giới hạn**: AC-2 chỉ kiểm tới bước dòng lên lưới; CHƯA kiểm bấm Lưu (và cảnh báo "2 / 1 vượt Số lượng thực nhập" của FE chặn lưu ở phiếu này). Không có token/mật khẩu trong tệp, ảnh, trace.

Ghi chú:
- Số dòng = dòng thật trong Excel (header dòng 1, dữ liệu từ dòng 2) ⇒ 2 dòng trùng là dòng 5, 6.
- Ca 4: FE hiện "Tổng số thiết bị: 2 / 1 — vượt Số lượng thực nhập, không lưu được" vì phiếu có Số lượng thực nhập = 1. Đây là kiểm của FE lúc lưu, không thuộc phạm vi T-440; việc nhập Excel vẫn thành công.
- Kỹ thuật: Chromium không đưa thân multipart có File (blob trên đĩa) cho `route.fetch` — lượt UI đầu (16:21:35, 16:22:02) BE nhận yêu cầu thiếu tệp và trả `Vui lòng chọn tệp Excel để nhập.`; không tính kết quả. Kịch bản đã thêm init script đổi File thành File trong bộ nhớ (cùng byte) chỉ cho grid-import, các lượt sau chạy đúng.
