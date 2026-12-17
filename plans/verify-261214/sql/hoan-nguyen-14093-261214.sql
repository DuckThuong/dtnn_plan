-- E2E-261214 (T-247, PM-1995): hoàn nguyên BBXNKL 14093 về đúng trạng thái trước khi verify. DEV, LEAD chạy.
-- Nguồn: plans/verify-261214/tao-moi.tsv + PM-1995/ghi-dev/0-select-truoc.md (SELECT 09:33:12).
-- Mỗi câu có điều kiện theo giá trị hiện tại: nếu ai đó đã sửa tiếp thì 0 dòng, không ghi đè.

-- PARTY_A_REP_NAME. Kỳ vọng 1 dòng.
UPDATE DOC_ATTR SET VALUE = 'song-xuan-test-g1-261029', UPDATED_BY = NULL, UPDATED_AT = NULL
 WHERE DOC_ATTR_ID = 280293 AND DOC_HEADER_ID = 14093 AND FIELD_KEY = 'PARTY_A_REP_NAME'
   AND VALUE = 'T123 Duyệt' AND UPDATED_BY = 'admin_dtnn';

-- PARTY_A_REP_POSITION. Kỳ vọng 1 dòng.
UPDATE DOC_ATTR SET VALUE = 'Chi cục trưởng', UPDATED_BY = NULL, UPDATED_AT = NULL
 WHERE DOC_ATTR_ID = 280294 AND DOC_HEADER_ID = 14093 AND FIELD_KEY = 'PARTY_A_REP_POSITION'
   AND VALUE = 'Phó Chi cục trưởng' AND UPDATED_BY = 'admin_dtnn';

-- PARTY_A_ORG. Kỳ vọng 1 dòng.
UPDATE DOC_ATTR SET VALUE = 'Chi cục Dự trữ Hà Nội', UPDATED_BY = NULL, UPDATED_AT = NULL
 WHERE DOC_ATTR_ID = 280292 AND DOC_HEADER_ID = 14093 AND FIELD_KEY = 'PARTY_A_ORG'
   AND VALUE = 'Chi cục DTNN khu vực I' AND UPDATED_BY = 'admin_dtnn';

-- DOC_HEADER audit. Kỳ vọng 1 dòng.
UPDATE DOC_HEADER SET UPDATED_BY = 'thuong_test', UPDATED_AT = TO_DATE('2026-11-18 09:00:12', 'YYYY-MM-DD HH24:MI:SS')
 WHERE DOC_HEADER_ID = 14093 AND APPROVAL_STATUS = 'DuThao' AND UPDATED_BY = 'admin_dtnn';
