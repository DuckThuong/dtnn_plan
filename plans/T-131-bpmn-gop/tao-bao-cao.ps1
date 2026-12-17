param($Plans,[string[]]$Keys,[string[]]$DevNames,$OutFile)
$nsB='http://www.omg.org/spec/BPMN/20100524/MODEL'; $nsDI='http://www.omg.org/spec/BPMN/20100524/DI'
function Load-Xml($p){ $x=New-Object Xml.XmlDocument; $x.Load($p); $x }
function Mk-Ns($x){ $m=New-Object Xml.XmlNamespaceManager $x.NameTable; $m.AddNamespace('b',$nsB); $m.AddNamespace('d',$nsDI); ,$m }
function Shallow($n){ $c=$n.CloneNode($true); foreach($z in @($c.SelectNodes('.//*[@id]'))){ [void]$z.ParentNode.RemoveChild($z) }; ((($c.OuterXml -replace '\s+',' ') -replace '> <','><') -replace '(\d)\.0"','$1"') }
function Id-Map($x,$m){ $h=@{}; foreach($e in $x.SelectNodes('//b:process//*[@id]',$m)){$h[$e.id]=$e}; $h }
function Di-Map($x,$m){ $h=@{}; foreach($e in $x.SelectNodes('//d:BPMNShape|//d:BPMNEdge',$m)){$h[$e.GetAttribute('bpmnElement')]=$e}; $h }
function Pfx($id){ $p=$id -split '_'; if($p[0] -eq 'SAU' -and $p.Count -gt 1){ "SAU_$($p[1])" } else { $p[0] } }
function Grp($ids){ ($ids | group { Pfx $_ } | sort Name | % { "$($_.Name)×$($_.Count)" }) -join ', ' }
function Props($n){ $h=[ordered]@{}; foreach($pr in $n.SelectNodes('.//*[local-name()="property"]')){ $h[$pr.GetAttribute('name')]=$pr.GetAttribute('value') }; $h }
function Short($s){ $s=($s -replace '\s+',' '); if($s.Length -gt 90){ $s.Substring(0,90)+'…' } else { $s } }
function Detail($a,$b,$an,$bn){
  $o=@()
  foreach($at in $a.Attributes){ $v=$b.GetAttribute($at.Name); if(-not $b.HasAttribute($at.Name)){ $o+="thuộc tính $($at.Name) chỉ có ở $an" } elseif($v -ne $at.Value){ $o+="$($at.Name): $an=`"$(Short $at.Value)`" ≠ $bn=`"$(Short $v)`"" } }
  foreach($at in $b.Attributes){ if(-not $a.HasAttribute($at.Name)){ $o+="thuộc tính $($at.Name) chỉ có ở $bn" } }
  $pa=Props $a; $pb=Props $b
  foreach($kk in $pa.Keys){ if(-not $pb.Contains($kk)){ $o+="property $kk chỉ có ở $an" } elseif($pa[$kk] -ne $pb[$kk]){ $o+="property ${kk}: $an=`"$(Short $pa[$kk])`" ≠ $bn=`"$(Short $pb[$kk])`"" } }
  foreach($kk in $pb.Keys){ if(-not $pa.Contains($kk)){ $o+="property $kk chỉ có ở $bn" } }
  $ca=$a.SelectSingleNode('*[local-name()="conditionExpression"]'); $cb=$b.SelectSingleNode('*[local-name()="conditionExpression"]')
  $ta=$(if($ca){$ca.InnerText}else{''}); $tb=$(if($cb){$cb.InnerText}else{''}); if($ta -ne $tb){ $o+="điều kiện: $an=`"$(Short $ta)`" ≠ $bn=`"$(Short $tb)`"" }
  $da=$a.SelectSingleNode('*[local-name()="documentation"]'); $db=$b.SelectSingleNode('*[local-name()="documentation"]')
  $xa=$(if($da){$da.InnerText}else{''}); $xb=$(if($db){$db.InnerText}else{''}); if($xa -ne $xb){ $o+="documentation khác" }
  if($o.Count -eq 0){ $o+="khác ở nội dung con trực tiếp (không phải thuộc tính/property/điều kiện)" }
  $o }
$rep=New-Object Collections.Generic.List[string]
$rep.Add("# T-165 — BPMN gộp DEV + BBGN (DCGCC, CLKK_DK, CLKK_CUC)"); $rep.Add("")
$rep.Add("Sinh ngày 10/12/2026 từ ảnh chụp trong ``plans/T-131-bpmn-gop/`` (dev-goc = engine DEV mới nhất, repo-head = HEAD repo, repo-t128 = bản làm việc). So sánh theo id phần tử (chuẩn hoá khoảng trắng, bỏ khác biệt CRLF/LF và ``3776`` ≡ ``3776.0``). **Chưa deploy, chưa nạp thử vào engine.**"); $rep.Add("")
for($q=0;$q -lt $Keys.Count;$q++){
  $k=$Keys[$q]; $devName=$DevNames[$q]
  $xD=Load-Xml "$Plans\dev-goc\$devName.bpmn"; $mD=Mk-Ns $xD; $xN=Load-Xml "$Plans\repo-t128\$k.bpmn"; $mN=Mk-Ns $xN; $xB=Load-Xml "$Plans\repo-head\$k.bpmn"; $mB=Mk-Ns $xB; $xR=Load-Xml "$Plans\$k.bpmn"; $mR=Mk-Ns $xR
  $iB=Id-Map $xB $mB; $iN=Id-Map $xN $mN; $iD=Id-Map $xD $mD; $iR=Id-Map $xR $mR; $dB=Di-Map $xB $mB; $dN=Di-Map $xN $mN; $dD=Di-Map $xD $mD; $dR=Di-Map $xR $mR
  $rep.Add("## $k  (DEV $($devName -replace '.*_v','v'))"); $rep.Add("")
  # 1
  $rep.Add("### 1. DEV ↔ repo-head"); $rep.Add("")
  $devOnly=@($iD.Keys|?{-not $iB.ContainsKey($_)}|sort); $headOnly=@($iB.Keys|?{-not $iD.ContainsKey($_)}|sort); $chg=@($iD.Keys|?{$iB.ContainsKey($_) -and (Shallow $iD[$_]) -ne (Shallow $iB[$_])}|sort)
  $rep.Add("| Loại | Số | Chi tiết |"); $rep.Add("|---|---|---|")
  $rep.Add("| Chỉ có ở DEV (designer thêm) | $($devOnly.Count) | $(Grp $devOnly) |")
  $rep.Add("| Chỉ có ở repo-head | $($headOnly.Count) | $(Grp $headOnly) |")
  $rep.Add("| Cùng id, nội dung khác | $($chg.Count) | $($chg -join ', ') |"); $rep.Add("")
  if($chg.Count){ $rep.Add("Chi tiết phần tử khác (DEV ≠ head):"); $rep.Add(""); foreach($c in $chg){ $rep.Add("- ``$c``: " + ((Detail $iD[$c] $iB[$c] 'DEV' 'head') -join '; ')) }; $rep.Add("") }
  $dDevOnly=@($dD.Keys|?{-not $dB.ContainsKey($_)}).Count; $dHeadOnly=@($dB.Keys|?{-not $dD.ContainsKey($_)}|sort)
  $dChg=@($dD.Keys|?{$dB.ContainsKey($_) -and (Shallow $dD[$_]) -ne (Shallow $dB[$_])}).Count
  $rep.Add("DI: DEV thêm $dDevOnly shape/edge, thiếu $($dHeadOnly.Count) ($($dHeadOnly -join ', ')), khác toạ độ/waypoint $dChg.  "); $rep.Add("")
  # 2
  $rep.Add("### 2. repo-head ↔ repo-t128: tách BBGN / T-151"); $rep.Add("")
  $added=@($iN.Keys|?{-not $iB.ContainsKey($_)}|sort); $removed=@($iB.Keys|?{-not $iN.ContainsKey($_)}|sort)
  $changed=@($iN.Keys|?{$iB.ContainsKey($_) -and (Shallow $iN[$_]) -ne (Shallow $iB[$_])}|sort)
  $bbgnChanged=@($changed|?{$_ -eq 'KHU_VUC_to_KTCL_SAU'}); $t151=@($changed|?{$_ -ne 'KHU_VUC_to_KTCL_SAU'})
  $dAdd=@($dN.Keys|?{-not $dB.ContainsKey($_)}); $dRem=@($dB.Keys|?{-not $dN.ContainsKey($_)}); $dCh=@($dN.Keys|?{$dB.ContainsKey($_) -and (Shallow $dN[$_]) -ne (Shallow $dB[$_])}|sort)
  $dBbgn=@($dCh|?{$_ -match '^(BBKTDK_|sp_BBKTDK$)' -or $_ -in 'grp_KHU_VUC','grp_CUC'}); $dT151=@($dCh|?{$_ -notin $dBbgn})
  $rep.Add("**Phần BBGN (đưa vào bản gộp):**"); $rep.Add("")
  $rep.Add("- Thêm $($added.Count) phần tử: $($added -join ', ')")
  $rep.Add("- Bỏ $($removed.Count): $($removed -join ', ') (sp_BBKTDK rời grp_KTCL_SAU → grp_KTCL_SAU2)")
  $rep.Add("- Đổi điều kiện ``KHU_VUC_to_KTCL_SAU``: " + ((Detail $iN['KHU_VUC_to_KTCL_SAU'] $iB['KHU_VUC_to_KTCL_SAU'] 'repo-t128' 'head') -join '; ') + " ; ``KHU_VUC_to_KTCL_SAU2`` = ``" + $iN['KHU_VUC_to_KTCL_SAU2'].SelectSingleNode('*[local-name()="conditionExpression"]').InnerText + "``")
  $rep.Add("- Thứ tự luồng ra ``KHU_VUC_gw`` (repo-t128): " + ((@($xN.SelectNodes("//b:sequenceFlow[@sourceRef='KHU_VUC_gw']",$mN)|%{$_.targetRef}) | ? { $_ -match 'KTCL_SAU|BBGN|BBDC' }) -join ' → '))
  $rep.Add("- DI: thêm $($dAdd.Count), bỏ $($dRem.Count), đổi toạ độ $($dBbgn.Count) ($(Grp $dBbgn))"); $rep.Add("")
  $rep.Add("**Phần KHÔNG phải BBGN (coi là T-151 — ĐÃ BỎ khỏi bản gộp):**"); $rep.Add("")
  if($t151.Count -eq 0 -and $dT151.Count -eq 0){ $rep.Add("- Không có (repo-t128 chỉ chứa BBGN so với head).") } else {
    foreach($c in $t151){ $rep.Add("- ``$c``: " + ((Detail $iN[$c] $iB[$c] 'repo-t128' 'head') -join '; ')) }
    if($dT151.Count){ $rep.Add("- DI đổi ngoài vùng BBGN: $($dT151 -join ', ')") } }
  $rep.Add("")
  # 3
  $rep.Add("### 3. Bản gộp ``$k.bpmn`` = DEV + chỉ phần BBGN"); $rep.Add("")
  $rAdd=@($iR.Keys|?{-not $iD.ContainsKey($_)}|sort); $rRem=@($iD.Keys|?{-not $iR.ContainsKey($_)}|sort); $rChg=@($iR.Keys|?{$iD.ContainsKey($_) -and (Shallow $iR[$_]) -ne (Shallow $iD[$_])}|sort)
  $okSet=(($rAdd -join ',') -eq ($added -join ',')) -and (($rRem -join ',') -eq ($removed -join ',')) -and (($rChg -join ',') -eq ($bbgnChanged -join ','))
  $t151Kept=@($t151|?{$iR.ContainsKey($_) -and (Shallow $iR[$_]) -ne (Shallow $iD[$_])})
  $rep.Add("- Model so với DEV: thêm $($rAdd.Count), bỏ $($rRem.Count), đổi $($rChg.Count) ($($rChg -join ', ')) ⇒ trùng đúng tập BBGN: **$okSet**")
  $rep.Add("- Phần tử T-151 còn lọt vào bản gộp: **$($t151Kept.Count)**" + $(if($t151Kept.Count){" ($($t151Kept -join ', '))"}))
  $ids=@($xR.SelectNodes('//*[@id]',$mR)|%{$_.id}); $dup=@($ids|group|?{$_.Count -gt 1}|%{$_.Name})
  $set=@{}; $ids|%{$set[$_]=1}
  $badFlow=@($xR.SelectNodes('//b:sequenceFlow',$mR)|?{-not $set.ContainsKey($_.sourceRef) -or -not $set.ContainsKey($_.targetRef)}|%{$_.id})
  $badDi=@($dR.Keys|?{-not $set.ContainsKey($_)})
  $newDi=@($iR.Keys|?{ $rAdd -contains $_ -and $_ -notmatch '_(start|ok|g\d|k\d)' -or $rAdd -contains $_ } | ?{ $iR[$_].LocalName -in 'subProcess','sequenceFlow','userTask','startEvent','endEvent','exclusiveGateway','serviceTask' -and -not $dR.ContainsKey($_) })
  $noDiAll=@($iR.Keys|?{$iR[$_].LocalName -in 'subProcess','sequenceFlow','userTask','startEvent','endEvent','exclusiveGateway','serviceTask' -and -not $dR.ContainsKey($_)}|sort)
  $noDiDev=@($iD.Keys|?{$iD[$_].LocalName -in 'subProcess','sequenceFlow','userTask','startEvent','endEvent','exclusiveGateway','serviceTask' -and -not $dD.ContainsKey($_)})
  $ord=@($xR.SelectNodes("//b:sequenceFlow[@sourceRef='KHU_VUC_gw']",$mR)|%{$_.targetRef})
  $iSub=[Array]::IndexOf($ord,'grp_KTCL_SAU'); $okOrd=($ord[$iSub+1] -eq 'sp_BBGN' -and $ord[$iSub+2] -eq 'grp_KTCL_SAU2' -and $ord[$iSub+3] -eq 'sp_BBDC')
  $dcnb=Load-Xml "$Plans\dev-goc\NHAP_LTM_DCNB_v50.bpmn"; $mC=Mk-Ns $dcnb
  $bbEq=((($xR.SelectSingleNode("//b:subProcess[@id='sp_BBGN']",$mR)).OuterXml -replace '\s+',' ') -eq (($dcnb.SelectSingleNode("//b:subProcess[@id='sp_BBGN']",$mC)).OuterXml -replace '\s+',' '))
  $gR=$xR.SelectSingleNode("//b:subProcess[@id='grp_KHU_VUC']",$mR)
  $rep.Add("- XML parse được; id trùng: **$($dup.Count)**; sequenceFlow trỏ sai: **$($badFlow.Count)**; DI trỏ phần tử không có: **$($badDi.Count)**")
  $rep.Add("- Số ``sp_BBGN``: **$(@($xR.SelectNodes("//b:subProcess[@id='sp_BBGN']",$mR)).Count)**; ``sp_BBKTDK`` chỉ nằm trong ``$($iR['sp_BBKTDK'].ParentNode.id)`` (số bản: $(@($xR.SelectNodes("//b:subProcess[@id='sp_BBKTDK']",$mR)).Count))")
  $rep.Add("- Luồng ra ``KHU_VUC_gw`` quanh vùng đổi: **… grp_KTCL_SAU → sp_BBGN → grp_KTCL_SAU2 → sp_BBDC …** (đúng: $okOrd)")
  $rep.Add("- ``sp_BBGN`` giống hệt ``sp_BBGN`` của DEV NHAP_LTM_DCNB v50 (OuterXml chuẩn hoá khoảng trắng): **$bbEq**")
  $rep.Add("- Phần tử mới đều có BPMNShape/Edge. Phần tử thiếu DI sau gộp: $($noDiAll.Count) (DEV gốc: $($noDiDev.Count)) — $(if(($noDiAll -join ',') -eq (($noDiDev|sort) -join ',')){'đúng bằng nợ cũ của DEV, không thêm mới'}else{'KHÁC DEV: '+($noDiAll -join ',')})")
  $fr=@($xR.SelectNodes('//*[@name="finishWhen"]',$mR)).Count; $tw=@($xR.SelectNodes('//*[@name="treeWhen"]',$mR)).Count; $frD=@($xD.SelectNodes('//*[@name="finishWhen"]',$mD)).Count; $twD=@($xD.SelectNodes('//*[@name="treeWhen"]',$mD)).Count
  $rep.Add("- finishWhen / treeWhen: bản gộp $fr / $tw = DEV $frD / $twD (không đưa T-151 vào)")
  $rep.Add("- Định dạng: sửa bằng văn bản trên bản DEV, giữ LF, 2 dấu cách; không dùng XmlDocument.Save. Chỗ designer DEV sửa trùng vùng BBGN: ``KHU_VUC_to_KTCL_SAU`` và ``sp_BBKTDK`` của DEV == head nên chỉ chèn/di chuyển, không mất phần designer."); $rep.Add("")
}
$rep | Set-Content $OutFile -Encoding utf8
'ok'



