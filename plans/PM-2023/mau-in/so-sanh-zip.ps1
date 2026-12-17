param($Old, $New)
# So hai gói .docx: số mục, thứ tự mục, độ dài + CRC-32 (tính lại từ nội dung giải nén) từng mục, SHA-256.
Add-Type -AssemblyName System.IO.Compression.FileSystem
$a = [IO.Compression.ZipFile]::OpenRead($Old)
$b = [IO.Compression.ZipFile]::OpenRead($New)
$table = New-Object 'uint32[]' 256
for ($i = 0; $i -lt 256; $i++) {
    [uint32]$c = $i
    for ($k = 0; $k -lt 8; $k++) { if ($c -band 1) { $c = [uint32](3988292384 -bxor ($c -shr 1)) } else { $c = $c -shr 1 } }
    $table[$i] = $c
}
function Get-EntryCrc($e) {
    $s = $e.Open(); $ms = New-Object IO.MemoryStream; $s.CopyTo($ms); $s.Close()
    [uint32]$crc = [uint32]::MaxValue
    foreach ($x in $ms.ToArray()) { $crc = $table[($crc -bxor $x) -band 255] -bxor ($crc -shr 8) }
    [uint32]($crc -bxor [uint32]::MaxValue)
}
"So muc: cu=$($a.Entries.Count) moi=$($b.Entries.Count)"
$ordA = ($a.Entries | ForEach-Object { $_.FullName }) -join '|'
$ordB = ($b.Entries | ForEach-Object { $_.FullName }) -join '|'
"Thu tu muc giong nhau: " + ($ordA -ceq $ordB)
'{0,-36} {1,9} {2,9} {3,9}  {4}' -f 'Muc', 'Dai cu', 'Dai moi', 'CRC cu', 'Ket qua'
for ($i = 0; $i -lt $a.Entries.Count; $i++) {
    $x = $a.Entries[$i]; $y = $b.Entries[$i]
    $cx = Get-EntryCrc $x; $cy = Get-EntryCrc $y
    $same = ($x.FullName -ceq $y.FullName) -and ($cx -eq $cy) -and ($x.Length -eq $y.Length)
    $res = if ($same) { 'GIONG (ten, dai, CRC)' } else { 'KHAC - CRC moi {0:X8}' -f $cy }
    '{0,-36} {1,9} {2,9} {3,9:X8}  {4}' -f $x.FullName, $x.Length, $y.Length, $cx, $res
}
$a.Dispose(); $b.Dispose()
'SHA-256 day du / 12 ky tu dau:'
foreach ($f in $Old, $New) {
    $h = (Get-FileHash $f -Algorithm SHA256).Hash
    '{0}  {1}  {2}' -f $h, $h.Substring(0, 12), (Split-Path $f -Leaf)
}
'Kich thuoc: ' + (Get-Item $Old).Length + ' -> ' + (Get-Item $New).Length
