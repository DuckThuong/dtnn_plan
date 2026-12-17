while ($true) {
  if (-not (Get-NetTCPConnection -LocalPort 4400 -State Listen -ErrorAction SilentlyContinue)) {
    Start-Process -FilePath cmd -ArgumentList '/c','cd /d C:\Users\thuongtd6\Desktop\FPT\DTNN\code\fe-angular && node node_modules\@angular\cli\bin\ng.js serve dtnn --port 4400 >> C:\Users\thuongtd6\Desktop\FPT\DTNN\plans\T-215\fe.log 2>&1' -WindowStyle Hidden
    Start-Sleep 120
  }
  Start-Sleep 10
}
