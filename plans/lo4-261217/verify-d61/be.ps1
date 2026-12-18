param([ValidateSet('up','stop')][string]$Act='up')
# T-461: bpm-service local :8086 (jar sáºµn, Flowable khÃ´ng cáº­p nháº­t schema) + config-engine :8118 (jar commit 84d455360 gá»“m D61) trá» BPM_SERVICE_URI. KhÃ´ng in giÃ¡ trá»‹ env.
$d="$env:TEMP\t461-be"; New-Item -ItemType Directory -Force $d | Out-Null
$ceJar="$env:TEMP\t461-be\ce-t461.jar"; $bpmJar='C:\Users\thuongtd6\Desktop\FPT\DTNN\code\backend\bpm-service\build\libs\bpm-service-1.0.0.jar'
function Owner($port){ Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty OwningProcess }
function IsMine($id,$pat){ ((Get-CimInstance Win32_Process -Filter "ProcessId=$id").CommandLine) -like $pat }
if($Act -eq 'stop'){
  foreach($x in @(@(8118,'*ce-t461.jar*'),@(8086,'*bpm-service-1.0.0.jar*'))){ $o=Owner $x[0]; if($o -and (IsMine $o $x[1])){ Stop-Process -Id $o -Force -Confirm:$false; "Táº®T $($x[0]) pid $o" } }
  exit 0
}
foreach($l in Get-Content 'C:\Users\thuongtd6\Desktop\FPT\DTNN\code\backend\.env'){
  if($l -match '^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$'){ Set-Item "env:$($matches[1])" $matches[2].Trim().Trim('"').Trim("'") }
}
$env:CONFIG_ENGINE_WARMUP='false'
# bpm-service
if(-not (Owner 8086)){
  $env:FLOWABLE_DATABASESCHEMAUPDATE='false'; $env:FLOWABLE_ASYNCEXECUTORACTIVATE='false'; $env:FLOWABLE_CHECKPROCESSDEFINITIONS='false'
  $p=Start-Process java -ArgumentList '-Xmx768m','-Dfile.encoding=UTF-8','-jar',$bpmJar,'--server.port=8086' -WorkingDirectory $d -WindowStyle Hidden -RedirectStandardOutput "$d\bpm.log" -RedirectStandardError "$d\bpm.err" -PassThru
  for($i=1;$i -le 40;$i++){ Start-Sleep 5; if($p.HasExited){ "BPM CHáº¾T $($p.ExitCode)"; exit 1 }; if(Owner 8086){ "BPM UP sau $($i*5)s"; break } }
  Remove-Item env:FLOWABLE_* -ErrorAction SilentlyContinue
} else { "BPM UP sáºµn" }
# config-engine: táº¯t báº£n cÅ© (náº¿u cá»§a tÃ´i) rá»“i báº­t láº¡i cÃ³ BPM_SERVICE_URI
$o=Owner 8118; if($o){ if(IsMine $o '*ce-t461.jar*'){ Stop-Process -Id $o -Force -Confirm:$false; Start-Sleep 3 } else { "8118 cá»§a tiáº¿n trÃ¬nh khÃ¡c"; exit 1 } }
$env:BPM_SERVICE_URI='http://localhost:8086/api'
$p=Start-Process java -ArgumentList '-Xmx1g','-Dfile.encoding=UTF-8','-jar',$ceJar,'--server.port=8118' -WorkingDirectory $d -WindowStyle Hidden -RedirectStandardOutput "$d\ce.log" -RedirectStandardError "$d\ce.err" -PassThru
for($i=1;$i -le 60;$i++){ Start-Sleep 5; if($p.HasExited){ "CE CHáº¾T $($p.ExitCode)"; exit 1 }; if(Owner 8118){ "CE UP sau $($i*5)s"; exit 0 } }
'CE quÃ¡ 300s'; exit 1

