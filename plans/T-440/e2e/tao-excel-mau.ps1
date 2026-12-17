# Sinh trung.xlsx / khong-trung.xlsx từ mẫu kiểu 3 (Mau_serial_tb_bp.xlsx).
# Chạy: powershell -File tao-excel-mau.ps1   (từ thư mục plans/T-440/e2e)
# Giữ nguyên sheet 2 + style của mẫu, chỉ thay dữ liệu sheet 1 (Serial) và thêm chuỗi vào sharedStrings.
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$tpl = Join-Path $here '..\..\verify-261214\PM-2059\jira-attachment\Mau_serial_tb_bp.xlsx' | Resolve-Path
$utf8 = New-Object System.Text.UTF8Encoding($false)

function New-Xlsx($outPath, $rows) {
  # $rows: mảng @(serialTB, maBP, serialBP)
  Copy-Item $tpl $outPath -Force
  $zip = [System.IO.Compression.ZipFile]::Open($outPath, 'Update')
  try {
    function Read-Entry($n) {
      $e = $zip.GetEntry($n); $sr = New-Object System.IO.StreamReader($e.Open(), $utf8); $t = $sr.ReadToEnd(); $sr.Close(); $t
    }
    function Write-Entry($n, $txt) {
      $zip.GetEntry($n).Delete(); $e = $zip.CreateEntry($n)
      $sw = New-Object System.IO.StreamWriter($e.Open(), $utf8); $sw.Write($txt); $sw.Close()
    }
    $sst = Read-Entry 'xl/sharedStrings.xml'
    $sheet = Read-Entry 'xl/worksheets/sheet1.xml'
    $idx = 26; $map = @{}; $add = ''
    foreach ($r in $rows) { foreach ($v in $r) { if (-not $map.ContainsKey($v)) { $map[$v] = $idx++; $add += "<si><t>$v</t></si>" } } }
    $sst = $sst -replace 'count="26" uniqueCount="26"', ("count=`"{0}`" uniqueCount=`"{0}`"" -f ($idx + 20))
    $sst = $sst -replace '</sst>', ($add + '</sst>')
    # giữ dòng tiêu đề, thay dòng dữ liệu
    $head = [regex]::Match($sheet, '<row r="1">.*?</row>').Value
    $body = ''
    $n = 2
    foreach ($r in $rows) {
      $body += "<row r=`"$n`" ht=`"14.25`"><c r=`"A$n`" s=`"2`" t=`"s`"><v>$($map[$r[0]])</v></c><c r=`"B$n`" s=`"3`"><v>46338</v></c><c r=`"C$n`" s=`"3`" t=`"s`"><v>6</v></c><c r=`"D$n`" s=`"2`" t=`"s`"><v>$($map[$r[1]])</v></c><c r=`"E$n`" t=`"s`"><v>$($map[$r[2]])</v></c></row>"
      $n++
    }
    $sheet = [regex]::Replace($sheet, '<sheetData>.*</sheetData>', { param($m) "<sheetData>$head$body</sheetData>" })
    Write-Entry 'xl/sharedStrings.xml' $sst
    Write-Entry 'xl/worksheets/sheet1.xml' $sheet
  } finally { $zip.Dispose() }
}

# Mã bộ phận BP-MF-01..04, PK-MF-01 có trong danh mục mặt hàng "Máy phát điện 30kVA" của mẫu kiểu 3.
# trung: dòng 5 và 6 (Excel) cùng Serial thiết bị T440-TB-001 + Mã bộ phận PK-MF-01 (khác Serial bộ phận)
New-Xlsx (Join-Path $here 'trung.xlsx') @(
  @('T440-TB-001','BP-MF-01','T440-BP-001'),
  @('T440-TB-001','BP-MF-02','T440-BP-002'),
  @('T440-TB-001','BP-MF-03','T440-BP-003'),
  @('T440-TB-001','PK-MF-01','T440-BP-004'),
  @('T440-TB-001','PK-MF-01','T440-BP-005')
)
# khong-trung: BP-MF-01 và PK-MF-01 xuất hiện ở 2 Serial thiết bị khác nhau; không cặp (Serial TB, Mã BP) nào lặp
New-Xlsx (Join-Path $here 'khong-trung.xlsx') @(
  @('T440-TB-001','BP-MF-01','T440-BP-011'),
  @('T440-TB-001','PK-MF-01','T440-BP-012'),
  @('T440-TB-002','BP-MF-01','T440-BP-013'),
  @('T440-TB-002','PK-MF-01','T440-BP-014')
)
Write-Host 'Đã tạo trung.xlsx, khong-trung.xlsx'
