param([string]$Who='DTNN_ADMIN',[string]$Script='cay.cjs',[switch]$Write)
# FE :4400 + config-engine :8117, DB DEV, chặn mọi request ghi. CASES / API lấy từ biến môi trường của người gọi.
$e=Get-Content "$env:APPDATA\aat-runner\rooms\sq_zp4d4gppz48\phong\bi-mat.env"
$u=($e|?{$_ -like "${Who}_USER=*"}) -replace '^[^=]*=',''
$p=($e|?{$_ -like "${Who}_PASSWORD=*"}) -replace '^[^=]*=',''
$env:BASE='http://localhost:4400'; $env:CE_LOCAL='http://localhost:8117'; $env:ALLOW_WRITE=$(if($Write){'1'}else{'0'}); $env:E2E_PROXY=''
[Console]::OutputEncoding=[Text.Encoding]::UTF8
node "$env:LOCALAPPDATA\Temp\dtnn-jira\dev.cjs" $u $p "$PSScriptRoot\$Script" | Where-Object { $_ -notmatch 'authorization:|cookie:|Bearer |_token' }
