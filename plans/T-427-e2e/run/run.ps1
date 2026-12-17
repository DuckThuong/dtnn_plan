param([string]$Scen, [string]$Who = 'ADMIN', [switch]$Write)
# Chạy kịch bản Playwright qua harness dev.cjs (FE :4400 proxy /inventory -> BE local :8103). Không in mật khẩu.
$envf = Get-Content "$env:AAT_PHONG_DIR\phong\bi-mat.env"
$pre = if ($Who -like 'DEV_ACC_*') { $Who } else { "DTNN_$Who" }
$u = ($envf | ? { $_ -like "${pre}_USER=*" }) -replace '^[^=]*=', ''
$p = ($envf | ? { $_ -like "${pre}_PASSWORD=*" }) -replace '^[^=]*=', ''
$env:OUT = 'C:\Users\thuongtd6\Desktop\FPT\DTNN\plans\T-427-e2e\anh'
New-Item -ItemType Directory -Force $env:OUT | Out-Null
$env:BASE = 'http://localhost:4400'
if ($Write) { $env:ALLOW_WRITE = '1' } else { $env:ALLOW_WRITE = '0' }
node "$env:LOCALAPPDATA\Temp\dtnn-jira\dev.cjs" $u $p "$PSScriptRoot\$Scen"
