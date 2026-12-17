# T-309 / T-329 [D26] — E2E local Thẻ kho: ô Số thẻ + trình ký ngoài Số văn bản = số thẻ (15/12/2026 16:36)

Môi trường: FE local :4400 (ng serve dtnn), inventory-service LOCAL :8103 (bootRun cây làm việc có D26, log `inv.log`), DB DEV, SSO thật (admin).
Kịch bản: `t309e2e.cjs` (harness `harness.cjs`, `INV_LOCAL=http://localhost:8103`; riêng `/documents/upload` đi BE DEV vì upload bất đồng bộ của BE local không sinh DOCUMENT_FILE — không liên quan D26).
Thẻ: STOCK_CARD_ID 2921, TK-2026/998, phiếu PNK/0015/2026/CC-KV3 (Dự thảo trước khi chạy).

| AC | Kết quả | Bằng chứng (DOM / request / DB) |
|---|---|---|
| AC-1 ô Số thẻ trên form | ĐẠT | `label[for=cardNo]` = "Số thẻ", `#cardNo` value = `TK-2026/998` (khác Số phiếu `PNK/0015/2026/CC-KV3`) |
| AC-2 trình ký ngoài Số văn bản = số thẻ | ĐẠT | Popup "Bên ngoài": `#extApprovalNo` = `TK-2026/998`, readonly. `PUT /inventory/api/bin-card/2921/submit` (BE local) → 200, resp `approvalStatus=DaDuyet, extApprovalNo=TK-2026/998`. DB: `EXT_APPROVAL_NO=TK-2026/998`, `SIGN_SUBMIT_MODE=EXTERNAL`, `APPROVAL_STATUS=DaDuyet`, UPDATED 16:36:39 |
| AC-2 BE bỏ qua số client gửi | ĐẠT (unit) | `BinCardExternalDocNoTest` gửi `extApprovalNo=SO-CLIENT-GUI` → `submit(..., "TK-2026-0001", ...)` |
| AC-3 test inventory-service | ĐẠT | `build/test-results/test/*.xml`: 164 tệp, 1514 test, 0 failures, 0 errors |
| Spec FE bin-card | ĐẠT | `ng test dtnn --include=features/storage/bin-card/**` 28/28 SUCCESS |

Ghi chú: lần chạy thử đầu (upload qua BE local) tạo DOCUMENT 33570, 33571 không có tệp (rác, ghi ở tao-moi.tsv).
