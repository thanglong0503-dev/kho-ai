# Soat tung doan (anh yeu cau 02.12.2026: cat chup tung doan, soat giong - phu de - hinh): moi canh mot to, chup moi -Buoc giay,
# nhan moi o = canh, giay, TU DANG DOC theo moc giong (pg.w) -> doi chieu chu cam tren hinh voi nhan, va hinh minh hoa voi loi.
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\soat-tung-doan.ps1 -Day 2026-12-02 [-Buoc 0.5]
# Ra: data/<ngay>/film-v3/soat/<canh>.jpg
param([Parameter(Mandatory)][string]$Day, [double]$Buoc = 0.5)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$f3 = Join-Path $root "data\$Day\film-v3"; $od = Join-Path $f3 'soat'; $sh = Join-Path $od 'khung'
New-Item -ItemType Directory -Force $sh | Out-Null; Get-ChildItem $sh -Filter *.png | Remove-Item -Force
$e = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$base = 'file:///' + ($f3 -replace '\\', '/' -replace ' ', '%20') + '/test.html'
Add-Type -AssemblyName System.Drawing
$font = New-Object Drawing.Font 'Arial', 13, ([Drawing.FontStyle]::Bold)
foreach ($sc in (Get-Content (Join-Path $f3 'scenes.json') -Raw -Encoding UTF8 | ConvertFrom-Json).scenes) {
  $pages = @()
  if ($sc.id -ne 'outro') {
    $js = [IO.File]::ReadAllText((Join-Path $f3 "scene-$($sc.id).js"), [Text.Encoding]::UTF8)
    $pj = [regex]::Match($js, '"pages":(\[.*?\]),"dur"').Groups[1].Value
    if ($pj) { ($pj | ConvertFrom-Json) | ForEach-Object { $pages += $_ } }   # PS 5.1: mang JSON ra mot doi tuong, phai trai ra
  }
  $shots = @(); for ($t = 0.1; $t -lt [double]$sc.dur; $t += $Buoc) { $shots += [math]::Round($t, 2) }
  $shots += [math]::Round([double]$sc.dur - 0.05, 2)
  $ErrorActionPreference = 'Continue'
  $cells = @()
  foreach ($t in $shots) {
    $h = '{0}-t{1}' -f $sc.id, [math]::Round($t * 10); $file = Join-Path $sh "$h.png"
    if (-not (Test-Path $file)) { & $e --headless --disable-gpu --allow-file-access-from-files --window-size=540,960 --screenshot="$file" "$base#$h" 2>$null | Out-Null }
    # tu dang doc
    $lab = ''
    foreach ($p in $pages) { if ($t -ge $p.t) { $ws = @(($p.l -join ' ') -split '\s+' | Where-Object { $_ }); $k = -1; for ($j = 0; $j -lt $p.w.Count; $j++) { if ($t -ge $p.w[$j]) { $k = $j } }; $lab = if ($t -ge $p.e) { '(nghi)' } elseif ($k -ge 0) { $ws[$k] } else { '' } } }
    $cells += [pscustomobject]@{ t = [math]::Round($t * 10) / 10; f = $file; lab = $lab }
  }
  $ErrorActionPreference = 'Stop'
  Start-Sleep 1
  $cw = 270; $ch = 480; $cols = 6; $rows = [math]::Ceiling($cells.Count / $cols)
  $bmp = New-Object Drawing.Bitmap ($cw * $cols), ($ch * $rows); $g = [Drawing.Graphics]::FromImage($bmp); $g.Clear([Drawing.Color]::Black); $i = 0
  foreach ($c in $cells) {
    $x = ($i % $cols) * $cw; $y = [math]::Floor($i / $cols) * $ch
    if (Test-Path $c.f) { $im = [Drawing.Image]::FromFile($c.f); $g.DrawImage($im, $x, $y, $cw, $ch); $im.Dispose() }
    $g.FillRectangle([Drawing.Brushes]::Black, $x, $y, $cw, 22); $g.DrawString(('{0} {1:N1}s | {2}' -f $sc.id, $c.t, $c.lab), $font, [Drawing.Brushes]::Yellow, $x + 2, $y + 2)
    $g.DrawRectangle([Drawing.Pens]::DimGray, $x, $y, $cw - 1, $ch - 1); $i++
  }
  $out = Join-Path $od "$($sc.id).jpg"; $bmp.Save($out, [Drawing.Imaging.ImageFormat]::Jpeg); $g.Dispose(); $bmp.Dispose()
  "$($sc.id): $($cells.Count) khung -> $out"
}
