#!/bin/bash
# run.sh <user> <tag> [LOCAL|DEV]  — mật khẩu qua env E2E_PASS; các env TBNH/VOUCHERS/TREE/SERIAL_SAVE truyền tiếp
U="$1"; TAG="$2"; BE="${3:-LOCAL}"; P="${E2E_PASS:?dat bien E2E_PASS = mat khau tai khoan $U}"
D="$(cd "$(dirname "$0")" && pwd -W)"
cd "$LOCALAPPDATA/Temp/dtnn-jira" || exit 1
if [ "$BE" = LOCAL ]; then export CE_LOCAL=http://localhost:8104 INV_LOCAL=http://localhost:8103; else unset CE_LOCAL INV_LOCAL; fi
TAG="$TAG" BASE=http://localhost:4400 node e2e1223.cjs "$U" "$P" "$D/${SCEN:-cay-bkch.cjs}" 2>&1 | tee -a "$D/log-$TAG-$BE.txt"
