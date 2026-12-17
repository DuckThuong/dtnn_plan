# T-357 (PM-2547) — E2E vòng 2 sau khi LEAD trả lại (16/12/2026 12:20–12:45)

Môi trường: FE `ng serve dtnn --port 4400 --proxy-config %TEMP%\t357\proxy.t357.json` (bản sao proxy.dtnn.json, riêng
`/config-engine|/import|/export/api/` → `http://localhost:8114`), config-engine local = jar build 12:20 từ nhánh
`thuongtd6/feat/update-qlnh` + thay đổi T-357 (chạy `--server.port=8114`, `BPM_SERVICE_URI=http://localhost:8086/api`, hạ tầng
DEV theo `code/backend/.env`), bpm-service local :8086. Gọi API bằng token SSO thật của phiên trình duyệt (luong_chicuc3,
admin_dtnn), body JSON, `Accept-Language: vi`. Mọi traceId dưới đây đều có trong log config-engine LOCAL (đếm 69–113 dòng/trace).

> Lưu ý: lượt chạy trước (tệp `ext*.out.txt`, `lnk*.out.txt`) đi vào backend KHÁC (log local chỉ có 2 request) ⇒ không dùng làm bằng chứng.

## AC-3 — ký ngoài, BKCH/0003/2026/CC-KV3 (id 38199, Ngày lập 2026-12-16), user luong_chicuc3

| Ca | Request `PUT /config-engine/api/business-minutes/38199/submit` | Response |
|---|---|---|
| Ngày phê duyệt < Ngày lập | `{"signSubmitMode":"EXTERNAL","extApprovalNo":"X","extApprovalDate":"2026-12-15","documentIds":[]}` | 400 `Ngày ký phải lớn hơn hoặc bằng Ngày lập.` (trace 8e2ae65b-d0ff-443a-99dc-5e901db16da1) |
| Ngày phê duyệt > hôm nay | `… "extApprovalDate":"2026-12-17" …` | 400 `Ngày ký phải lớn hơn hoặc bằng Ngày lập.` (trace b77632e7-8dc7-4c49-b388-fe6808d9e1af) |
| Hợp lệ | upload PDF 1 trang → documentId 33641; `… "extApprovalDate":"2026-12-16","documentIds":[33641]` | 200; GET sau đó: `approvalStatus=DaDuyet`, `SIGN_DATE=2026-12-16` = ngày nhập. Log: `Đã duyệt: chứng từ 38199 ghi đè SIGN_DATE = 2026-12-16 (Ngày xử lý)` |

Chứng từ vẫn Dự thảo sau 2 ca lỗi (kiểm GET).

## Hồi quy LNK (luật 10816 MSG_KEY ' ') — ký ngoài ngày tương lai, user admin_dtnn

| LNK | Request | Response |
|---|---|---|
| LNK/3114/2026/CC-HN (37418, Ngày lập 2026-12-08) | `extApprovalDate=2026-12-17` | 400 `Ngày phê duyệt không được lớn hơn ngày hiện tại.` |
| 37418 | `extApprovalDate=2026-12-20` | 400 `Ngày phê duyệt không được lớn hơn ngày hiện tại.` (trace a70d419b-186c-4f22-92f6-701df9ae5bb8) |
| LNK/2844/2026/CC-HN (30549) | `extApprovalDate=2026-12-20` | 400 `Ngày phê duyệt không được lớn hơn ngày hiện tại.` (trace e559cfbe-ea8e-4bc9-b6e3-fd249ecd7a9b) |

⇒ Câu chung cũ `businessMinutes.submit.extApprovalDate.future`, KHÔNG trống.

## AC-1 phụ — Lưu không có Ngày ký

`POST /business-minutes/create` (BKCH, attrs không có SIGN_DATE) ⇒ 200, tạo 38200 (BKCH/0004/2026/CC-KV3) và 38201
(BKCH/0005/2026/CC-KV3), Dự thảo.

## AC-2 — duyệt trong hệ thống: CHẶN do dữ liệu vai trên DEV

`POST /business-minutes/signer-plan-preview` với 38200: bước `BKCH_k0 NGƯỜI GIAO (DELIVERER)` và `BKCH_k1 GIÁM SÁT
(SUPERVISOR)` báo "không tìm thấy người giữ vai … ở cấp SITE của đơn vị 91.891"; `PUT …/38200/submit {"signSubmitMode":"INTERNAL"}`
⇒ 400 `Bước ký "GIÁM SÁT" chưa có người giữ vai — không gửi duyệt được.` admin_dtnn không có quyền xem BKCH Dự thảo nào khác
(37587 ⇒ "Không tìm thấy chứng từ"). Không có đường E2E đi hết chuỗi ký trong.

Bằng chứng thay thế: (a) DEV — BKCH/0001/2026/CC-KV3 (37371) ký trong 3 bước (luong_thuky 17:08, thuong_test 17:09,
thukho_kv3 17:20 ngày 09/12), Ngày lập 07/12 ⇒ `SIGN_DATE=2026-12-09` (ngày ký cuối, không phải Ngày lập); 37452, 37589 tương
tự (Ngày lập 09/12, 10/12 ⇒ SIGN_DATE 11/12). (b) Unit test `DocSignDateSyncTest` 6/6. Luồng này (`DocSignDateSync.onApproved`
gọi từ `DocApprovalEngineAdapter.apply`) T-357 không sửa.
