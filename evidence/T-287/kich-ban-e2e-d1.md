# T-287 [D1] — Kịch bản E2E chốt tháng trên DEV (≤ 20 phút)

Script (repo backend, `config-engine-service/src/main/resources/db/`):
- BẬT: `data-261215-d1-e2e-chot-thang-BAT.sql` — công tắc `LATCH_DATA_GUARD/ENABLED`, ánh xạ **chỉ** `BKCH → XNH`, kỳ `90070 · XNH · 12/2026 · LOCKED`. Dấu `E2E-261215-d1`.
- HOÀN: `data-261215-d1-e2e-chot-thang-HOAN.sql` — xoá đúng dòng có dấu, SELECT kiểm `CON_DAU = 0`.

Phạm vi ảnh hưởng khi bật (đo DEV 15/12/2026): chỉ BKCH có Chi cục 90070 (KV2) + ngày nghiệp vụ trong 12/2026. Kỳ QLCL đang LOCKED của kho 6/141 không có hiệu lực (không loại chứng từ nào ánh xạ QLCL); kho 6 XNH 11/2026 và 12/2026 đang OPEN.

Môi trường: BE config-engine local (`./gradlew :config-engine-service:bootRun --no-daemon`, :8104, HEAD có `3390d66c1`) + FE local (`ng serve dtnn --port 4400`, có `699b93c7`) trỏ DB DEV. **Khởi động cả hai TRƯỚC khi LEAD bật** (mất ~3–5 phút, không tính vào 20 phút).

Tài khoản (tên biến ở `phong/bi-mat.env`, không ghi mật khẩu): `DEV_ACC_LUONG_CHICUC2_*` (KV2, người lập 37255), `DTNN_ADMIN_*` (Quản trị — Đổi người ký), tài khoản HN có quyền xem BKCH kho 6.

## Dữ liệu dùng (đã tra DEV, chỉ đọc)

| Mã | Số chứng từ | Trạng thái | Ngày | Chi cục lập | Chi cục đi | Kỳ khi bật | Mong đợi |
|---|---|---|---|---|---|---|---|
| 37255 | BKCH/0020/2026/CC-KV2 | Chờ duyệt | 07/12/2026 | 90070 (KV2) | 6 (HN) — ĐCNB, QĐ gốc 37142 | 90070 XNH 12/2026 **LOCKED** | CHẶN |
| 32104 | BKCH/0730/2026/CC-HN | Chờ duyệt | 30/11/2026 | 6 (HN) | — (không liên đơn vị) | 6 XNH 11/2026 **OPEN** (đã mở chốt) | CHO |

## Các bước (T = lúc LEAD báo đã bật, SELECT kiểm GUARD_ON = 1)

| Phút | Ca | Thao tác | Bằng chứng / Mong đợi |
|---|---|---|---|
| T+0 → T+2 | Kiểm nhanh | `GET /api/business-minutes/37255` và `/32104` (token người xem) | 37255: `periodLockedReason = "Dữ liệu tháng 12/2026 đã chốt, không thể thực hiện."`, `canReject=false`, `canChangeSigner=false`. 32104: `periodLockedReason` null |
| T+2 → T+7 | **AC-1 đã chốt** (UI) | Mở 37255 trên FE (Việc của tôi / danh sách BKCH KV2) | Hiện khung cảnh báo `data-testid=period-locked-notice`; KHÔNG có nút Đổi người ký; nút Từ chối bị khoá. Chụp ảnh |
| T+7 → T+10 | **AC-1 đã chốt** (API, chặn ở BE kể cả bỏ qua FE) | `PUT /api/business-minutes/37255/reject` (lý do "E2E D1") và `PUT /api/business-minutes/37255/reassign` / `/signer-admin` (admin) | HTTP 400, message `Dữ liệu tháng 12/2026 đã chốt, không thể thực hiện.`; DB: 37255 vẫn `ChoDuyet`, chữ ký không đổi |
| T+10 → T+14 | **AC-1 chưa chốt** | Mở 32104 | Không có cảnh báo; nút Từ chối bật, Đổi người ký hiện (theo quyền). Mở hộp Đổi người ký / Từ chối tới bước xác nhận rồi **Huỷ** — không ghi lên chứng từ của QA. Chụp ảnh |
| T+14 → T+17 | **AC-2 liên đơn vị** | 37255 là ĐCNB: Chi cục lập 90070 đã chốt, Chi cục đi 6 kỳ 12/2026 **OPEN** ⇒ vẫn CHẶN (xét theo Chi cục lập, không bị "mở" bởi kho đi). Đăng nhập tài khoản Chi cục đi (HN) mở 37255 qua Việc của tôi | Cùng câu báo 12/2026, không Từ chối / Đổi người ký được |
| T+17 → T+20 | Kết thúc | Báo LEAD chạy HOÀN; xác nhận lại `GET /37255` ⇒ `periodLockedReason` null | SELECT kiểm của script HOÀN: `CON_DAU = 0` |

## Giới hạn (nêu rõ trong bàn giao)

- Chiều ngược của AC-2 (Chi cục đi đã chốt, Chi cục lập chưa chốt ⇒ CHO) **không dựng E2E**: muốn vậy phải đổi dòng `PERIOD_LOCK_ID = 11` (kho 6 · XNH · 12/2026, của qa9.hn.cct) sang LOCKED — dòng không mang dấu E2E. Thêm nữa, vị trí kho trên 37255 (Ngăn 100003, Nhà kho 100002, Lô 91883) đều thuộc 90070, nên với dữ liệu này khoá kho 6 cũng không đổi kết quả. Ca này được phủ bằng unit test `DocPeriodLockGuardTest#ac2CrossUnitDocOnlyChecksIssuingBranch` (kho đi chốt, Chi cục lập chưa chốt ⇒ cho; Chi cục lập chốt ⇒ chặn).
- Ca "chưa chốt" không bấm xác nhận thật để khỏi đổi trạng thái chứng từ của QA; BE vẫn được kiểm ở unit test (`DocSignerAdminServiceTest`, `DocSignerReassignServiceTest`, `DocHeaderServiceImplPeriodLockTest`).
