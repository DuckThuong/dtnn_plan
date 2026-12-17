Bước 2 — sau khi chọn "T123 Duyệt" + Lưu (PUT /config-engine/api/business-minutes/update 200, Lưu lúc 2026-12-14T02:35:12Z = 09:35:12 giờ máy; DB ghi 09:35:47 giờ DB)

DOC_ATTR 14093 FIELD_KEY LIKE 'PARTY_A%':
280292 | PARTY_A_ORG          | Chi cục DTNN khu vực I  | admin_dtnn | 2026-12-14 09:35:47   (trước: Chi cục Dự trữ Hà Nội — FE tự điền lại từ nguồn khi mở form, KHÔNG do tôi sửa)
280293 | PARTY_A_REP_NAME     | T123 Duyệt              | admin_dtnn | 2026-12-14 09:35:47   (trước: song-xuan-test-g1-261029)
280294 | PARTY_A_REP_POSITION | Phó Chi cục trưởng      | admin_dtnn | 2026-12-14 09:35:47   (trước: Chi cục trưởng)

DOC_HEADER 14093: APPROVAL_STATUS=DuThao, UPDATED_BY=admin_dtnn, UPDATED_AT=2026-12-14 09:35:47 (trước: thuong_test 2026-11-18 09:00:12)
DOC_ATTR khác: chỉ 3 dòng trên có UPDATED_AT ngày 14/12 (25 dòng, hash 56503387092). DOC_GRID_ATTR không đổi (6 / 8598157995).
Kỳ vọng PARTY_A_REP_POSITION='Phó Chi cục trưởng' => ĐẠT.
