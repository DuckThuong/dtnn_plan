# PM-1995 — BBXNKLCVHT: Bên A — Chức vụ tự điền theo vai người chọn ở Bên A — Họ tên (T-182)

Chi tiết + ảnh: `plans/T-192-pm-1995/BAO-CAO-T-192.md` (việc con T-192, đã duyệt 11/12/2026).

## Kết luận
- Lập mới (⊕): không tái hiện được lỗi (FE local + BE DEV và web DEV đều đổi Chức vụ đúng).
- Bản đã lưu (Dự thảo, mở sửa): TÁI HIỆN được — đổi Họ tên sang Phó Chi cục trưởng (`T123 Duyệt`) thì Chức vụ vẫn "Chi cục trưởng". Khớp ảnh Jira và DOC_HEADER 37538 trên DEV.

## Nguyên nhân gốc (AC-2)
- DOC_TYPE_FIELD **5489** (BBXNKL, `PARTY_A_REP_POSITION`): `DEFAULT_EXPR=SOURCE_VALUE()`, `DEPENDS_ON=PARTY_A_REP_NAME,WAREHOUSE_ID`. Nguồn SQL của ô đúng.
- FE `dynamic-document-workspace.component.ts:7904-7906` (`keepSnapshot`) + `:7932-7935` (`refreshesSourceOnParentChange`): bản đã lưu giữ ô SOURCE_VALUE() như ảnh chụp, trừ khi ACTION_POLICY `sourceRefreshOnParentChange` có tên ô. BBXNKL chưa khai (đã đối chiếu DEV: chỉ BBKTSL 13256, PHH 12990, DSDTQG 13348 có).

## Sửa (chỉ cấu hình, không đổi code FE/BE)
- `code/backend/config-engine-service/src/main/resources/db/update-nhap-hang-261211-bbxnkl-chuc-vu-ben-a.sql` — mã **89da4bc07353**
- `...-ROLLBACK.sql` — mã **f24759ac2273**
- Thêm 1 luật ACTION_POLICY `{"sourceRefreshOnParentChange":["PARTY_A_REP_POSITION"]}` neo ô DOC_NO của BBXNKL; chạy lại nhiều lần an toàn.
- Chạy thử `node tools/dev-sql-runner/run-dev-sql.js <tệp>` (không `--execute`): OK, 2 câu/tệp.

## E2E (AC-1)
- Trước sửa: `plans/T-192-pm-1995/truoc-sua-T123-Duyet-van-Chuc-vu-Chi-cuc-truong.png`.
- Sau sửa (MÔ PHỎNG — chèn luật vào phản hồi cấu hình vì không được ghi DEV): `sau-sua-T123-Duyet-Chuc-vu-Pho-Chi-cuc-truong.png` — Phó→"Phó Chi cục trưởng", T175→"Chi cục trưởng".
- Lập mới: `tao-moi-LTA-Pho-Chi-cuc-truong.png`.

## Test (AC-3)
- `dynamic-document-workspace-bbxnkl-party-a-position.spec.ts` (mới): 2/2 SUCCESS (lead chạy lại 11/12). Theo T-192: cả `features/document-dynamic/**` 2926/2926; `tsc --noEmit` exit 0; biome bỏ qua `.spec.ts`.

## AC-4
- Không ghi DEV, không commit.

## Còn mở (cần bạn quyết)
1. Chạy script thật trên DEV: `node tools/dev-sql-runner/run-dev-sql.js <tệp> --execute --confirm=89da4bc07353`, rồi `PUT /category/api/doc-type/refresh-cache`.
2. Sau đó chạy lại E2E thật trên DEV (bản đã lưu 34098 / 37538) để thay kết quả mô phỏng.
3. Bản 37538 đã lưu sẵn chữ sai "Chi cục trưởng" — chỉ tự sửa khi người dùng mở sửa và chọn lại Họ tên; không có script sửa dữ liệu cũ.
4. Đường lập mới không tái hiện được — nếu người báo vẫn gặp ở lập mới thì cần thêm tài khoản/các bước cụ thể.
