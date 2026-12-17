param([switch]$Stop)
# T-442: config-engine riêng ở :8117, jar dựng từ commit 84d455360. Không in giá trị biến môi trường.
$d="$env:TEMP\t442-be"; $jar="$d\ce-t442.jar"; $port=8117
$owner=Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty OwningProcess
if($owner){
  $c=(Get-CimInstance Win32_Process -Filter "ProcessId=$owner").CommandLine
  if($c -notlike '*ce-t442.jar*'){ "Cổng $port của tiến trình khác, không đụng"; exit 1 }
  if($Stop){ Stop-Process -Id $owner -Force -Confirm:$false; "ĐÃ TẮT $owner" } else { "UP sẵn $owner" }
  exit 0
}
if($Stop){ 'không chạy'; exit 0 }
foreach($l in Get-Content 'C:\Users\thuongtd6\Desktop\FPT\DTNN\code\backend\.env'){
  if($l -match '^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$'){ Set-Item "env:$($matches[1])" $matches[2].Trim().Trim('"').Trim("'") }
}
$env:CONFIG_ENGINE_WARMUP='false'
$p=Start-Process java -ArgumentList '-Xmx1g','-Dfile.encoding=UTF-8','-jar',$jar,"--server.port=$port" -WorkingDirectory $d -WindowStyle Hidden -RedirectStandardOutput "$d\ce.log" -RedirectStandardError "$d\ce.err" -PassThru
for($i=1;$i -le 60;$i++){
  Start-Sleep 5
  if($p.HasExited){ "CHẾT mã $($p.ExitCode)"; Get-Content "$d\ce.log" -Tail 5; exit 1 }
  if(Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue){ "UP sau $($i*5)s"; exit 0 }
}
'QUÁ 300s'; exit 1
