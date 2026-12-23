#!/bin/bash
# run.sh <user> <envtag LOCAL|DEV> — mật khẩu qua E2E_PASS; IDS truyền tiếp. LOCAL: FE :4400 + config-engine local; DEV: web DEV.
U="$1"; ENVTAG="$2"; P="${E2E_PASS:?dat E2E_PASS}"; D="$(cd "$(dirname "$0")" && pwd -W)"
cd "$LOCALAPPDATA/Temp/dtnn-jira" || exit 1
if [ "$ENVTAG" = LOCAL ]; then export CE_LOCAL=http://localhost:8104 BASE=http://localhost:4400; else unset CE_LOCAL INV_LOCAL; export BASE=http://10.15.24.72:8095; fi
ENVTAG="$ENVTAG" OUT="$D/anh" node e2e1223.cjs "$U" "$P" "$D/${SCEN:-rv4.cjs}" 2>&1 | tee -a "$D/log-$ENVTAG.txt"
