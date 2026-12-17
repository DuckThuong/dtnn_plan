# T-308 D2 — E2E local vòng 3 (15/12/2026 15:40–15:50)

Môi trường: BE local config-engine **:8114** (nhánh `thuongtd6/feat/update-qlnh`, HEAD `6c51d02bb` chứa `cd800c83f` [D2]) + bpm-service local **:8086**
(`BPM_SERVICE_URI=http://localhost:8086/api`) + FE local **:4400** (`ng serve`, proxy `../proxy.t308.json`: `/config-engine/api` → :8114). DB DEV.
Đăng nhập: SSO Keycloak thật (`DTNN_ADMIN_USER` = admin_dtnn, qua form web) — không dùng token admin-cli. Không ghi token/mật khẩu.

## Nguyên nhân 503 vòng trước
Config-engine local ĐÃ chạy :8114, nhưng `/signer-admin/approved/options` gọi `http://bpm-service-api:8086` (hostname docker, không phân giải ở máy)
⇒ `ResourceAccessException` ⇒ 503 (`../be-8114-r2.log`, `DocApprovedSignerAdmin.candidates → SignerPlanService.steps`). Vòng này bật bpm-service local ⇒ hết 503.

## Dữ liệu
| id | loại | nhánh (theo BE: `row-flags.cancelLocked` của chứng từ cùng QĐ) | ghi chú |
|---|---|---|---|
| 35923 / 35975 | PNK / BKPN | QĐ 1498/QĐ-CC-HN — **Kết thúc** (`locked=true`) | không phải BCKQ |
| 908 / 918 | BBDC | QĐ chưa có BCKQ — **chưa Kết thúc** (`locked=false`) | người được Hủy LOCKED |
| 1671 / 1692 | BCKQ | QĐ 831 / 821 — **chưa có mốc Kết thúc theo BE** (BBDC cùng QĐ `locked=false`) | người được Hủy LEFT_UNIT |
| 37600, 36685, 4318 … (32 BCKQ) | BCKQ | **Kết thúc** (chứng từ cùng QĐ `locked=true`) | `canChangeCancelUser=false` vì người được Hủy còn hoạt động |
Nguồn: `probe-flags.json`, `probe-flags-2.json`, `03-find-bckq.json`.

## AC-1 — Đã duyệt, nhánh Kết thúc, không phải BCKQ ⇒ không có nút + API bị chặn — ĐẠT
- UI :4400: `ui/35923-PNK-ac1-nhanh-ket-thuc.png`, `ui/35975-BKPN-ac1-nhanh-ket-thuc.png` — nút `approved-signer-button` = 0 (`ui/ui-log.json`).
- API (`01-options.txt`, `02-put.txt`):
  - `GET /api/business-minutes/35923/signer-admin/approved/options` → **400** "Chỉ đổi người ký ở bản Đã duyệt của chứng từ nhập còn Hủy được"
  - `PUT /api/business-minutes/35923/signer-admin/approved` → **400** (cùng thông báo); 35975 → 400 / 400.
- Đối chứng nhánh chưa Kết thúc: 908 UI có nút "Đổi người ký" (`ui/908-BBDC-nhanh-chua-ket-thuc.png`); options 908/918 → 200; `PUT 918` → **200** (truongdiemkho.phucly → qa-r2-lta-truongdiem).

## AC-2 — BCKQ ⇒ vẫn Đổi người ký được — ĐẠT ở cổng nhánh; CHƯA đổi thật được trên BCKQ nhánh Kết thúc (thiếu dữ liệu)
- BCKQ 1671 UI có nút (`ui/1671-BCKQ-bckq.png`); options 1671/1692 → 200; `PUT 1692` → **200** (thuong_test → qa-r2-lta-phocct). Nhưng QĐ của 1671/1692 chưa có mốc Kết thúc theo BE.
- BCKQ ở nhánh Kết thúc thật (37600, 36685, 4318): options/PUT → 400; BE log ghi lý do **stillActive** ("Người được Hủy (qa9.hn.phocct) vẫn còn hoạt động…") — tức ĐÃ QUA cổng nhánh Kết thúc của D2, chỉ vướng luật có sẵn "chỉ đổi khi người được Hủy bị khoá / rời đơn vị" (`04-bckq-ket-thuc.txt`).
  Không có BCKQ nào ở nhánh Kết thúc mà người được Hủy bị khoá / rời đơn vị (32/32 `can=false`). Đổi thật cần khoá một tài khoản trên DEV — không tự làm.
- Ghi nhận phụ (không thuộc D2): lỗi `stillActive` trả cho client là "Dữ liệu không hợp lệ." thay vì thông báo đầy đủ (log BE có đủ).

## AC-3 — Chuông "Được giao quyền Hủy"
- Nhánh chưa Kết thúc ⇒ CÓ chuông — ĐẠT. notify-service DEV `POST /notify/api/notify-send-log/search {eventCode: DOC_CANCEL_DELEGATED}` (`05-ntf-send-log.txt`):
  2 bản `SENT`, mẫu `templateId=88` (script NTF_TEMPLATE `5a6c95fc31c3`): BBDC/0019 (918) → qa-r2-lta-truongdiem; BCKQ/0038 (1692) → qa-r2-lta-phocct,
  tiêu đề "Được giao quyền Hủy: …". BE log: "Đã gửi chuông DOC_CANCEL_DELEGATED (…)".
- Nhánh Kết thúc ⇒ KHÔNG chuông: chứng từ không phải BCKQ bị chặn đổi ⇒ không có bản send log nào cho 35923/35975 (send log từ 08:40Z chỉ có 2 bản trên).
  Ca BCKQ nhánh Kết thúc đổi được nhưng không chuông: **chưa E2E được** (cùng lý do thiếu dữ liệu ở AC-2); chỉ có unit test `DocApprovedSignerAdminEndBranchTest`.

## Dữ liệu tạo mới
`plans/verify-261214/tao-moi.tsv`: DOC_SIGNATURE 26519 (918), 26520 (1692) — CANCEL_DELEGATE; 2 bản send log notify. Chưa hoàn nguyên.

## Sonar tĩnh
`../../sonar/` — `scan.js` + `stmt.js` trên 3 tệp main của `cd800c83f`: 1 phát hiện `java:S3358` tại `DocApprovedSignerAdmin.java:223` — dòng có sẵn
(commit `3e1383a70`, 10/12), **0 hit trên dòng D2 thêm mới**. Kiểm tay S112/S8989/S8688/S1168/System.out/SQL-SINK trên dòng thêm mới: 0.
Quality Gate: CHƯA KIỂM ĐƯỢC (không có server).
