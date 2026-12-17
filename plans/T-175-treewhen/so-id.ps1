param([string]$Goc, [string]$Moi)
function Sha12($p) { (Get-FileHash $p -Algorithm SHA256).Hash.Substring(0,12).ToLower() }
function Load($p) { $x = New-Object System.Xml.XmlDocument; $x.PreserveWhitespace = $false; $x.Load($p); $x }
function Sig($n) {
  # chu ky phan tu: ten + thuoc tinh + tap property (name=value) truc tiep trong extensionElements + noi dung text truc tiep, KHONG tinh con co id
  $a = ($n.Attributes | Sort-Object Name | ForEach-Object { $_.Name + '=' + $_.Value }) -join '|'
  $p = @(); foreach ($e in $n.SelectNodes("*[local-name()='extensionElements']/*[local-name()='properties']/*[local-name()='property']")) { $p += ($e.GetAttribute('name') + '=' + $e.GetAttribute('value')) }
  $t = @(); foreach ($c in $n.ChildNodes) { if ($c.NodeType -eq 'Element' -and -not $c.HasAttribute('id') -and $c.LocalName -notin 'extensionElements') { $t += ($c.LocalName + ':' + $c.InnerText) } }
  [pscustomobject]@{ A = $a; P = ($p -join ';'); Props = $p; T = ($t -join '#') }
}
function Map($doc) { $m = @{}; $dup = @(); foreach ($n in $doc.SelectNodes('//*[@id]')) { $i = $n.GetAttribute('id'); if ($m.ContainsKey($i)) { $dup += $i } else { $m[$i] = $n } }; @{ M = $m; Dup = $dup } }
$g = Load $Goc; $m = Load $Moi
$G = Map $g; $M = Map $m
"SHA12 goc = $(Sha12 $Goc) | moi = $(Sha12 $Moi)"
"so id: goc=$($G.M.Count) moi=$($M.M.Count) | dupId goc=$($G.Dup.Count) moi=$($M.Dup.Count)"
$them = $M.M.Keys | Where-Object { -not $G.M.ContainsKey($_) }
$bo = $G.M.Keys | Where-Object { -not $M.M.ContainsKey($_) }
"id them: $(@($them).Count) $($them -join ',') | id bo: $(@($bo).Count) $($bo -join ',')"
$doi = @()
foreach ($i in ($G.M.Keys | Where-Object { $M.M.ContainsKey($_) } | Sort-Object)) {
  $s1 = Sig $G.M[$i]; $s2 = Sig $M.M[$i]
  if ($s1.A -ne $s2.A -or $s1.P -ne $s2.P -or $s1.T -ne $s2.T) {
    $them = @($s2.Props | Where-Object { $_ -notin $s1.Props }); $mat = @($s1.Props | Where-Object { $_ -notin $s2.Props })
    "DOI id=$i | attrDoi=$($s1.A -ne $s2.A) | textDoi=$($s1.T -ne $s2.T) | property them: $($them -join ' ;; ') | property mat: $($mat -join ' ;; ')"
    $doi += $i
  }
}
"so id doi: $($doi.Count) -> $($doi -join ',')"
# so thu tu va noi dung ngoai: so sanh text theo dong (ngoai 2 dong chen)
$a = [IO.File]::ReadAllText($Goc); $b = [IO.File]::ReadAllText($Moi)
"EOL goc CRLF=$($a.Contains("`r`n")) moi CRLF=$($b.Contains("`r`n")); NBSP/BOM goc=$($a.StartsWith([char]0xFEFF)) moi=$($b.StartsWith([char]0xFEFF))"
$la = $a -split "`n"; $lb = $b -split "`n"
$d = Compare-Object $la $lb
"dong khac (theo van ban): $(@($d).Count)"; $d | ForEach-Object { $_.SideIndicator + ' ' + $_.InputObject.Trim() }
