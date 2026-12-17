-- E2E-261214 (PM-1947): trả bước GIÁM SÁT (BKCH_k1) của 19273 BKCH/0556/2026/CC-HN về thukho_luong như trước lúc LEAD đổi sang admin_dtnn (14/12 10:59:12).
-- Anh @thuongtd6 confirm 10:56 (đổi sang admin rồi LEAD viết script trả lại). Giao diện không đổi lại được vì thukho_luong giữ dòng MANUAL BKCH_k2
-- nên bị loại khỏi danh sách ứng viên bước k1. Trạng thái gốc: PM-1947/lan-3/0-select-truoc-doi.md. Mỗi câu kỳ vọng 1 dòng.

-- Ô form người giám sát (đường đổi theo form)
UPDATE DOC_ATTR SET VALUE = 'thukho_luong', UPDATED_BY = NULL, UPDATED_AT = NULL
 WHERE DOC_ATTR_ID = 418212 AND DOC_HEADER_ID = 19273 AND FIELD_KEY = 'SUPERVISOR_USER' AND VALUE = 'admin_dtnn';

-- Task đang chạy
UPDATE ACT_RU_TASK SET ASSIGNEE_ = 'thukho_luong', REV_ = 2
 WHERE ID_ = '5e094c14-e24e-11f1-9491-0242ac14000d' AND ASSIGNEE_ = 'admin_dtnn' AND REV_ = 3;

-- Lịch sử task
UPDATE ACT_HI_TASKINST SET ASSIGNEE_ = 'thukho_luong', REV_ = 2, LAST_UPDATED_TIME_ = TIMESTAMP '2026-11-17 13:16:03.899'
 WHERE ID_ = '5e094c14-e24e-11f1-9491-0242ac14000d' AND ASSIGNEE_ = 'admin_dtnn' AND REV_ = 3;

-- Liên kết admin sinh ra lúc đổi (giờ giao "Việc của tôi" đọc từ dòng assignee mới nhất)
DELETE FROM ACT_HI_IDENTITYLINK
 WHERE ID_ = 'b8d8e345-f772-11f1-9c31-0242ac140006' AND TYPE_ = 'assignee' AND USER_ID_ = 'admin_dtnn';
DELETE FROM ACT_HI_IDENTITYLINK
 WHERE ID_ = 'b8d95876-f772-11f1-9c31-0242ac140006' AND TYPE_ = 'participant' AND USER_ID_ = 'admin_dtnn';
DELETE FROM ACT_RU_IDENTITYLINK
 WHERE ID_ = 'b8d95876-f772-11f1-9c31-0242ac140006' AND TYPE_ = 'participant' AND USER_ID_ = 'admin_dtnn';
