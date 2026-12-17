param([string]$Goc, [string]$Dich)
# Chen treeWhen vao sp_BBGN va grp_KTCL_SAU2 bang van ban (giu nguyen dinh dang / EOL / BOM cua ban goc)
$enc = New-Object System.Text.UTF8Encoding($false)
$bytes = [IO.File]::ReadAllBytes($Goc)
$bom = ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF)
$text = [IO.File]::ReadAllText($Goc, $enc)
if ($bom) { $text = $text.TrimStart([char]0xFEFF) }
$eol = if ($text.Contains("`r`n")) { "`r`n" } else { "`n" }
$lines = [System.Collections.Generic.List[string]]::new()
foreach ($x in ($text -split "`r?`n", -1)) { $lines.Add($x) }
$val = "STOCKTAKE_HAS_DIFFERENCE='true' AND STOCKTAKE_RESOLUTION_APPROVED='true'"
foreach ($sid in @('sp_BBGN', 'grp_KTCL_SAU2')) {
  $idx = -1
  for ($i = 0; $i -lt $lines.Count; $i++) { if ($lines[$i] -match ('<subProcess id="' + $sid + '"')) { if ($idx -ge 0) { throw "trung $sid" }; $idx = $i } }
  if ($idx -lt 0) { throw "khong thay $sid" }
  $end = -1
  for ($j = $idx + 1; $j -lt $idx + 12; $j++) { if ($lines[$j] -match '</flowable:properties>') { $end = $j; break } }
  if ($end -lt 0) { throw "khong thay </flowable:properties> cua $sid" }
  $prev = $lines[$end - 1]
  if ($prev -notmatch '^(\s*)<flowable:property name="[^"]+" value="[^"]*"( ?)/>\s*$') { throw "dong truoc khong phai property: $prev" }
  if ($lines[($idx + 1)..$end] -join '' -match 'treeWhen') { throw "$sid da co treeWhen" }
  $ind = $Matches[1]; $sp = $Matches[2]
  $lines.Insert($end, ($ind + '<flowable:property name="treeWhen" value="' + $val + '"' + $sp + '/>'))
}
$out = $lines -join $eol
$ob = $enc.GetBytes($out)
if ($bom) { $ob = [byte[]](0xEF, 0xBB, 0xBF) + $ob }
[IO.File]::WriteAllBytes($Dich, $ob)
"ghi $Dich (bom=$bom, eol=" + ($eol.Length) + ")"
