# Lớp 1 E2E: gọi thẳng BE local POST /business-minutes/grid-import, gridKey=SERIAL_PART.
# Tham số:  -BaseUrl  vd http://localhost:8095/config-engine/api
#           -Code     mã phiếu NHVK TỰ TẠO cho T-440 (ghi vào ket-qua.md)
#           -TokenUrl URL token Keycloak realm dtnn (client + user lấy từ bi-mat.env của phòng; script KHÔNG ghi token ra tệp)
#           -ClientId client public của FE
# Biến môi trường tài khoản: lấy từ bi-mat.env phòng (vd DTNN_TEST_USER_1 / DTNN_TEST_PASSWORD_1), nạp sẵn vào $env: trước khi chạy.
param(
  [Parameter(Mandatory)] [string]$BaseUrl,
  [Parameter(Mandatory)] [string]$Code,
  [Parameter(Mandatory)] [string]$TokenUrl,
  [Parameter(Mandatory)] [string]$ClientId,
  [string]$UserVar = 'DTNN_TEST_USER_1',
  [string]$PassVar = 'DTNN_TEST_PASSWORD_1'
)
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$u = [Environment]::GetEnvironmentVariable($UserVar); $p = [Environment]::GetEnvironmentVariable($PassVar)
$tok = (Invoke-RestMethod -Method Post -Uri $TokenUrl -Body @{grant_type='password';client_id=$ClientId;username=$u;password=$p}).access_token

Add-Type -AssemblyName System.Net.Http
function Invoke-Import($file) {
  $c = New-Object System.Net.Http.HttpClient
  $c.DefaultRequestHeaders.Authorization = New-Object System.Net.Http.Headers.AuthenticationHeaderValue('Bearer', $tok)
  $m = New-Object System.Net.Http.MultipartFormDataContent
  $m.Add((New-Object System.Net.Http.StringContent($Code)), 'code')
  $m.Add((New-Object System.Net.Http.StringContent('SERIAL_PART')), 'gridKey')
  $fc = New-Object System.Net.Http.ByteArrayContent(,[IO.File]::ReadAllBytes((Join-Path $here $file)))
  $m.Add($fc, 'file', $file)
  $r = $c.PostAsync("$BaseUrl/business-minutes/grid-import", $m).Result
  [pscustomobject]@{ file=$file; status=[int]$r.StatusCode; body=$r.Content.ReadAsStringAsync().Result }
}
foreach ($f in 'trung.xlsx','khong-trung.xlsx') {
  $res = Invoke-Import $f
  # Lưu phản hồi (không có token/cookie), UTF-8
  $res | ConvertTo-Json -Depth 5 | Set-Content (Join-Path $here ("api-" + $f.Replace('.xlsx','') + ".json")) -Encoding utf8
  "{0} => HTTP {1}" -f $f, $res.status
}
