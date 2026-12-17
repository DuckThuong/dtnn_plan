# T-386 — E2E local (16/12/2026)

Môi trường: FE local :4400, config-engine local :8114 (mã đang sửa, `BPM_SERVICE_URI=http://localhost:8086/api`), bpm-service local :8086 (Flowable, không cập nhật schema). DB DEV. Harness `dev.cjs` với `CE_LOCAL=http://localhost:8114`. Chỉ đọc: không gọi PUT đổi người ký thật để không sửa dữ liệu DEV.

Tài khoản: QTK đơn vị đến = `luong_chicuc2` (CAN_VIEW trên Chi cục KV II 90070). QTK đơn vị đi = `admin_dtnn` (CAN_VIEW trên Chi cục KV I 6, kèm quyền Cục 5).

Chứng từ: BKCH/0020/2026/CC-KV2 (id 37255) và BKCH/0019/2026/CC-KV2 (37125). Cả hai Chờ duyệt, bước đang chờ là `BKCH_k0` NGƯỜI GIAO (DELIVERER). Chi cục đi là 6.

## AC-1 (D3) — ĐẠT
| Tài khoản | canChangeSigner (chi tiết) | GET signer-admin/options 37255 | Kết luận |
|---|---|---|---|
| luong_chicuc2 (QTK đến) | true (nút hiện như thiết kế) | **400**: "Chỉ Quản trị kho của DTNN khu vực I mới có quyền thay đổi người ký tại bước Người giao" | Không sửa được chân đơn vị đi |
| admin_dtnn (QTK đi) | true | **200**: bước NGƯỜI GIAO, người hiện tại `truongdonvi`, 297 người chọn được (37125: 200, 0 người) | Sửa được chân đơn vị đi |

- Người Cục chỉ xem: lần chạy đầu, BE không gọi được BPM nên không biết bước đang chờ và rơi về kiểm theo Chi cục đến. Khi đó `admin_dtnn` (có quyền Cục 5) nhận **400** "Chỉ Quản trị kho của nhánh…", tức quyền Cục không được tính. Quy tắc này cũng được unit test phủ.
- QTK đi không sửa được chân đơn vị đến: hiện không có chứng từ DEV đang chờ ở bước của đơn vị đến để thử; phủ bằng unit test `d3Ac1QuanTriKhoDonViDiKhongDoiDuocChanDonViDen`.

## AC-2 (D38) — ĐẠT một phần (thiếu dữ liệu cho ca dương tính)
- `POST /business-minutes/search` (IMPORT, DaDuyet, 50 dòng) với cả hai tài khoản: trả cờ `canChangeCancelUser` = false ở cả 50/50 dòng ⇒ menu ⋮ không có mục "Đổi người ký" (ca không có quyền: ĐẠT).
- Ca có quyền (người được Hủy đã bị khoá hoặc rời đơn vị) không có dữ liệu trên DEV (giống gotcha `e2e-local-be.md`). Phần này phủ bằng unit test: BE `DocListApprovedSignerFlagTest`; FE `document-list-change-signer-action.spec.ts` + `document-list-actions.service.change-approved-signer.spec.ts` (mục hiện khi cờ = true và mở `chooseApprovedSigner`). Muốn E2E dương tính thì phải khoá một tài khoản DEV, cần @thuongtd6 cho phép.

## Unit test
- BE `:config-engine-service:test`: 3458 test, 0 lỗi.
- FE: tsc 0 lỗi; Karma 89/89 (các spec của D38); biome lint 0 lỗi. Lỗi biome format là do CRLF (autocrlf), có sẵn ở mọi tệp.
