param([Parameter(Mandatory=$true)][string]$Scen,[string]$Who='DTNN_ADMIN',[string]$Write='0',[int]$Port=8118)
# T-461: FE :4400, config-engine local :8118 (jar commit 84d455360, Ä‘Ã£ gá»“m D61 88ed47b54), DB DEV. KhÃ´ng in máº­t kháº©u/token.
$e=Get-Content "$env:APPDATA\aat-runner\rooms\sq_zp4d4gppz48\phong\bi-mat.env"
$u=($e|?{$_ -like "${Who}_USER=*"}) -replace '^[^=]*=',''
$p=($e|?{$_ -like "${Who}_PASSWORD=*"}) -replace '^[^=]*=',''
if(-not $p){ $p=($e|?{$_ -like "${Who}_PASS=*"}) -replace '^[^=]*=','' }
$env:BASE='http://localhost:4400'; $env:CE_LOCAL="http://localhost:$Port"; $env:ALLOW_WRITE=$Write; $env:E2E_PROXY=''
[Console]::OutputEncoding=[Text.Encoding]::UTF8
node "$env:LOCALAPPDATA\Temp\dtnn-jira\dev.cjs" $u $p (Resolve-Path $Scen).Path | Where-Object { $_ -notmatch 'authorization:|cookie:|Bearer |_token' }

