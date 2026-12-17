# PM-1995 — Kiểm trên web DEV sau khi chạy cấu hình (11/12/2026)

**Kết quả: ĐẠT.** Trên bản đã lưu, đổi "Bên A — Họ tên" thì "Bên A — Chức vụ" đổi theo, cả hai chiều.

## Bản ghi dùng
- DOC_HEADER_ID **14093**, `BBXNKL/0522/2026/CC-HN`, chiều IMPORT, `DuThao`, STATUS 1, METHOD NHAP_KHAC, kho (DOC_HEADER_WAREHOUSE) 16.
- Không dùng 34098 vì bản này đã xoá mềm (STATUS=0). Không dùng 37538 vì đã Đã hủy.
- Nguồn Họ tên theo DOC_TYPE_FIELD 5488 (SQL, DEPENDS_ON WAREHOUSE_ID). Với WAREHOUSE_ID=16 danh sách có `T123 Duyệt` (DEPUTY_BRANCH_LEADER) và `T175 Chi cục trưởng` (BRANCH_LEADER).
- Cấu hình đã có trên DEV: DOC_FIELD_RULE 14110 (DOC_TYPE_FIELD 5482, ACTION_POLICY `{"sourceRefreshOnParentChange":["PARTY_A_REP_POSITION"]}`, STATUS 1, tạo 11/12 10:19:27).

## Các bước (tài khoản admin, Chrome headless, script `verify-bbxnkl.js 14093 run`)
1. Mở `/document-dynamic/import/14093?docCode=BBXNKL&mode=view`, bấm nút **Chỉnh sửa**. Form chuyển sang `/document-dynamic/menu/NHAP_HANG_QT/14093`.

| # | Thao tác | Họ tên | Chức vụ thấy được | Mong đợi | Kết quả | Ảnh |
|---|---|---|---|---|---|---|
| 1 | Trước khi đổi | song-xuan-test-g1-261029 | Chi cục trưởng | — | — | `14093-01-truoc.png` |
| 2 | Chọn Phó CCT | T123 Duyệt | Phó Chi cục trưởng | Phó Chi cục trưởng | Đạt | `14093-02-chon-pho-cct.png` |
| 3 | Chọn lại CCT | T175 Chi cục trưởng | Chi cục trưởng | Chi cục trưởng | Đạt | `14093-03-chon-lai-cct.png` |
| 4 | CCT → Phó CCT | T123 Duyệt | Phó Chi cục trưởng | Phó Chi cục trưởng | Đạt | `14093-04-chon-lai-pho-cct.png` |

Mỗi ảnh có thêm bản `-full.png` (cả màn hình). Bước cuối: đóng trình duyệt, KHÔNG bấm Lưu.

## SELECT trước / sau (MCP oracle, DEV)
| | APPROVAL_STATUS | UPDATED_AT | PARTY_A_REP_NAME | PARTY_A_REP_POSITION |
|---|---|---|---|---|
| Trước (10:22:54) | DuThao | 2026-11-18 09:00:12 (thuong_test) | song-xuan-test-g1-261029 | Chi cục trưởng |
| Sau (10:26:10) | DuThao | 2026-11-18 09:00:12 (thuong_test) | song-xuan-test-g1-261029 | Chi cục trưởng |

→ Không đổi.

## Request không phải GET (`requests-14093-run.log`)
- `POST http://10.15.24.36:7080/realms/dtnn/login-actions/authenticate` (đăng nhập Keycloak) — 1 lần
- `POST /config-engine/api/business-minutes/field-options/batch` (tải danh sách chọn) — 7 lần
- Bị chặn: **0** (không phát sinh PUT/DELETE/PATCH hay POST ghi dữ liệu).
- Lần chạy dò (`requests-14093-explore.log`): 1 POST đăng nhập + 4 POST field-options/batch, bị chặn 0.
