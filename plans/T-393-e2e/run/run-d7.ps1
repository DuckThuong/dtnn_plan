param([string]$Scen, [string]$Who = 'ADMIN')
# Chạy kịch bản Playwright qua harness dev.cjs (FE :4400, BE config-engine local :8104, ghi bật). Không in mật khẩu.
$envf = Get-Content "$env:AAT_PHONG_DIR\phong\bi-mat.env"
$u = ($envf | ? { $_ -like "DTNN_${Who}_USER=*" }) -replace '^[^=]*=', ''
$p = ($envf | ? { $_ -like "DTNN_${Who}_PASSWORD=*" }) -replace '^[^=]*=', ''
$env:OUT = 'C:\Users\thuongtd6\Desktop\FPT\DTNN\plans\T-393-e2e\d7-anh'
$env:BASE = 'http://localhost:4400'; $env:CE_LOCAL = 'http://localhost:8104'; $env:ALLOW_WRITE = '1'
node "$env:LOCALAPPDATA\Temp\dtnn-jira\dev.cjs" $u $p "$PSScriptRoot\$Scen"
