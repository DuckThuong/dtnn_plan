param([string]$Scen,[string]$Who='DTNN_ADMIN',[string]$Write='0',[switch]$Proxy)
$e=Get-Content "$env:APPDATA\aat-runner\rooms\sq_zp4d4gppz48\phong\bi-mat.env"
$u=($e|?{$_ -like "${Who}_USER=*"}) -replace '^[^=]*=',''
$p=($e|?{$_ -like "${Who}_PASSWORD=*"}) -replace '^[^=]*=',''
$env:BASE='http://localhost:4400'; $env:CE_LOCAL='http://localhost:8114'; $env:ALLOW_WRITE=$Write
if($Proxy){ $env:E2E_PROXY='http://localhost:4401'; $env:CE_LOCAL='' }
[Console]::OutputEncoding=[Text.Encoding]::UTF8
node "$env:LOCALAPPDATA\Temp\dtnn-jira\dev.cjs" $u $p "$PSScriptRoot\$Scen"

