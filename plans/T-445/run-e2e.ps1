param([string]$Mode='dump',[string]$Only='')
# Chạy e2e-tran.cjs: FE :4400 (đăng nhập), BE config-engine local :8104, DB DEV. Không in mật khẩu.
$e=Get-Content "$env:APPDATA\aat-runner\rooms\sq_zp4d4gppz48\phong\bi-mat.env"
$u=($e|?{$_ -like 'DTNN_ADMIN_USER=*'}) -replace '^[^=]*=',''
$p=($e|?{$_ -like 'DTNN_ADMIN_PASSWORD=*'}) -replace '^[^=]*=',''
$env:BASE='http://localhost:4400'; $env:CE_LOCAL='http://localhost:8104'; $env:ALLOW_WRITE='1'; $env:T445_MODE=$Mode; $env:T445_ONLY=$Only
[Console]::OutputEncoding=[Text.Encoding]::UTF8
node "$env:LOCALAPPDATA\Temp\dtnn-jira\dev.cjs" $u $p "$PSScriptRoot\e2e-tran.cjs" | Where-Object { $_ -notmatch 'authorization:|cookie:|Bearer |_token' }
