param([string]$uk,[string]$actf)
$env:UK=$uk; $env:ACTF=$actf
if(-not (Get-NetTCPConnection -LocalPort 4400 -State Listen -ErrorAction SilentlyContinue)){
  Start-Process -FilePath cmd.exe -ArgumentList '/c','cd /d C:\Users\thuongtd6\Desktop\FPT\DTNN\code\fe-angular && npm run start:dtnn > C:\Users\thuongtd6\Desktop\FPT\DTNN\plans\T-216\fe.log 2>&1' -WindowStyle Hidden
  for($i=0;$i -lt 40;$i++){ Start-Sleep 6; if(Get-NetTCPConnection -LocalPort 4400 -State Listen -ErrorAction SilentlyContinue){ Start-Sleep 5; break } }
}
node C:\Users\thuongtd6\Desktop\FPT\DTNN\plans\T-216\run.cjs *> C:\Users\thuongtd6\Desktop\FPT\DTNN\plans\T-216\out.txt
Get-Content C:\Users\thuongtd6\Desktop\FPT\DTNN\plans\T-216\out.txt | ForEach-Object { "$_".Substring(0,[Math]::Min(600,"$_".Length)) } | Select -First 30
