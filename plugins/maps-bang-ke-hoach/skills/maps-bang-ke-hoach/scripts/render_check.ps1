# Mở file bằng Excel (chỉ đọc), đếm cảnh báo "số lưu dạng chữ" chưa tắt trên MỌI sheet, xuất PDF và PNG để xem bằng mắt.
# Dùng: powershell -File render_check.ps1 -Xlsx "<file.xlsx>" -OutDir "<thư mục nháp>"
param([Parameter(Mandatory)][string]$Xlsx, [Parameter(Mandatory)][string]$OutDir)
$pdf = Join-Path $OutDir "preview.pdf"
$x = New-Object -ComObject Excel.Application; $x.Visible = $false; $x.DisplayAlerts = $false
try {
  $wb = $x.Workbooks.Open($Xlsx, 0, $true)
  foreach ($ws in $wb.Worksheets) {
    $flag = 0; $open = 0
    foreach ($c in $ws.UsedRange.Cells) { $e = $c.Errors.Item(3); if ($e.Value) { $flag++; if (-not $e.Ignore) { $open++ } } }
    "[$($ws.Index)] So lieu dang chu: $flag o, con hien canh bao: $open"
  }
  $wb.ExportAsFixedFormat(0, $pdf); $wb.Close($false)
} finally { $x.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($x) }
python -I -W ignore -c "import fitz,sys;d=fitz.open(sys.argv[1]);print('so trang',len(d));[p.get_pixmap(dpi=130).save(sys.argv[2]+'/preview-%d.png'%i) for i,p in enumerate(d)]" $pdf $OutDir
