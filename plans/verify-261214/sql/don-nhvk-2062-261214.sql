-- E2E-261214 (PM-2062): xoá mềm NHVK test 37988 NHVK/0056/2026/CC-HN (admin_dtnn lập 14/12 10:22:00, serial E2E-261214-SN-2062-1, PNK ZZT1968-01).
-- Nguồn: plans/verify-261214/PM-2062/lan-3/sql-truoc-sau.sql. PNK 11817 không bị đổi. DOC_NO_COUNTER 28063 giữ LAST_SEQ=56 (không lùi số).
-- Kỳ vọng 1 dòng.
UPDATE DOC_HEADER SET STATUS = 0
 WHERE DOC_HEADER_ID = 37988 AND DOC_TYPE_CODE = 'NHVK' AND DOC_NO = 'NHVK/0056/2026/CC-HN'
   AND CREATED_BY = 'admin_dtnn' AND STATUS = 1;
