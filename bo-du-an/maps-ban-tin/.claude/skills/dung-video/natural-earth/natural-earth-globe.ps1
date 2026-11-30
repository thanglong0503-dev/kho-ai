# Ve qua dia cau (phep chieu Orthographic) tu du lieu Natural Earth, xuat sprite PNG nhieu khung
# de xoay dia cau trong video/canvas: khung k nam o x = k * Size.
#
# Vi du: 24 khung xoay tu Dai Tay Duong (-60) ve Viet Nam (106), vi do tam 25 -> 14
#   .\natural-earth-globe.ps1 -Out globe.png -Frames 24 -Size 400 -LonFrom -60 -LonTo 106 -LatFrom 25 -LatTo 14 -Points 'VN:106:16;Seoul:126.98:37.57'
# -Points in toa do pixel trong KHUNG CUOI (bo qua neu diem o mat sau).
param(
  [string]$Out = "$PWD\globe.png",
  [ValidateSet('110m', '50m')][string]$Res = '110m',
  [int]$Frames = 24, [int]$Size = 400,
  [double]$LonFrom = -60, [double]$LonTo = 106, [double]$LatFrom = 25, [double]$LatTo = 14,
  [string]$Highlight = '704:#F58220',
  [string]$Land = '#2A5C8F', [string]$Edge = '#3B6C9C', [string]$Ocean = '#06325E',
  [string]$Points = ''
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$src = Join-Path $PSScriptRoot "countries-$Res.json"
$topo = Get-Content -Raw $src | ConvertFrom-Json
$sx = $topo.transform.scale[0]; $sy = $topo.transform.scale[1]; $tx = $topo.transform.translate[0]; $ty = $topo.transform.translate[1]
$arcs = foreach ($a in $topo.arcs) { $x = 0; $y = 0; , @(foreach ($p in $a) { $x += $p[0]; $y += $p[1]; , @(($x * $sx + $tx), ($y * $sy + $ty)) }) }
function Ring($idxs) {
  $pts = New-Object System.Collections.Generic.List[object]
  foreach ($i in $idxs) {
    $arc = if ($i -ge 0) { $arcs[$i] } else { $b = ([object[]]$arcs[-$i - 1]).Clone(); [array]::Reverse($b); $b }
    $start = if ($pts.Count -gt 0) { 1 } else { 0 }
    for ($k = $start; $k -lt $arc.Count; $k++) { $pts.Add($arc[$k]) }
  }
  return $pts
}
function Col([string]$h, [int]$al = 255) { $h = $h.TrimStart('#'); return [System.Drawing.Color]::FromArgb($al, [Convert]::ToInt32($h.Substring(0, 2), 16), [Convert]::ToInt32($h.Substring(2, 2), 16), [Convert]::ToInt32($h.Substring(4, 2), 16)) }
$hl = @{}; foreach ($pair in ($Highlight -split ',')) { if ($pair -match '^(\d+):(#[0-9A-Fa-f]{6})$') { $hl[$matches[1].PadLeft(3, '0')] = Col $matches[2] } }
# Doc truoc cac vong (ring) cua tung quoc gia
$countries = foreach ($geo in $topo.objects.countries.geometries) {
  if ($geo.type -eq 'Polygon') { $polys = @(, $geo.arcs) } elseif ($geo.type -eq 'MultiPolygon') { $polys = $geo.arcs } else { $polys = @() }
  $rings = @(foreach ($poly in $polys) { , @(foreach ($ri in $poly) { , (Ring $ri) }) })  # @() giu cap Polygon khi quoc gia chi co 1 da giac
  [pscustomobject]@{ id = ([string]$geo.id).PadLeft(3, '0'); polys = $rings }
}
$d2r = [Math]::PI / 180; $R = $Size / 2 - 6; $c0 = $Size / 2
$bmp = New-Object System.Drawing.Bitmap ($Size * $Frames), $Size
$g = [System.Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = 'AntiAlias'; $g.Clear([System.Drawing.Color]::Transparent)
$penEdge = New-Object System.Drawing.Pen (Col $Edge), 1.2
$penGrid = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(45, 255, 255, 255)), 1
$penRim = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(110, 236, 239, 244)), 2
for ($f = 0; $f -lt $Frames; $f++) {
  $u = if ($Frames -gt 1) { $f / ($Frames - 1) } else { 1 }
  $e = if ($u -lt 0.5) { 4 * $u * $u * $u } else { 1 - [Math]::Pow(-2 * $u + 2, 3) / 2 }
  $l0 = ($LonFrom + ($LonTo - $LonFrom) * $e) * $d2r; $p0 = ($LatFrom + ($LatTo - $LatFrom) * $e) * $d2r
  $sp0 = [Math]::Sin($p0); $cp0 = [Math]::Cos($p0); $ox = $f * $Size
  $proj = {
    param($lon, $lat)
    $gl = $lon * $d2r - $l0; $gp = $lat * $d2r
    $gx = [Math]::Cos($gp) * [Math]::Sin($gl); $gy = $cp0 * [Math]::Sin($gp) - $sp0 * [Math]::Cos($gp) * [Math]::Cos($gl)
    $vis = ($sp0 * [Math]::Sin($gp) + $cp0 * [Math]::Cos($gp) * [Math]::Cos($gl)) -ge 0
    if (-not $vis) { $gn = [Math]::Sqrt($gx * $gx + $gy * $gy); if ($gn -gt 0) { $gx /= $gn; $gy /= $gn } }
    $pf = [System.Drawing.PointF]::new([float]($ox + $c0 + $R * $gx), [float]($c0 - $R * $gy))
    , @($pf, $vis)
  }
  $g.FillEllipse((New-Object System.Drawing.SolidBrush (Col $Ocean)), [float]($ox + $c0 - $R), [float]($c0 - $R), [float](2 * $R), [float](2 * $R))
  foreach ($lat in -60, -30, 0, 30, 60) { $ps = @(); for ($lo = -180; $lo -le 180; $lo += 4) { $q = & $proj $lo $lat; if ($q[1]) { $ps += $q[0] } elseif ($ps.Count -gt 1) { $g.DrawLines($penGrid, [System.Drawing.PointF[]]$ps); $ps = @() } else { $ps = @() } }; if ($ps.Count -gt 1) { $g.DrawLines($penGrid, [System.Drawing.PointF[]]$ps) } }
  for ($lo = -180; $lo -lt 180; $lo += 30) { $ps = @(); for ($la = -84; $la -le 84; $la += 4) { $q = & $proj $lo $la; if ($q[1]) { $ps += $q[0] } elseif ($ps.Count -gt 1) { $g.DrawLines($penGrid, [System.Drawing.PointF[]]$ps); $ps = @() } else { $ps = @() } }; if ($ps.Count -gt 1) { $g.DrawLines($penGrid, [System.Drawing.PointF[]]$ps) } }
  foreach ($cty in $countries) {
    $brush = New-Object System.Drawing.SolidBrush ($(if ($hl.ContainsKey($cty.id)) { $hl[$cty.id] } else { Col $Land }))
    foreach ($poly in $cty.polys) {
      $path = New-Object System.Drawing.Drawing2D.GraphicsPath; $path.FillMode = 'Alternate'; $any = $false
      foreach ($rg in $poly) {
        # Luu y: khong dat ten $r vi PowerShell khong phan biet hoa thuong, se de len ban kinh $R
        $pts = New-Object System.Collections.Generic.List[System.Drawing.PointF]; $nv = 0
        foreach ($pt in $rg) { $q = & $proj $pt[0] $pt[1]; $pts.Add($q[0]); if ($q[1]) { $nv++ } }
        if ($nv -gt 0 -and $pts.Count -ge 3) { $path.AddPolygon($pts.ToArray()); $any = $true }
      }
      if ($any) { $g.FillPath($brush, $path); $g.DrawPath($penEdge, $path) }
      $path.Dispose()
    }
    $brush.Dispose()
  }
  # Hoang Sa, Truong Sa (Natural Earth khong gan cho Viet Nam) -> ve bo sung tu vn-islands.txt
  $isl = Join-Path $PSScriptRoot 'vn-islands.txt'
  if ($hl.ContainsKey('704') -and (Test-Path $isl)) {
    $bI = New-Object System.Drawing.SolidBrush $hl['704']; $rI = [Math]::Max(2.0, $Size / 450.0)
    foreach ($ln in (Get-Content $isl -Encoding UTF8)) {
      if ($ln -match '^\s*#' -or -not $ln.Trim()) { continue }
      $f3 = $ln -split ';'; $q = & $proj ([double]$f3[1]) ([double]$f3[2])
      if ($q[1]) { $g.FillEllipse($bI, [float]($q[0].X - $rI), [float]($q[0].Y - $rI), [float](2 * $rI), [float](2 * $rI)) }
    }
    $bI.Dispose()
  }
  $g.DrawEllipse($penRim, [float]($ox + $c0 - $R), [float]($c0 - $R), [float](2 * $R), [float](2 * $R))
}
$g.Dispose(); $bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
"PNG sprite $Frames x ${Size}px -> $Out"
if ($Points) {
  foreach ($p in ($Points -split ';')) { $f2 = $p -split ':'; if ($f2.Count -eq 3) { $q = & $proj ([double]$f2[1]) ([double]$f2[2]); "{0}`t{1:0}`t{2:0}`t{3}" -f $f2[0], ($q[0].X - $ox), $q[0].Y, $(if ($q[1]) { 'mat truoc' } else { 'mat sau' }) } }
}
