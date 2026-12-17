# T-407 / D11: ghep document.xml moi vao goi PNK-261211.docx -> PNK-261216.docx
# Giu NGUYEN thu tu va noi dung moi muc khac (chi word/document.xml bi thay).
# Dung: powershell -File build-docx.ps1 -Src <PNK-261211.docx> -Xml <document.xml> -Out <PNK-261216.docx>
param([string]$Src, [string]$Xml, [string]$Out)
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$newXml = [IO.File]::ReadAllBytes($Xml)
if (Test-Path $Out) { Remove-Item $Out -Force }
$in = [IO.Compression.ZipFile]::OpenRead($Src)
$outZip = [IO.Compression.ZipFile]::Open($Out, [IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($e in $in.Entries) {
    $ne = $outZip.CreateEntry($e.FullName, [IO.Compression.CompressionLevel]::Optimal)
    $ne.LastWriteTime = $e.LastWriteTime
    $os = $ne.Open()
    if ($e.FullName -eq 'word/document.xml') {
      $os.Write($newXml, 0, $newXml.Length)
    } else {
      $is = $e.Open(); $is.CopyTo($os); $is.Dispose()
    }
    $os.Dispose()
  }
} finally { $outZip.Dispose(); $in.Dispose() }
$h = (Get-FileHash $Out -Algorithm SHA256).Hash
Write-Output ("{0} bytes, SHA-256 {1}, sha12 {2}" -f (Get-Item $Out).Length, $h, $h.Substring(0,12))
