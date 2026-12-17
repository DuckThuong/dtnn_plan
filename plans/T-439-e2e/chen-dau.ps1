param([string]$Src,[string]$Dst,[string]$Mark)
# Chép .docx và chèn một đoạn chữ $Mark vào đầu thân văn bản. Đóng gói MỚI từng mục (chế độ Update của .NET Framework để lại
# cờ data-descriptor sai, ZipInputStream của Java đọc không được ⇒ BE trả 400 "file Word không hợp lệ").
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression,System.IO.Compression.FileSystem
if(Test-Path $Dst){ Remove-Item $Dst -Force }
$in=[IO.Compression.ZipFile]::OpenRead($Src); $out=[IO.Compression.ZipFile]::Open($Dst,'Create')
try {
  foreach($e in $in.Entries){
    $o=$out.CreateEntry($e.FullName).Open(); $i=$e.Open()
    if($e.FullName -eq 'word/document.xml'){
      $x=(New-Object IO.StreamReader($i,[Text.Encoding]::UTF8)).ReadToEnd()
      if(-not $x.Contains('<w:body>')){ throw 'khong thay w:body' }
      $b=(New-Object Text.UTF8Encoding($false)).GetBytes($x.Replace('<w:body>',"<w:body><w:p><w:r><w:t>$Mark</w:t></w:r></w:p>")); $o.Write($b,0,$b.Length)
    } else { $i.CopyTo($o) }
    $i.Close(); $o.Close()
  }
} finally { $in.Dispose(); $out.Dispose() }