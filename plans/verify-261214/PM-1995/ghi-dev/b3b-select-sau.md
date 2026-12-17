Bước 3b (thêm, kiểm phía BE) — gửi thẳng PUT /config-engine/api/business-minutes/update với body FE của bước 3, chỉ đổi
PARTY_A_REP_NAME='T123 Duyệt' + PARTY_A_REP_POSITION='Chi cục trưởng' (Chức vụ GIẢ, đúng kịch bản lỗi DOC_ATTR 37538/37750/37760).
Gửi lúc 2026-12-14T02:37:38Z. HTTP 200, response attrs: PARTY_A_REP_NAME='T123 Duyệt', PARTY_A_REP_POSITION='Phó Chi cục trưởng'.

DOC_ATTR 14093:
280292 | PARTY_A_ORG          | Chi cục DTNN khu vực I | 2026-12-14 09:35:47 (không đổi)
280293 | PARTY_A_REP_NAME     | T123 Duyệt             | admin_dtnn | 2026-12-14 09:38:12
280294 | PARTY_A_REP_POSITION | Phó Chi cục trưởng     | admin_dtnn | 2026-12-14 09:38:12
DOC_HEADER UPDATED_AT=2026-12-14 09:38:12, DuThao.
=> BE bỏ Chức vụ client gửi và tính lại theo Họ tên: ĐẠT.
