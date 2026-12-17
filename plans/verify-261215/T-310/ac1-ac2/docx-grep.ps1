param([string]$Docx, [string]$Out)
Add-Type -AssemblyName System.IO.Compression.FileSystem
$z = [System.IO.Compression.ZipFile]::OpenRead($Docx)
try {
  $e = $z.GetEntry('word/document.xml')
  $sr = New-Object System.IO.StreamReader($e.Open(), [Text.Encoding]::UTF8)
  $xml = $sr.ReadToEnd(); $sr.Close()
} finally { $z.Dispose() }
# text per paragraph
$paras = [regex]::Matches($xml, '<w:p[ >].*?</w:p>') | ForEach-Object {
  (([regex]::Matches($_.Value, '<w:t[^>]*>([^<]*)</w:t>') | ForEach-Object { $_.Groups[1].Value }) -join '')
}
$lines = @("Tep: $Docx", "So doan: $($paras.Count)", "--- 40 doan dau ---")
$i = 0; foreach ($p in $paras) { $i++; if ($i -le 40 -and $p.Trim()) { $lines += "[$i] $p" } }
$lines += "--- Doan chua QHNS / BUDGET_REL_CODE / Don vi ---"
$i = 0; foreach ($p in $paras) { $i++; if ($p -match 'QHNS|BUDGET_REL|ĐƠN VỊ|Đơn vị') { $lines += "[$i] $p" } }
$lines += "Raw count 'QHNS' in xml: $(([regex]::Matches($xml,'QHNS')).Count); 'BUDGET_REL_CODE': $(([regex]::Matches($xml,'BUDGET_REL_CODE')).Count)"
$lines | Out-File -Encoding utf8 $Out
