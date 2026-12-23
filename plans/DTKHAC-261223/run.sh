#!/bin/bash
# run.sh <user> <log-tag> [LOCAL|DEV]  — env ACT/SRC/ID/OVR/... truyền tiếp; ALLOW_WRITE tuỳ lần chạy
U="$1"; TAG="$2"; BE="${3:-LOCAL}"; P="${E2E_PASS:?dat bien E2E_PASS = mat khau tai khoan $U}"
D="$(cd "$(dirname "$0")" && pwd -W)"
cd "$LOCALAPPDATA/Temp/dtnn-jira" || exit 1
if [ "$BE" = LOCAL ]; then export CE_LOCAL=http://localhost:8104 INV_LOCAL=http://localhost:8103; else unset CE_LOCAL INV_LOCAL; fi
E2E_USER="$U" BASE=http://localhost:4400 node e2e1223.cjs "$U" "$P" "$D/doc.cjs" 2>&1 | tee -a "$D/log-$TAG.txt"
