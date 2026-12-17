param([Parameter(Mandatory=$true)][ValidateSet(8115,8116)][int]$Port,[switch]$Stop)
# T-447: bật / tắt config-engine riêng từ jar đã dựng sẵn (không chạy gradle). T-448 dùng 8115, T-449 dùng 8116.
# Tiến trình mất khi lượt của người bật kết thúc: đầu mỗi lượt gọi lại, đang sống thì script chỉ báo lại.
# Không in giá trị biến môi trường.
$jar="$env:TEMP\t447-be\ce-t447.jar"
$d="$env:TEMP\t447-be\p$Port"
$envFile='C:\Users\thuongtd6\Desktop\FPT\DTNN\code\backend\.env'
New-Item -ItemType Directory -Force $d | Out-Null

function Get-PortOwner { Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty OwningProcess }
function Test-OwnBackend([int]$Id) {
  $c=(Get-CimInstance Win32_Process -Filter "ProcessId=$Id" -ErrorAction SilentlyContinue).CommandLine
  return ($c -like '*ce-t447.jar*' -and $c -like "*--server.port=$Port*")
}

$owner=Get-PortOwner
if($owner -and -not (Test-OwnBackend $owner)){ "CỔNG $Port đang do tiến trình khác giữ (pid $owner), không đụng vào"; exit 1 }
if($Stop){
  if($owner){ Stop-Process -Id $owner -Force -Confirm:$false; "ĐÃ TẮT $Port pid $owner" } else { "$Port không chạy" }
  exit 0
}
if($owner){ "UP sẵn $Port pid $owner"; exit 0 }

# Máy ít RAM: mỗi lúc chỉ một config-engine của T-447 và phải còn >= 1500 MB. Chờ tối đa 5 phút.
$other=@(8115,8116) | Where-Object { $_ -ne $Port }
$ok=$false
for($w=0;$w -le 20;$w++){
  $busy=[bool](Get-NetTCPConnection -State Listen -LocalPort $other -ErrorAction SilentlyContinue)
  $free=[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)
  if(-not $busy -and $free -ge 1500){ $ok=$true; break }
  if($w -lt 20){ Start-Sleep 15 }
}
if(-not $ok){ "CHƯA BẬT: cổng $other đang chạy=$busy, RAM trống $free MB (cần 1500). Gọi lại sau"; exit 2 }

foreach($l in Get-Content $envFile){
  if($l -match '^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$'){ Set-Item "env:$($matches[1])" $matches[2].Trim().Trim('"').Trim("'") }
}
$env:CONFIG_ENGINE_WARMUP='false'
$p=Start-Process java -ArgumentList '-Xmx1g','-Dfile.encoding=UTF-8','-jar',$jar,"--server.port=$Port" -WorkingDirectory $d -WindowStyle Hidden -RedirectStandardOutput "$d\ce.log" -RedirectStandardError "$d\ce.err" -PassThru
for($i=1;$i -le 50;$i++){
  Start-Sleep 5
  if($p.HasExited){ "CHẾT khi khởi động, mã $($p.ExitCode), xem $d\ce.log"; exit 1 }
  if(Get-PortOwner){ "UP $Port sau $($i*5)s pid $($p.Id), log $d\ce.log"; exit 0 }
}
"QUÁ 250s chưa mở cổng $Port, xem $d\ce.log"; exit 1
