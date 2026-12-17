# T-440 · V84-B8 (PM-2059) — đặc tả việc con

Nguồn: `nhap-hang-vao-kho.md:96-97` · BA-84:56 · `bao-cao-tong-hop-261216.md:226` (B8.1: trùng theo CẶP Serial thiết bị + Mã bộ phận, giữ câu báo, thêm chặn BE).

## Hiện trạng (đã kiểm)
- FE đã chặn: `grid-import-child.util.ts` `findChildDuplicates`; câu báo ở `dynamic-document-workspace.component.ts:10604-10608`. KHÔNG sửa FE.
- FE gửi cùng một tệp 2 lần tới `POST /grid-import`: `gridKey=SERIAL` (lưới cha) rồi `gridKey=SERIAL_PART` (lưới con). BE chỉ đọc, chưa ghi CSDL.
- DEV, NHVK (DOC_TYPE_ID 516), lưới `SERIAL_PART`: `GROUP_BY_FIELD=DEVICE_SERIAL_NO`; cột DEVICE_SERIAL_NO "Serial thiết bị" (LABEL), PART_KIND (LABEL), PART_CODE "Mã bộ phận" (LABEL), PART_NAME (LABEL), SERIAL_NO "Serial bộ phận" (INPUT). Luật REQUIRED (`DOC_FIELD_RULE`): DEVICE_SERIAL_NO, PART_CODE, SERIAL_NO.
- Lưới `SERIAL`, `SERIAL_LOT` không có GROUP_BY_FIELD.

## Phần 1 — BE + unit test (không sửa tệp nào khác)
Tệp: `DocGridImportService.java`, `messages.properties`, `messages_vi.properties`, `DocGridImportServiceTest.java` (module config-engine-service).

1. Chỉ kiểm khi lưới có `GROUP_BY_FIELD` khác rỗng. Không viết cứng NHVK / SERIAL_PART / PART_CODE.
2. Cột nhận diện = cột đang hiệu lực của lưới, widget LABEL hoặc FILE, có luật REQUIRED đang hiệu lực (`DocFieldRuleRepository.findByDocTypeFieldIdIn`, kể cả luật có APPLY_WHEN, như `DocFormRenderService.requiredFieldIds(rules, false)`), khác cột nhóm. Không có cột nào ⇒ không kiểm. Cùng nghĩa với `childKeyCols` của FE.
3. Khoá = giá trị cột nhóm (đã trim, PHÂN BIỆT hoa thường) + các cột nhận diện (trim, KHÔNG phân biệt hoa thường). So khớp tên GROUP_BY_FIELD với FIELD_KEY không phân biệt hoa thường. Dòng thiếu cột nhóm hoặc thiếu một cột nhận diện ⇒ bỏ qua, không tính trùng.
4. Có trùng ⇒ `ValidationException`, câu giống FE từng chữ, gộp mọi nhóm trùng bằng `; `:
   `Tệp có dòng trùng, chưa nhập dữ liệu. Dòng 6, 7: Mã bộ phận PK-MF-01 bị trùng (MRXCAHKD30kVA).`
   Nhãn cột = nhãn cấu hình, thiếu thì nhãn từ điển, thiếu nữa thì FIELD_KEY. Giá trị in ra = giá trị của dòng đầu tiên trong nhóm.
5. Số dòng = số dòng THẬT trong Excel (kể cả khi tệp có dòng trống). `DocGridImportResultDto` không đổi.
6. Khoá câu báo thêm ở CẢ 2 tệp messages (VI + EN). Tệp `_vi`: chữ Việt escape `\uXXXX`. Truyền số dòng dạng chuỗi để MessageFormat không chèn dấu phân cách.
7. `ValidationException` phải đi qua nguyên vẹn ở `catch` của `parse` (hiện đã ném lại).

Unit test (tên chứa AC id):
- AC1: 2 dòng cùng cặp ⇒ lỗi, kiểm đúng số dòng, nhãn, serial; thêm ca khác hoa thường ở Mã bộ phận, ca có dòng trống xen giữa, ca 2 nhóm trùng.
- AC2: cùng Mã bộ phận khác Serial ⇒ trả đủ dòng.
- Lưới không có GROUP_BY_FIELD có dòng giống nhau ⇒ vẫn nhập được (không hồi quy).
- Dòng thiếu Mã bộ phận ⇒ không báo trùng. Không có luật REQUIRED ở cột LABEL nào ⇒ không kiểm.
- Kiểm cả câu tiếng Việt đầy đủ bằng tệp `messages_vi.properties` thật, không chỉ khoá.

Chạy: `./gradlew :config-engine-service:test`. Báo "Unable to delete output.bin" = người khác đang chạy: chờ rồi chạy lại, không xoá build, không dừng tiến trình của người khác. Nộp kèm số test chạy / đỏ. KHÔNG commit (trưởng nhóm rà rồi mới commit).

## Phần 2 — Excel mẫu + E2E
Tệp: chỉ trong `plans/T-440/e2e/`.

1. `trung.xlsx`: dựa theo mẫu kiểu 3 (`plans/verify-261214/PM-2059/jira-attachment/Mau_serial_tb_bp.xlsx`), có 2 dòng cùng Serial thiết bị + Mã bộ phận.
2. `khong-trung.xlsx`: cùng Mã bộ phận ở 2 Serial thiết bị khác nhau, không cặp nào trùng.
   Mã bộ phận phải có thật trong danh mục của mặt hàng trên phiếu dùng để thử. Serial dùng tiền tố `T440-`.
3. Kịch bản gồm 2 lớp:
   - Gọi thẳng API BE local `POST …/grid-import` với `gridKey=SERIAL_PART`: `trung.xlsx` ⇒ 400 + đúng câu; `khong-trung.xlsx` ⇒ 200, đủ dòng. Lớp này chứng minh BE tự chặn (giao diện vốn đã chặn sẵn).
   - Giao diện FE local (:4400) trên NHVK kiểu 3: `trung.xlsx` ⇒ đúng MỘT thông báo lỗi, lưới giữ nguyên; `khong-trung.xlsx` ⇒ nhập được, lưới có đủ thiết bị + serial bộ phận.
4. Chỉ thao tác trên phiếu TỰ TẠO cho T-440; không sửa, không lưu lên phiếu của người khác. Ghi lại mã phiếu đã tạo. Không tạo được phiếu thì dừng và hỏi trưởng nhóm, không mượn phiếu khác.
5. BE local phải chạy mã có phần 1. Chưa có thì soạn tệp + kịch bản trước, đợi trưởng nhóm báo mới chạy; KHÔNG ghi kết quả khi chưa chạy.
6. Nhật ký, ảnh, JSON không chứa token, cookie, mật khẩu. Tài khoản lấy từ biến trong `bi-mat.env` của phòng.
7. Kết quả ở `plans/T-440/e2e/ket-qua.md`: từng ca, mong đợi, thực tế, tệp bằng chứng, đạt / không đạt / chưa chạy.
