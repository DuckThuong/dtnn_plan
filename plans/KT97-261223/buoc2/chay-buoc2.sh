#!/usr/bin/env bash
# #26 KT-97 BƯỚC 2 — chạy SAU khi LEAD đã tắt 2 cờ FINISH_BLOCK_DRAFT / FINISH_BLOCK_SERIAL_IN_PROGRESS trên DB DEV.
# Mật khẩu đọc từ biến môi trường (không ghi cứng): PW_KV3 (luong_chicuc3), PW_ADMIN (admin_dtnn).
# Mỗi kịch bản tự chờ cache AP_DOMAIN 60 s của BE local, Kết thúc rồi Mở lại ngay (finally mở lại nếu lỗi giữa chừng).
# Chạy 1 ca: ./chay-buoc2.sh ca1 | ca3 | bbkk | doichung ; không tham số = cả 4 ca theo thứ tự.
set -u
: "${PW_KV3:?thiếu PW_KV3}"; : "${PW_ADMIN:?thiếu PW_ADMIN}"
D="$(cd "$(dirname "$0")" && pwd -W 2>/dev/null || pwd)"
H="$LOCALAPPDATA/Temp/dtnn-jira"
export BASE=http://localhost:4400 CE_LOCAL=http://localhost:8104 INV_LOCAL=http://localhost:8103 KT97_WRITE=1
run() { # $1 nhãn  $2 user  $3 pass  $4 kịch bản
  echo "### $1 — $(date +%H:%M:%S)"
  (cd "$H" && node e2e1223.cjs "$2" "$3" "$D/$4") 2>&1 | tee "$D/log-$1.txt" | grep -E "PASS|FAIL|INFO|KẾT QUẢ|!!!|cờ đã tắt|HẾT GIỜ|ERR|LOGIN"
}
WHICH="${1:-all}"
[[ $WHICH == all || $WHICH == ca1 ]] && run ca1-du-thao luong_chicuc3 "$PW_KV3" ca1-du-thao.cjs
[[ $WHICH == all || $WHICH == ca3 ]] && run ca3-serial admin_dtnn "$PW_ADMIN" ca3-serial.cjs
[[ $WHICH == all || $WHICH == bbkk ]] && run ca-bbkk admin_dtnn "$PW_ADMIN" ca-bbkk.cjs
[[ $WHICH == all || $WHICH == doichung ]] && run doi-chung-cho-duyet admin_dtnn "$PW_ADMIN" doi-chung-cho-duyet.cjs
echo "### xong — $(date +%H:%M:%S). Báo LEAD bật lại cờ (ROLLBACK)."
