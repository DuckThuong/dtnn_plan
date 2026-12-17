# T-164 — BPMN gộp DEV + BBGN (DTHAU, TTIEP, KHAC)

Sinh ngày 10/12/2026 từ ảnh chụp trong `plans/T-131-bpmn-gop/` (dev-goc = engine DEV mới nhất, repo-head = HEAD repo, repo-t128 = bản làm việc). So sánh theo id phần tử (chuẩn hoá khoảng trắng, bỏ khác biệt CRLF/LF và `3776` ≡ `3776.0`). **Chưa deploy, chưa nạp thử vào engine.**

## NHAP_LTM_DTHAU  (DEV v55)

### 1. DEV ↔ repo-head

| Loại | Số | Chi tiết |
|---|---|---|
| Chỉ có ở DEV (designer thêm) | 10 | BBBGM×5, SAU_BBBGM×5 |
| Chỉ có ở repo-head | 16 | BBLM×8, SAU_BBLM×8 |
| Cùng id, nội dung khác | 19 | BBBGM_ok, BBLM_g1, BBLM_g2, BBLM_g3, BBLM_k1, BBLM_k2, BBLM_k3, BBLM_ok, SAU_BBBGM_ok, SAU_BBLM_g1, SAU_BBLM_g2, SAU_BBLM_g3, SAU_BBLM_k1, SAU_BBLM_k2, SAU_BBLM_k3, SAU_BBLM_ok, sp_BBLM, sp_PKTCL, sp_SAU_BBLM |

Chi tiết phần tử khác (DEV ≠ head):

- `BBBGM_ok`: sourceRef: DEV="BBBGM_g2" ≠ head="BBBGM_g1"
- `BBLM_g1`: name: DEV="NGƯỜI LẤY MẪU ký?" ≠ head="THỦ KHO ký?"
- `BBLM_g2`: name: DEV="ĐẠI DIỆN CƠ SỞ ký?" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK) ký?"
- `BBLM_g3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA ký?" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO ký?"
- `BBLM_k1`: name: DEV="NGƯỜI LẤY MẪU" ≠ head="THỦ KHO"; property signRole: DEV="SAMPLER" ≠ head="KEEPER"; property scopeLevel chỉ có ở head
- `BBLM_k2`: name: DEV="ĐẠI DIỆN CƠ SỞ" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK)"; property signRole: DEV="FACILITY_REP" ≠ head="PRESERV_TECH"; property scopeLevel chỉ có ở head
- `BBLM_k3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO"; property signRole: DEV="TEAM_LEAD" ≠ head="SITE_HEAD"; property scopeLevel chỉ có ở head
- `BBLM_ok`: sourceRef: DEV="BBLM_g3" ≠ head="BBLM_g4"
- `SAU_BBBGM_ok`: sourceRef: DEV="SAU_BBBGM_g2" ≠ head="SAU_BBBGM_g1"
- `SAU_BBLM_g1`: name: DEV="NGƯỜI LẤY MẪU ký?" ≠ head="THỦ KHO ký?"
- `SAU_BBLM_g2`: name: DEV="ĐẠI DIỆN CƠ SỞ ký?" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK) ký?"
- `SAU_BBLM_g3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA ký?" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO ký?"
- `SAU_BBLM_k1`: name: DEV="NGƯỜI LẤY MẪU" ≠ head="THỦ KHO"; property signRole: DEV="SAMPLER" ≠ head="KEEPER"; property scopeLevel chỉ có ở head
- `SAU_BBLM_k2`: name: DEV="ĐẠI DIỆN CƠ SỞ" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK)"; property signRole: DEV="FACILITY_REP" ≠ head="PRESERV_TECH"; property scopeLevel chỉ có ở head
- `SAU_BBLM_k3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO"; property signRole: DEV="TEAM_LEAD" ≠ head="SITE_HEAD"; property scopeLevel chỉ có ở head
- `SAU_BBLM_ok`: sourceRef: DEV="SAU_BBLM_g3" ≠ head="SAU_BBLM_g4"
- `sp_BBLM`: property signRole: DEV="TEAM_LEAD" ≠ head="QUALITY_HEAD"; property scopeLevel chỉ có ở head; property appliesWhen chỉ có ở head; documentation khác
- `sp_PKTCL`: khác ở nội dung con trực tiếp (không phải thuộc tính/property/điều kiện)
- `sp_SAU_BBLM`: property signRole: DEV="TEAM_LEAD" ≠ head="QUALITY_HEAD"; property scopeLevel chỉ có ở head; property appliesWhen chỉ có ở head; documentation khác

DI: DEV thêm 10 shape/edge, thiếu 11 (BBLM_g4, BBLM_g4_in, BBLM_g4_n, BBLM_k4, BBLM_k4_in, PKTCL_ok, SAU_BBLM_g4, SAU_BBLM_g4_in, SAU_BBLM_g4_n, SAU_BBLM_k4, SAU_BBLM_k4_in), khác toạ độ/waypoint 44.  

### 2. repo-head ↔ repo-t128: tách BBGN / T-151

**Phần BBGN (đưa vào bản gộp):**

- Thêm 26 phần tử: BBGN_endApproved, BBGN_endRejected, BBGN_g1, BBGN_g1_in, BBGN_g1_n, BBGN_g2, BBGN_g2_in, BBGN_g2_n, BBGN_k1, BBGN_k1_in, BBGN_k2, BBGN_k2_in, BBGN_ok, BBGN_start, grp_KTCL_SAU2, KHU_VUC_from_BBGN, KHU_VUC_from_KTCL_SAU2, KHU_VUC_to_BBGN, KHU_VUC_to_KTCL_SAU2, KTCL_SAU2_end, KTCL_SAU2_f_start, KTCL_SAU2_from_BBKTDK, KTCL_SAU2_gw, KTCL_SAU2_start, KTCL_SAU2_to_BBKTDK, sp_BBGN
- Bỏ 2: KTCL_SAU_from_BBKTDK, KTCL_SAU_to_BBKTDK (sp_BBKTDK rời grp_KTCL_SAU → grp_KTCL_SAU2)
- Đổi điều kiện `KHU_VUC_to_KTCL_SAU`: điều kiện: repo-t128="${(docTypeCode eq 'PKNCL') || ((docTypeCode eq 'BBLM' || docTypeCode eq 'BBBGM') && execut…" ≠ head="${((docTypeCode eq 'PKNCL' || docTypeCode eq 'BBKTDK')) || ((docTypeCode eq 'BBLM' || docT…" ; `KHU_VUC_to_KTCL_SAU2` = `${docTypeCode eq 'BBKTDK'}`
- Thứ tự luồng ra `KHU_VUC_gw` (repo-t128): grp_KTCL_SAU → sp_BBGN → grp_KTCL_SAU2 → sp_BBDC
- DI: thêm 26, bỏ 2, đổi toạ độ 20 (BBKTDK×19, sp×1)

**Phần KHÔNG phải BBGN (coi là T-151 — ĐÃ BỎ khỏi bản gộp):**

- Không có (repo-t128 chỉ chứa BBGN so với head).

### 3. Bản gộp `NHAP_LTM_DTHAU.bpmn` = DEV + chỉ phần BBGN

- Model so với DEV: thêm 26, bỏ 2, đổi 1 (KHU_VUC_to_KTCL_SAU) ⇒ trùng đúng tập BBGN: **True**
- Phần tử T-151 còn lọt vào bản gộp: **0**
- XML parse được; id trùng: **0**; sequenceFlow trỏ sai: **0**; DI trỏ phần tử không có: **0**
- Số `sp_BBGN`: **1**; `sp_BBKTDK` chỉ nằm trong `grp_KTCL_SAU2` (số bản: 1)
- Luồng ra `KHU_VUC_gw` quanh vùng đổi: **… grp_KTCL_SAU → sp_BBGN → grp_KTCL_SAU2 → sp_BBDC …** (đúng: True)
- `sp_BBGN` giống hệt `sp_BBGN` của DEV NHAP_LTM_DCNB v50 (OuterXml chuẩn hoá khoảng trắng): **False**
- Phần tử mới đều có BPMNShape/Edge. Phần tử thiếu DI sau gộp: 9 (DEV gốc: 9) — đúng bằng nợ cũ của DEV, không thêm mới
- finishWhen / treeWhen: bản gộp 0 / 0 = DEV 0 / 0 (không đưa T-151 vào)
- Định dạng: sửa bằng văn bản trên bản DEV, giữ LF, 2 dấu cách; không dùng XmlDocument.Save. Chỗ designer DEV sửa trùng vùng BBGN: `KHU_VUC_to_KTCL_SAU` và `sp_BBKTDK` của DEV == head nên chỉ chèn/di chuyển, không mất phần designer.

## NHAP_LTM_TTIEP  (DEV v40)

### 1. DEV ↔ repo-head

| Loại | Số | Chi tiết |
|---|---|---|
| Chỉ có ở DEV (designer thêm) | 10 | BBBGM×5, SAU_BBBGM×5 |
| Chỉ có ở repo-head | 16 | BBLM×8, SAU_BBLM×8 |
| Cùng id, nội dung khác | 19 | BBBGM_ok, BBLM_g1, BBLM_g2, BBLM_g3, BBLM_k1, BBLM_k2, BBLM_k3, BBLM_ok, SAU_BBBGM_ok, SAU_BBLM_g1, SAU_BBLM_g2, SAU_BBLM_g3, SAU_BBLM_k1, SAU_BBLM_k2, SAU_BBLM_k3, SAU_BBLM_ok, sp_BBLM, sp_PKTCL, sp_SAU_BBLM |

Chi tiết phần tử khác (DEV ≠ head):

- `BBBGM_ok`: sourceRef: DEV="BBBGM_g2" ≠ head="BBBGM_g1"
- `BBLM_g1`: name: DEV="NGƯỜI LẤY MẪU ký?" ≠ head="THỦ KHO ký?"
- `BBLM_g2`: name: DEV="ĐẠI DIỆN CƠ SỞ ký?" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK) ký?"
- `BBLM_g3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA ký?" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO ký?"
- `BBLM_k1`: name: DEV="NGƯỜI LẤY MẪU" ≠ head="THỦ KHO"; property signRole: DEV="SAMPLER" ≠ head="KEEPER"; property scopeLevel chỉ có ở head
- `BBLM_k2`: name: DEV="ĐẠI DIỆN CƠ SỞ" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK)"; property signRole: DEV="FACILITY_REP" ≠ head="PRESERV_TECH"; property scopeLevel chỉ có ở head
- `BBLM_k3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO"; property signRole: DEV="TEAM_LEAD" ≠ head="SITE_HEAD"; property scopeLevel chỉ có ở head
- `BBLM_ok`: sourceRef: DEV="BBLM_g3" ≠ head="BBLM_g4"
- `SAU_BBBGM_ok`: sourceRef: DEV="SAU_BBBGM_g2" ≠ head="SAU_BBBGM_g1"
- `SAU_BBLM_g1`: name: DEV="NGƯỜI LẤY MẪU ký?" ≠ head="THỦ KHO ký?"
- `SAU_BBLM_g2`: name: DEV="ĐẠI DIỆN CƠ SỞ ký?" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK) ký?"
- `SAU_BBLM_g3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA ký?" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO ký?"
- `SAU_BBLM_k1`: name: DEV="NGƯỜI LẤY MẪU" ≠ head="THỦ KHO"; property signRole: DEV="SAMPLER" ≠ head="KEEPER"; property scopeLevel chỉ có ở head
- `SAU_BBLM_k2`: name: DEV="ĐẠI DIỆN CƠ SỞ" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK)"; property signRole: DEV="FACILITY_REP" ≠ head="PRESERV_TECH"; property scopeLevel chỉ có ở head
- `SAU_BBLM_k3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO"; property signRole: DEV="TEAM_LEAD" ≠ head="SITE_HEAD"; property scopeLevel chỉ có ở head
- `SAU_BBLM_ok`: sourceRef: DEV="SAU_BBLM_g3" ≠ head="SAU_BBLM_g4"
- `sp_BBLM`: property signRole: DEV="TEAM_LEAD" ≠ head="QUALITY_HEAD"; property scopeLevel chỉ có ở head; property appliesWhen chỉ có ở head; documentation khác
- `sp_PKTCL`: khác ở nội dung con trực tiếp (không phải thuộc tính/property/điều kiện)
- `sp_SAU_BBLM`: property signRole: DEV="TEAM_LEAD" ≠ head="QUALITY_HEAD"; property scopeLevel chỉ có ở head; property appliesWhen chỉ có ở head; documentation khác

DI: DEV thêm 10 shape/edge, thiếu 11 (BBLM_g4, BBLM_g4_in, BBLM_g4_n, BBLM_k4, BBLM_k4_in, PKTCL_ok, SAU_BBLM_g4, SAU_BBLM_g4_in, SAU_BBLM_g4_n, SAU_BBLM_k4, SAU_BBLM_k4_in), khác toạ độ/waypoint 44.  

### 2. repo-head ↔ repo-t128: tách BBGN / T-151

**Phần BBGN (đưa vào bản gộp):**

- Thêm 26 phần tử: BBGN_endApproved, BBGN_endRejected, BBGN_g1, BBGN_g1_in, BBGN_g1_n, BBGN_g2, BBGN_g2_in, BBGN_g2_n, BBGN_k1, BBGN_k1_in, BBGN_k2, BBGN_k2_in, BBGN_ok, BBGN_start, grp_KTCL_SAU2, KHU_VUC_from_BBGN, KHU_VUC_from_KTCL_SAU2, KHU_VUC_to_BBGN, KHU_VUC_to_KTCL_SAU2, KTCL_SAU2_end, KTCL_SAU2_f_start, KTCL_SAU2_from_BBKTDK, KTCL_SAU2_gw, KTCL_SAU2_start, KTCL_SAU2_to_BBKTDK, sp_BBGN
- Bỏ 2: KTCL_SAU_from_BBKTDK, KTCL_SAU_to_BBKTDK (sp_BBKTDK rời grp_KTCL_SAU → grp_KTCL_SAU2)
- Đổi điều kiện `KHU_VUC_to_KTCL_SAU`: điều kiện: repo-t128="${(docTypeCode eq 'PKNCL') || ((docTypeCode eq 'BBLM' || docTypeCode eq 'BBBGM') && execut…" ≠ head="${((docTypeCode eq 'PKNCL' || docTypeCode eq 'BBKTDK')) || ((docTypeCode eq 'BBLM' || docT…" ; `KHU_VUC_to_KTCL_SAU2` = `${docTypeCode eq 'BBKTDK'}`
- Thứ tự luồng ra `KHU_VUC_gw` (repo-t128): grp_KTCL_SAU → sp_BBGN → grp_KTCL_SAU2 → sp_BBDC
- DI: thêm 26, bỏ 2, đổi toạ độ 20 (BBKTDK×19, sp×1)

**Phần KHÔNG phải BBGN (coi là T-151 — ĐÃ BỎ khỏi bản gộp):**

- Không có (repo-t128 chỉ chứa BBGN so với head).

### 3. Bản gộp `NHAP_LTM_TTIEP.bpmn` = DEV + chỉ phần BBGN

- Model so với DEV: thêm 26, bỏ 2, đổi 1 (KHU_VUC_to_KTCL_SAU) ⇒ trùng đúng tập BBGN: **True**
- Phần tử T-151 còn lọt vào bản gộp: **0**
- XML parse được; id trùng: **0**; sequenceFlow trỏ sai: **0**; DI trỏ phần tử không có: **0**
- Số `sp_BBGN`: **1**; `sp_BBKTDK` chỉ nằm trong `grp_KTCL_SAU2` (số bản: 1)
- Luồng ra `KHU_VUC_gw` quanh vùng đổi: **… grp_KTCL_SAU → sp_BBGN → grp_KTCL_SAU2 → sp_BBDC …** (đúng: True)
- `sp_BBGN` giống hệt `sp_BBGN` của DEV NHAP_LTM_DCNB v50 (OuterXml chuẩn hoá khoảng trắng): **False**
- Phần tử mới đều có BPMNShape/Edge. Phần tử thiếu DI sau gộp: 9 (DEV gốc: 9) — đúng bằng nợ cũ của DEV, không thêm mới
- finishWhen / treeWhen: bản gộp 0 / 0 = DEV 0 / 0 (không đưa T-151 vào)
- Định dạng: sửa bằng văn bản trên bản DEV, giữ LF, 2 dấu cách; không dùng XmlDocument.Save. Chỗ designer DEV sửa trùng vùng BBGN: `KHU_VUC_to_KTCL_SAU` và `sp_BBKTDK` của DEV == head nên chỉ chèn/di chuyển, không mất phần designer.

## NHAP_LTM_KHAC  (DEV v39)

### 1. DEV ↔ repo-head

| Loại | Số | Chi tiết |
|---|---|---|
| Chỉ có ở DEV (designer thêm) | 10 | BBBGM×5, SAU_BBBGM×5 |
| Chỉ có ở repo-head | 16 | BBLM×8, SAU_BBLM×8 |
| Cùng id, nội dung khác | 19 | BBBGM_ok, BBLM_g1, BBLM_g2, BBLM_g3, BBLM_k1, BBLM_k2, BBLM_k3, BBLM_ok, SAU_BBBGM_ok, SAU_BBLM_g1, SAU_BBLM_g2, SAU_BBLM_g3, SAU_BBLM_k1, SAU_BBLM_k2, SAU_BBLM_k3, SAU_BBLM_ok, sp_BBLM, sp_PKTCL, sp_SAU_BBLM |

Chi tiết phần tử khác (DEV ≠ head):

- `BBBGM_ok`: sourceRef: DEV="BBBGM_g2" ≠ head="BBBGM_g1"
- `BBLM_g1`: name: DEV="NGƯỜI LẤY MẪU ký?" ≠ head="THỦ KHO ký?"
- `BBLM_g2`: name: DEV="ĐẠI DIỆN CƠ SỞ ký?" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK) ký?"
- `BBLM_g3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA ký?" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO ký?"
- `BBLM_k1`: name: DEV="NGƯỜI LẤY MẪU" ≠ head="THỦ KHO"; property signRole: DEV="SAMPLER" ≠ head="KEEPER"; property scopeLevel chỉ có ở head
- `BBLM_k2`: name: DEV="ĐẠI DIỆN CƠ SỞ" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK)"; property signRole: DEV="FACILITY_REP" ≠ head="PRESERV_TECH"; property scopeLevel chỉ có ở head
- `BBLM_k3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO"; property signRole: DEV="TEAM_LEAD" ≠ head="SITE_HEAD"; property scopeLevel chỉ có ở head
- `BBLM_ok`: sourceRef: DEV="BBLM_g3" ≠ head="BBLM_g4"
- `SAU_BBBGM_ok`: sourceRef: DEV="SAU_BBBGM_g2" ≠ head="SAU_BBBGM_g1"
- `SAU_BBLM_g1`: name: DEV="NGƯỜI LẤY MẪU ký?" ≠ head="THỦ KHO ký?"
- `SAU_BBLM_g2`: name: DEV="ĐẠI DIỆN CƠ SỞ ký?" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK) ký?"
- `SAU_BBLM_g3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA ký?" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO ký?"
- `SAU_BBLM_k1`: name: DEV="NGƯỜI LẤY MẪU" ≠ head="THỦ KHO"; property signRole: DEV="SAMPLER" ≠ head="KEEPER"; property scopeLevel chỉ có ở head
- `SAU_BBLM_k2`: name: DEV="ĐẠI DIỆN CƠ SỞ" ≠ head="KỸ THUẬT VIÊN BẢO QUẢN (ĐK)"; property signRole: DEV="FACILITY_REP" ≠ head="PRESERV_TECH"; property scopeLevel chỉ có ở head
- `SAU_BBLM_k3`: name: DEV="TRƯỞNG ĐOÀN KIỂM TRA" ≠ head="TRƯỞNG/PHÓ TRƯỞNG ĐIỂM KHO"; property signRole: DEV="TEAM_LEAD" ≠ head="SITE_HEAD"; property scopeLevel chỉ có ở head
- `SAU_BBLM_ok`: sourceRef: DEV="SAU_BBLM_g3" ≠ head="SAU_BBLM_g4"
- `sp_BBLM`: property signRole: DEV="TEAM_LEAD" ≠ head="QUALITY_HEAD"; property scopeLevel chỉ có ở head; property appliesWhen chỉ có ở head; documentation khác
- `sp_PKTCL`: khác ở nội dung con trực tiếp (không phải thuộc tính/property/điều kiện)
- `sp_SAU_BBLM`: property signRole: DEV="TEAM_LEAD" ≠ head="QUALITY_HEAD"; property scopeLevel chỉ có ở head; property appliesWhen chỉ có ở head; documentation khác

DI: DEV thêm 10 shape/edge, thiếu 11 (BBLM_g4, BBLM_g4_in, BBLM_g4_n, BBLM_k4, BBLM_k4_in, PKTCL_ok, SAU_BBLM_g4, SAU_BBLM_g4_in, SAU_BBLM_g4_n, SAU_BBLM_k4, SAU_BBLM_k4_in), khác toạ độ/waypoint 44.  

### 2. repo-head ↔ repo-t128: tách BBGN / T-151

**Phần BBGN (đưa vào bản gộp):**

- Thêm 26 phần tử: BBGN_endApproved, BBGN_endRejected, BBGN_g1, BBGN_g1_in, BBGN_g1_n, BBGN_g2, BBGN_g2_in, BBGN_g2_n, BBGN_k1, BBGN_k1_in, BBGN_k2, BBGN_k2_in, BBGN_ok, BBGN_start, grp_KTCL_SAU2, KHU_VUC_from_BBGN, KHU_VUC_from_KTCL_SAU2, KHU_VUC_to_BBGN, KHU_VUC_to_KTCL_SAU2, KTCL_SAU2_end, KTCL_SAU2_f_start, KTCL_SAU2_from_BBKTDK, KTCL_SAU2_gw, KTCL_SAU2_start, KTCL_SAU2_to_BBKTDK, sp_BBGN
- Bỏ 2: KTCL_SAU_from_BBKTDK, KTCL_SAU_to_BBKTDK (sp_BBKTDK rời grp_KTCL_SAU → grp_KTCL_SAU2)
- Đổi điều kiện `KHU_VUC_to_KTCL_SAU`: điều kiện: repo-t128="${(docTypeCode eq 'PKNCL') || ((docTypeCode eq 'BBLM' || docTypeCode eq 'BBBGM') && execut…" ≠ head="${((docTypeCode eq 'PKNCL' || docTypeCode eq 'BBKTDK')) || ((docTypeCode eq 'BBLM' || docT…" ; `KHU_VUC_to_KTCL_SAU2` = `${docTypeCode eq 'BBKTDK'}`
- Thứ tự luồng ra `KHU_VUC_gw` (repo-t128): grp_KTCL_SAU → sp_BBGN → grp_KTCL_SAU2 → sp_BBDC
- DI: thêm 26, bỏ 2, đổi toạ độ 0 ()

**Phần KHÔNG phải BBGN (coi là T-151 — ĐÃ BỎ khỏi bản gộp):**

- Không có (repo-t128 chỉ chứa BBGN so với head).

### 3. Bản gộp `NHAP_LTM_KHAC.bpmn` = DEV + chỉ phần BBGN

- Model so với DEV: thêm 26, bỏ 2, đổi 1 (KHU_VUC_to_KTCL_SAU) ⇒ trùng đúng tập BBGN: **True**
- Phần tử T-151 còn lọt vào bản gộp: **0**
- XML parse được; id trùng: **0**; sequenceFlow trỏ sai: **0**; DI trỏ phần tử không có: **0**
- Số `sp_BBGN`: **1**; `sp_BBKTDK` chỉ nằm trong `grp_KTCL_SAU2` (số bản: 1)
- Luồng ra `KHU_VUC_gw` quanh vùng đổi: **… grp_KTCL_SAU → sp_BBGN → grp_KTCL_SAU2 → sp_BBDC …** (đúng: True)
- `sp_BBGN` giống hệt `sp_BBGN` của DEV NHAP_LTM_DCNB v50 (OuterXml chuẩn hoá khoảng trắng): **True**
- Phần tử mới đều có BPMNShape/Edge. Phần tử thiếu DI sau gộp: 11 (DEV gốc: 11) — đúng bằng nợ cũ của DEV, không thêm mới
- finishWhen / treeWhen: bản gộp 0 / 0 = DEV 0 / 0 (không đưa T-151 vào)
- Định dạng: sửa bằng văn bản trên bản DEV, giữ LF, 2 dấu cách; không dùng XmlDocument.Save. Chỗ designer DEV sửa trùng vùng BBGN: `KHU_VUC_to_KTCL_SAU` và `sp_BBKTDK` của DEV == head nên chỉ chèn/di chuyển, không mất phần designer.


## Ghi chú chung (T-164: DTHAU, TTIEP, KHAC)

- Bản gộp nằm cạnh báo cáo này: `NHAP_LTM_DTHAU.bpmn`, `NHAP_LTM_TTIEP.bpmn`, `NHAP_LTM_KHAC.bpmn` (nền = bản engine DEV v55/v40/v39, giữ LF, sửa bằng văn bản bằng `tao-ban-gop-van-ban.ps1`). **Chưa deploy, KHÔNG chạy script DB, KHÔNG sửa tệp trong code/backend.**
- Chỗ xung đột và cách gộp (cả 3 tệp giống nhau): designer DEV sửa chuỗi ký BBLM/BBBGM nằm TRONG `grp_KTCL_SAU` (BBBGM thêm bước k2/g2; BBLM đổi vai SAMPLER/FACILITY_REP/TEAM_LEAD, bỏ k4/g4) — vùng này T-128 không đụng ngoài việc rút `sp_BBKTDK` ⇒ giữ nguyên phần của DEV. `sp_BBKTDK` của DEV == head nên chỉ được rút ra rồi đặt vào `grp_KTCL_SAU2`. `KHU_VUC_to_KTCL_SAU` DEV == head nên thay bằng điều kiện của repo-t128 (bỏ `BBKTDK`). Luồng ra `KHU_VUC_gw` DEV == head, chỉ chèn `sp_BBGN`, `grp_KTCL_SAU2` sau `grp_KTCL_SAU`.
- Khác biệt nhỏ: `sp_BBGN` của DTHAU/TTIEP (T-132) có thêm `<documentation>` so với DCNB v50 (không ảnh hưởng engine); `sp_BBGN` của KHAC giống hệt DCNB v50. Chuỗi ký của cả 3 giống DCNB.
- Kiểm bằng Flowable: chép 3 tệp gộp vào thư mục tạm ngoài repo (cùng 7 tệp còn lại của repo), chạy `gradlew :bpm-service:cleanTest :bpm-service:test --tests "*ImportTree*"` với `BPMN_DIR` trỏ thư mục tạm (15:17 10/12/2026): T132 6/6 (DTHAU+TTIEP: BpmnXMLConverter + ProcessValidator, thứ tự, DI), Vong58 26/26 (gồm ca T-133 cho KHAC), T134 8/8, ClkkCucT151 13/13, StocktakeSurplus 5/5 — 0 lỗi. Không để lại tệp nào trong repo.
- DI nợ cũ của DEV: DTHAU/TTIEP thiếu 9, KHAC thiếu 11 (đều bằng DEV gốc, không thêm mới).
- Ngoài phạm vi, chưa làm: deploy (PUT /category/api/wf-draft/update rồi POST /deploy kèm originalKey, chỉ sau khi @thuongtd6 cho phép) và ảnh chụp cây tiến trình local (AC-1) — cần bản gộp nạp lên engine mới chụp được.
