param([Parameter(Mandatory=$true)][string]$Scen,[string]$Who='DTNN_ADMIN',[string]$Write='0',[int]$Port=8117)
# T-440/T-453: chạy kịch bản Playwright với FE :4400, config-engine riêng ở :$Port (jar commit 885412591). Không in mật khẩu, token.
$e=Get-Content "$env:APPDATA\aat-runner\rooms\sq_zp4d4gppz48\phong\bi-mat.env"
$u=($e|?{$_ -like "${Who}_USER=*"}) -replace '^[^=]*=',''
$p=($e|?{$_ -like "${Who}_PASSWORD=*"}) -replace '^[^=]*=',''
$env:BASE='http://localhost:4400'; $env:CE_LOCAL="http://localhost:$Port"; $env:ALLOW_WRITE=$Write; $env:E2E_PROXY=''
[Console]::OutputEncoding=[Text.Encoding]::UTF8
node "$env:LOCALAPPDATA\Temp\dtnn-jira\dev.cjs" $u $p (Resolve-Path $Scen).Path | Where-Object { $_ -notmatch 'authorization:|cookie:|Bearer |_token' }
