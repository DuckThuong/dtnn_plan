param($Plans,[string[]]$Keys,[string[]]$DevNames)
$nsB='http://www.omg.org/spec/BPMN/20100524/MODEL'; $nsDI='http://www.omg.org/spec/BPMN/20100524/DI'
function Load-Xml($p){ $x=New-Object Xml.XmlDocument; $x.PreserveWhitespace=$false; $x.Load($p); $x }
function Mk-Ns($x){ $m=New-Object Xml.XmlNamespaceManager $x.NameTable; $m.AddNamespace('b',$nsB); $m.AddNamespace('d',$nsDI); ,$m }
function Norm($n){ ($n.OuterXml -replace '\s+',' ') -replace '> <','><' }
function Shallow($n){ $c=$n.CloneNode($true); foreach($k in @($c.SelectNodes('.//*[@id]'))){ [void]$k.ParentNode.RemoveChild($k) }; ((($c.OuterXml -replace '\s+',' ') -replace '> <','><') -replace '(\d)\.0"','$1"') }
function Id-Map($x,$m){ $h=@{}; foreach($e in $x.SelectNodes('//b:process//*[@id]',$m)){$h[$e.id]=$e}; $h }
function Di-Map($x,$m){ $h=@{}; foreach($e in $x.SelectNodes('//d:BPMNShape|//d:BPMNEdge',$m)){$h[$e.GetAttribute('bpmnElement')]=$e}; $h }
function Ser($node){ $sb=New-Object Text.StringBuilder; $st=New-Object Xml.XmlWriterSettings; $st.Indent=$true; $st.IndentChars='  '; $st.NewLineChars="`n"; $st.OmitXmlDeclaration=$true; $st.ConformanceLevel='Fragment'
  $w=[Xml.XmlWriter]::Create($sb,$st); $node.WriteTo($w); $w.Close(); (($sb.ToString() -replace '\s+xmlns(:\w+)?="[^"]*"','') -split "`n") }
function Indent-Of($l){ ($l -replace '^(\s*).*$','$1') }
# tìm khối [start,end] trong danh sách dòng; $attr = 'id' hoặc 'bpmnElement'
function Find-Block($L,$attr,$id,$tagPrefix){
  $rx="^\s*<($tagPrefix[\w:]*)\s[^>]*\b$attr=`"$([regex]::Escape($id))`""
  for($i=0;$i -lt $L.Count;$i++){ if($L[$i] -match $rx){ $tag=$Matches[1]; $ind=Indent-Of $L[$i]
      if($L[$i].TrimEnd().EndsWith('/>')){ return @($i,$i) }
      for($j=$i+1;$j -lt $L.Count;$j++){ if($L[$j] -eq "$ind</$tag>"){ return @($i,$j) } }
      throw "không thấy đóng $tag $id" } }
  return $null }
function Remove-Block($L,$b){ $n=New-Object Collections.Generic.List[string]; for($i=0;$i -lt $L.Count;$i++){ if($i -lt $b[0] -or $i -gt $b[1]){$n.Add($L[$i])} }; ,$n }
$report=@()
for($q=0;$q -lt $Keys.Count;$q++){
  $k=$Keys[$q]; $devPath="$Plans\dev-goc\$($DevNames[$q]).bpmn"
  $xD=Load-Xml $devPath; $mD=Mk-Ns $xD; $xN=Load-Xml "$Plans\repo-t128\$k.bpmn"; $mN=Mk-Ns $xN; $xB=Load-Xml "$Plans\repo-head\$k.bpmn"; $mB=Mk-Ns $xB
  $iB=Id-Map $xB $mB; $iN=Id-Map $xN $mN; $iD=Id-Map $xD $mD; $dB=Di-Map $xB $mB; $dN=Di-Map $xN $mN; $dD=Di-Map $xD $mD
  $L=New-Object Collections.Generic.List[string]; [IO.File]::ReadAllText($devPath,[Text.Encoding]::UTF8) -split "`r?`n" | % { $L.Add($_) }
  $trail=($L[$L.Count-1] -eq ''); if($trail){ $L.RemoveAt($L.Count-1) }
  $log=@()
  # lấy khối sp_BBKTDK của DEV ra trước
  $bk=Find-Block $L 'id' 'sp_BBKTDK' 'subProcess'; $bkLines=@($L[$bk[0]..$bk[1]]); $bkInd=(Indent-Of $L[$bk[0]]).Length
  $L=Remove-Block $L $bk; $log+="rút sp_BBKTDK khỏi grp_KTCL_SAU (dòng $($bk[0]+1)-$($bk[1]+1))"
  # 1) bỏ luồng cũ + DI edge của chúng
  foreach($r in @($iB.Keys|?{-not $iN.ContainsKey($_)})){
    $b=Find-Block $L 'id' $r 'sequenceFlow'; if($b){ $L=Remove-Block $L $b; $log+="bỏ sequenceFlow $r" } else { $log+="WARN không thấy $r" } }
  foreach($r in @($dB.Keys|?{-not $dN.ContainsKey($_)})){ $b=Find-Block $L 'bpmnElement' $r 'bpmndi:'; if($b){ $L=Remove-Block $L $b; $log+="bỏ DI $r" } }
  # 2) thay điều kiện KHU_VUC_to_KTCL_SAU
  $flowId='KHU_VUC_to_KTCL_SAU'; $b=Find-Block $L 'id' $flowId 'sequenceFlow'; $ind=Indent-Of $L[$b[0]]
  if((Shallow $iD[$flowId]) -ne (Shallow $iB[$flowId])){ $log+="WARN $flowId DEV != head (giữ bản repo-t128 vẫn thay)" }
  $new=@(Ser $iN[$flowId] | % { "$ind$_" }); $L=Remove-Block $L $b; $L.InsertRange($b[0],[string[]]$new); $log+="thay điều kiện $flowId"
  # 3) chèn phần tử mới của grp_KHU_VUC theo anh em đứng trước
  $gN=$iN['grp_KHU_VUC']
  foreach($c in @($gN.ChildNodes|?{$_.NodeType -eq 'Element' -and $_.id})){
    if($iD.ContainsKey($c.id)){ continue }
    $prev=$c.PreviousSibling; while($prev -and ($prev.NodeType -ne 'Element' -or -not $prev.id)){$prev=$prev.PreviousSibling}
    $pb=Find-Block $L 'id' $prev.id '(subProcess|sequenceFlow|userTask|startEvent|endEvent|exclusiveGateway|serviceTask)'
    $pInd=Indent-Of $L[$pb[0]]
    $sn=@(Ser $c)
    if($c.id -eq 'grp_KTCL_SAU2'){
      $sb=Find-Block $sn 'id' 'sp_BBKTDK' 'subProcess'; $sInd=(Indent-Of $sn[$sb[0]]).Length
      $delta=($pInd.Length+$sInd)-$bkInd; $re=@($bkLines | % { if($delta -ge 0){ (' ' * $delta)+$_ } else { $_.Substring(-$delta) } })
      $head=@(); if($sb[0] -gt 0){ $head=$sn[0..($sb[0]-1)] }; $tail=@(); if($sb[1]+1 -lt $sn.Count){ $tail=$sn[($sb[1]+1)..($sn.Count-1)] }
      $sn=@($head)+@($re)+@($tail) | ? { $_ -ne $null }
      # phần head/tail chưa có indent nền: thêm sau
      $sn=@($sn[0..($head.Count-1)] | % { "$pInd$_" }) + @($sn[$head.Count..($head.Count+$re.Count-1)]) + @($sn[($head.Count+$re.Count)..($sn.Count-1)] | % { "$pInd$_" })
    } else { $sn=@($sn | % { "$pInd$_" }) }
    $L.InsertRange($pb[1]+1,[string[]]$sn); $iD[$c.id]=$c; $log+="chèn $($c.LocalName) $($c.id) sau $($prev.id)"
  }
  # 4) DI: thay khối đổi, thêm khối mới
  $nc=0;$na=0; $planeEnd=-1; for($i=$L.Count-1;$i -ge 0;$i--){ if($L[$i] -match '^\s*</bpmndi:BPMNPlane>'){$planeEnd=$i;break} }
  $addI=Indent-Of $L[$planeEnd]; $addI="$addI  "
  foreach($i2 in @($dN.Keys)){
    if(-not $dB.ContainsKey($i2)){ $sn=@(Ser $dN[$i2] | % { "$addI$_" }); $planeEnd=0; for($z=$L.Count-1;$z -ge 0;$z--){ if($L[$z] -match '^\s*</bpmndi:BPMNPlane>'){$planeEnd=$z;break} }; $L.InsertRange($planeEnd,[string[]]$sn); $na++; continue }
    if((Shallow $dB[$i2]) -ne (Shallow $dN[$i2])){
      $b=Find-Block $L 'bpmnElement' $i2 'bpmndi:'; if(-not $b){ $log+="WARN DI $i2 không có ở DEV"; continue }
      $ind=Indent-Of $L[$b[0]]; $sn=@(Ser $dN[$i2] | % { "$ind$_" }); $L=Remove-Block $L $b; $L.InsertRange($b[0],[string[]]$sn); $nc++ } }
  $log+="DI: thêm $na, thay $nc"
  $res=($L -join "`n"); if($trail){ $res+="`n" }
  [IO.File]::WriteAllText("$Plans\$k.bpmn",$res,(New-Object Text.UTF8Encoding $false))
  "== $k -> $Plans\$k.bpmn"; $log
}

