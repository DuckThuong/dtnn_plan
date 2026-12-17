param([Parameter(Mandatory=$true)][string]$Scen,[string]$Who='DTNN_ADMIN',[string]$Write='0',[ValidateSet(8115,8116)][int]$Port=8115)
# T-447: FE :4400, config-engine riêng của T-447 ở :8115 (T-448) hoặc :8116 (T-449) (jar commit 7078369fd, đã có D9 2241af082), DB DEV.
# -Scen: đường dẫn tệp kịch bản .cjs. -Write 1: cho phép Lưu / Xoá bản tự tạo. Không in mật khẩu, token.
$e=Get-Content "$env:APPDATA\aat-runner\rooms\sq_zp4d4gppz48\phong\bi-mat.env"
$u=($e|?{$_ -like "${Who}_USER=*"}) -replace '^[^=]*=',''
$p=($e|?{$_ -like "${Who}_PASSWORD=*"}) -replace '^[^=]*=',''
if(-not $p){ $p=($e|?{$_ -like "${Who}_PASS=*"}) -replace '^[^=]*=','' }
$env:BASE='http://localhost:4400'; $env:CE_LOCAL="http://localhost:$Port"; $env:ALLOW_WRITE=$Write; $env:E2E_PROXY=''
[Console]::OutputEncoding=[Text.Encoding]::UTF8
node "$env:LOCALAPPDATA\Temp\dtnn-jira\dev.cjs" $u $p (Resolve-Path $Scen).Path | Where-Object { $_ -notmatch 'authorization:|cookie:|Bearer |_token' }
