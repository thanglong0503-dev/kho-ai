# Soat phim TRUOC khi Export Motion (moi lan Export ~11 phut + anh bam "Luu tep": chi Export khi to nay dat).
# Chup khung tai MOI moc trang phu de (+0,4 s) cua cac canh noi dung va tai cac moc phu de/ten cua outro; ghep thanh mot to.
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\kiem-truoc-xuat.ps1 -Day 2026-11-30
# Ra: data/<ngay>/film-v3/kiem-truoc-xuat.jpg  (+ bang moc: canh, giay, trang dang hien) ; doi chieu chu tren hinh voi loi trang
param([Parameter(Mandatory)][string]$Day)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$f3 = Join-Path $root "data\$Day\film-v3"; $sh = Join-Path $f3 'shots\truoc-xuat'
New-Item -ItemType Directory -Force $sh | Out-Null; Get-ChildItem $sh -Filter *.png | Remove-Item -Force
$e = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$base = 'file:///' + ($f3 -replace '\\', '/' -replace ' ', '%20') + '/test.html'
$cfg = Get-Content (Join-Path $root "data\$Day\storyboard\phim.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$shots = @()
foreach ($sc in (Get-Content (Join-Path $f3 'scenes.json') -Raw -Encoding UTF8 | ConvertFrom-Json).scenes) {
  if ($sc.id -eq 'outro') {
    $oc = $cfg.canh | Where-Object { $_.id -eq 'outro' }
    $ts = @(); if ($oc.subs) { foreach ($p in $oc.subs) { $ts += [double]$p[0] + 0.4; $ts += [double]$p[1] - 0.2 } }; if ($oc.hien_ten) { $ts += [double]$oc.hien_ten + 0.6 }
    foreach ($t in $ts) { $shots += [pscustomobject]@{ id = 'outro'; t = $t; nhan = '' } }
    continue
  }
  $js = [IO.File]::ReadAllText((Join-Path $f3 "scene-$($sc.id).js"), [Text.Encoding]::UTF8)
  foreach ($m in [regex]::Matches($js, '"t":([0-9.]+),"l":\["([^"]*)"')) { $shots += [pscustomobject]@{ id = $sc.id; t = [double]$m.Groups[1].Value + 0.4; nhan = $m.Groups[2].Value } }
  $shots += [pscustomobject]@{ id = $sc.id; t = [double]$sc.dur - 0.15; nhan = '(cuoi canh)' }
}
$ErrorActionPreference = 'Continue'   # msedge ghi canh bao ra stderr: khong coi la loi
foreach ($s in $shots) {
  $h ='{0}-t{1}' -f $s.id, [math]::Round($s.t * 10); $s | Add-Member -NotePropertyName file -NotePropertyValue (Join-Path $sh "$h.png")
  & $e --headless --disable-gpu --allow-file-access-from-files --window-size=540,960 --screenshot="$($s.file)" "$base#$h" 2>$null | Out-Null
}
Start-Sleep 2
Add-Type -AssemblyName System.Drawing
$cw = 216; $ch = 384; $cols = 8; $rows = [math]::Ceiling($shots.Count / $cols)
$bmp = New-Object Drawing.Bitmap ($cw * $cols), ($ch * $rows); $g = [Drawing.Graphics]::FromImage($bmp); $g.Clear([Drawing.Color]::Black); $i = 0
$font = New-Object Drawing.Font 'Arial', 11
foreach ($s in $shots) {
  if (Test-Path $s.file) { $im = [Drawing.Image]::FromFile($s.file); $x = ($i % $cols) * $cw; $y = [math]::Floor($i / $cols) * $ch; $g.DrawImage($im, $x, $y, $cw, $ch); $im.Dispose()
    $g.FillRectangle([Drawing.Brushes]::Black, $x, $y, $cw, 18); $g.DrawString(('{0} {1:N1}s {2}' -f $s.id, $s.t, $s.nhan), $font, [Drawing.Brushes]::Yellow, $x + 2, $y + 2) }
  $i++
}
$out = Join-Path $f3 'kiem-truoc-xuat.jpg'; $bmp.Save($out, [Drawing.Imaging.ImageFormat]::Jpeg)
"OK: $($shots.Count) khung -> $out"
# --- An tuong giay 0 (audit 01.12): khung 0 khong duoc chi co nen; noi dung chinh phai ro truoc 0,3 s ---
$first = ($sc = (Get-Content (Join-Path $f3 'scenes.json') -Raw -Encoding UTF8 | ConvertFrom-Json).scenes)[0].id
$loi0 = 0
foreach ($t in 0, 3) {
  $h = '{0}-t{1}' -f $first, $t; $pf = Join-Path $sh "khung0-$h.png"
  & $e --headless --disable-gpu --allow-file-access-from-files --window-size=540,960 --screenshot="$pf" "$base#$h" 2>$null | Out-Null
  Start-Sleep 1; $im = New-Object Drawing.Bitmap $pf
  # do lech chuan do sang vung giua (y 230-560 cua anh 540x960 = vung thong tin chinh)
  $v = New-Object System.Collections.ArrayList; for ($y = 230; $y -lt 560; $y += 4) { for ($x = 20; $x -lt 480; $x += 4) { [void]$v.Add($im.GetPixel($x, $y).GetBrightness()) } }; $im.Dispose()
  $m = ($v | Measure-Object -Average).Average; $sd = [math]::Sqrt((($v | ForEach-Object { ($_ - $m) * ($_ - $m) }) | Measure-Object -Average).Average)
  $ok = $sd -gt 0.12
  "Khung {0:N1}s: do tuong phan vung giua {1:N3} -> {2}" -f ($t / 10), $sd, $(if ($ok) { 'CO noi dung' } else { 'LOI: gan nhu chi co nen' })
  if (-not $ok) { $loi0++ }
}
if ($loi0) { "LOI AN TUONG GIAY 0: khung dau phim chi co nen. Cho the + so chinh + chu hook hien san tu t=0 (bo data-a/data-t o phan tu chinh cua canh dau)." } else { 'An tuong giay 0: DAT' }
"Soat: (1) chu phu de dang hien dung trang ghi tren nhan; (2) so/thanh/logo da hien khi loi nhac toi; (3) khong chong chu (nhat la outro: phu de cuoi tat truoc khi ten cong ty hien); (4) khung cuoi canh khong cat do chuyen dong."
