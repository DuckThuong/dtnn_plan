# Chân người lập theo chức vụ — BBBGHSO · PKNCL · BBLM (23/12/2026)

Nguồn: UAT 23/12, c1_ktbq_cv1 gửi duyệt Biên bản bàn giao hồ sơ bị báo «chức vụ … của người lập không có chân ký». BA xác nhận
trưởng phòng và chuyên viên Phòng KTBQ đều được lập và ký chân Phòng KTBQ. Rà các loại cùng lỗi theo md, câu hỏi BA ở `cau-hoi-261223.md`.

## Task phải sửa

| Loại | Docs yêu cầu | Đã sửa |
|---|---|---|
| BBBGHSO | Chân Phòng KTBQ là người lập: trưởng phòng và chuyên viên (BA 23/12, md chưa ghi) | Cấu hình `initiatorStepByPosition`: `"*"` + đơn vị Phòng KTBQ, kèm `role:QUALITY_HEAD` / `PRESERV_TECH_DEPT`. 2 luật theo quy trình (khoá chân k1 / k3) |
| PKNCL | `03-phieu-kiem-nghiem-chat-luong.md:153, 185`: CCT → k3 · Trưởng / Phó phòng → k2 · còn lại → k1 Người kiểm nghiệm | Cấu hình `initiatorStepByPosition` theo bảng ánh xạ, 1 luật |
| BBLM | `04-bien-ban-lay-mau.md:159, 200`: chân 4 «PHÒNG KTBQ (KỸ THUẬT VIÊN BẢO QUẢN)» | BPMN chiều nhập `BBLM_k4`: `QUALITY_HEAD` → `PRESERV_TECH@BRANCH`, giống chiều xuất |
| BBBGM | `05-bien-ban-ban-giao-mau.md:136`: người lập là đại diện đơn vị bàn giao mẫu, không ghi chức vụ | Chưa sửa, chờ BA (Q1) |

## BE sửa

- `config-engine` `DocSignerPositionRules`: phần tử `{"position":"*", orgNameLike / orgCodeSuffix}` nghĩa là mọi chức vụ của đơn vị khớp. `"*"` không kèm đơn vị thì không khớp ai.
- `config-engine` `DocApprovalEngineAdapter.previewPolicyContext`: lúc xem trước form chưa lưu, ngữ cảnh APPLY_WHEN của luật chân người lập có `PROCESS_KEY` do server quyết định. Lỗi do E2E bắt được: «Lưu và gửi duyệt» của BBBGHSO báo không có chân.
- `category` `DocTypeConfigKeyValidator`: `initiatorStepByPosition` nhận phần tử dạng đối tượng. Trước đây báo 400 cả cấu hình đang có trên DEV. Cũng nhận `"*"`, nhưng chỉ khi kèm đơn vị.
- BPMN repo: `NHAP_LTM_DTHAU`, `NHAP_LTM_TTIEP`, `NHAP_LTM_KHAC` — `BBLM_k4` → `PRESERV_TECH`.
- Script: `bbbghso-chan-ktbq-nguoi-lap-261223.sql`, `pkncl-chan-nguoi-lap-theo-chuc-vu-261223.sql`.

FE: không sửa. FE kiểm trước bằng kế hoạch ký do BE trả về.

## Môi trường

- DEV: đã chạy 2 script (luật 14479, 14480, 14481). Đã deploy BPMN `NHAP_LTM_KHAC` v43, `NHAP_LTM_DCGCC` v27 (vá đúng `BBLM_k4` trên bản đang chạy). BE mới chưa deploy, nên trên DEV phần `"*"` chưa có tác dụng.
- SIT / UAT: chưa chạy script, chưa deploy BPMN. UAT còn phải cấp quyền kho Chi cục cho tài khoản KTBQ (`uat-ktbq-quyen-kho-261223/01-cap-quyen-chi-cuc.sql`).

## Đã test

- Unit: `DocSignerPositionRulesTest` 17, `DocApprovalEngineAdapterPreviewContextTest` 2, `DocInitiatorStepPolicyTest` 2. Toàn module config-engine-service và category-service chạy trước commit.
- E2E local: BE local trỏ DB DEV, FE :4400, đăng nhập tài khoản thật, A/B với BE DEV. Gọi API kế hoạch ký mà popup Gửi duyệt dùng, không bấm nút trên UI.
  - Chuyên viên KTBQ (`luong_ktbq_kv2` tạm đổi chức vụ, đã hoàn tác):
    - BBBGHSO Lưu và gửi duyệt: k1.
    - PKNCL Lưu và gửi duyệt: k1.
    - BBBGHSO Dự thảo 39054 tạo mới, Gửi duyệt: k1.
    - BE DEV cả 3 ca đều «không có chân».
  - Trưởng phòng KTBQ: BBBGHSO k1 · PKNCL k2.
  - Thủ kho: vẫn bị chặn.
  - Chi cục trưởng: PKNCL k3.

## CHƯA TEST

- **PKNCL — Gửi duyệt bản Dự thảo đã lưu** của chuyên viên KTBQ: không tạo được Dự thảo vì dữ liệu DEV không còn Biên bản lấy mẫu nào chọn được.
- **BBLM chân 4 — KTV Phòng KTBQ được chọn và ký**: chưa E2E, mới kiểm BPMN trên engine DEV.
- **Thao tác trên UI**: chưa bấm Gửi duyệt → Xác nhận trên màn hình, chưa ký PIN và chưa gửi duyệt thật. Mới kiểm qua API kế hoạch ký.
- **Phó trưởng phòng KTBQ lập PKNCL được giao k2**: chỉ có unit test, DEV không có tài khoản phù hợp.
- **SIT / UAT**: chưa test.
- **BBBGM**: chưa làm, chờ BA.

## Còn tồn (ngoài phạm vi)

- DEV `NHAP_LTM_DTHAU` v57 / `NHAP_LTM_TTIEP` v42 vẫn chạy chuỗi BBLM cũ «NGƯỜI LẤY MẪU», chưa có chuỗi BA chốt ngày 18/12. Repo `NHAP_LTM_DCGCC` vẫn là chuỗi BBLM cũ, lệch DEV.
- Dự thảo thử 39054 (`BBBGHS-1073-2026-CCKVI-KTBQ`) còn trên DEV, xoá được.
