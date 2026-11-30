# Ve ban do tu du lieu Natural Earth (world-atlas TopoJSON, ban quyen: phạm vi cong cong / public domain)
# bang phep chieu Natural Earth I, xuat PNG nen trong suot dung cho video va canvas.
#
# Vi du:
#   .\natural-earth-map.ps1 -Out world.png                                   # the gioi, tam 150E, VN cam
#   .\natural-earth-map.ps1 -Res 50m -LonMin -48 -LonMax -40 ... (tuong doi tam)
#   .\natural-earth-map.ps1 -Res 50m -Center 106 -LonMin -6 -LonMax 6 -LatMin 7.5 -LatMax 24 -W 1000 -Grid:$false -Points 'Ha Noi:105.85:21.03;TP.HCM:106.7:10.78'
#
# Tham so:
#   -Res 110m|50m       do chi tiet (110m cho the gioi, 50m khi phong to quoc gia)
#   -Center <do>        kinh tuyen trung tam (150 = chau A ben trai, chau My ben phai)
#   -LonMin/-LonMax     khung cat theo kinh do TUONG DOI so voi Center (mac dinh -180..180)
#   -LatMin/-LatMax     khung cat vi do
#   -Highlight          'idISO:#mau,...' (840 = My, 704 = Viet Nam, 410 = Han Quoc)
#   -Points             'Ten:lon:lat;...' -> in toa do pixel de dat nhan/mui ten
param(
  [string]$Out = "$PWD\map.png",
  [ValidateSet('110m', '50m')][string]$Res = '110m',
  [double]$Center = 150, [double]$LonMin = -180, [double]$LonMax = 180, [double]$LatMin = -56, [double]$LatMax = 76,
  [int]$W = 1800,
  [string]$Highlight = '704:#F58220',
  [string]$Land = '#1E4D7E', [string]$Edge = '#2C5A88', [double]$EdgeWidth = 1.6,
  [switch]$Grid = $true,
  [string]$Points = ''
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$src = Join-Path $PSScriptRoot "countries-$Res.json"
if (-not (Test-Path $src)) {
  [Net.ServicePointManager]::SecurityProtocol = 'Tls12'
  (New-Object Net.WebClient).DownloadFile("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-$Res.json", $src)
}
$topo = Get-Content -Raw $src | ConvertFrom-Json
$sx = $topo.transform.scale[0]; $sy = $topo.transform.scale[1]; $tx = $topo.transform.translate[0]; $ty = $topo.transform.translate[1]
$arcs = foreach ($a in $topo.arcs) { $x = 0; $y = 0; , @(foreach ($p in $a) { $x += $p[0]; $y += $p[1]; , @(($x * $sx + $tx), ($y * $sy + $ty)) }) }
$d2r = [Math]::PI / 180
function Proj([double]$lon, [double]$lat) {
  $l = $lon * $d2r; $p = $lat * $d2r; $l2 = $p * $p; $l4 = $l2 * $l2
  $x = $l * (0.8707 - 0.131979 * $l2 + $l4 * (-0.013791 + $l4 * (0.003971 * $l2 - 0.001529 * $l4)))
  $y = $p * (1.007226 + $l2 * (0.015085 + $l4 * (-0.044475 + 0.028874 * $l2 - 0.005916 * $l4)))
  return @($x, $y)
}
function Ring($idxs) {
  $pts = New-Object System.Collections.Generic.List[object]
  foreach ($i in $idxs) {
    $arc = if ($i -ge 0) { $arcs[$i] } else { $b = ([object[]]$arcs[-$i - 1]).Clone(); [array]::Reverse($b); $b }
    $start = if ($pts.Count -gt 0) { 1 } else { 0 }
    for ($k = $start; $k -lt $arc.Count; $k++) { $pts.Add($arc[$k]) }
  }
  return $pts
}
# Khung chieu: lay bien cua khung cat (dung vi do giua de tinh bien ngang)
$latMid = ($LatMin + $LatMax) / 2
$x0 = [Math]::Min((Proj $LonMin $latMid)[0], (Proj $LonMin $LatMin)[0]); $x1 = [Math]::Max((Proj $LonMax $latMid)[0], (Proj $LonMax $LatMin)[0])
if ($LonMin -le -179 -and $LonMax -ge 179) { $x0 = (Proj -180 0)[0]; $x1 = (Proj 180 0)[0] }
$ytop = (Proj 0 $LatMax)[1]; $ybot = (Proj 0 $LatMin)[1]
$scale = $W / ($x1 - $x0); $H = [int][Math]::Ceiling(($ytop - $ybot) * $scale)
function Rel([double]$lon) { $l = $lon - $Center; while ($l -gt 180) { $l -= 360 }; while ($l -lt -180) { $l += 360 }; return $l }
function ToPx([double]$lonRel, [double]$lat) { $q = Proj $lonRel $lat; return New-Object System.Drawing.PointF ([float](($q[0] - $x0) * $scale)), ([float](($ytop - $q[1]) * $scale)) }
function Col([string]$h) { $h = $h.TrimStart('#'); return [System.Drawing.Color]::FromArgb(255, [Convert]::ToInt32($h.Substring(0, 2), 16), [Convert]::ToInt32($h.Substring(2, 2), 16), [Convert]::ToInt32($h.Substring(4, 2), 16)) }
$hl = @{}; foreach ($pair in ($Highlight -split ',')) { if ($pair -match '^(\d+):(#[0-9A-Fa-f]{6})$') { $hl[$matches[1].PadLeft(3, '0')] = Col $matches[2] } }
$bmp = New-Object System.Drawing.Bitmap $W, $H
$g = [System.Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = 'AntiAlias'; $g.Clear([System.Drawing.Color]::Transparent)
if ($Grid) {
  $penGrid = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(40, 255, 255, 255)), 1.5
  $step = if (($LonMax - $LonMin) -gt 60) { 30 } else { 5 }
  for ($lat = [Math]::Ceiling($LatMin / $step) * $step; $lat -le $LatMax; $lat += $step) { $ps = @(for ($lo = $LonMin; $lo -le $LonMax; $lo += ($LonMax - $LonMin) / 72) { ToPx $lo $lat }); $g.DrawLines($penGrid, $ps) }
  for ($lo = [Math]::Ceiling(($LonMin + $Center) / $step) * $step - $Center; $lo -le $LonMax; $lo += $step) { $ps = @(for ($la = $LatMin; $la -le $LatMax; $la += ($LatMax - $LatMin) / 40) { ToPx $lo $la }); $g.DrawLines($penGrid, $ps) }
}
$penEdge = New-Object System.Drawing.Pen (Col $Edge), $EdgeWidth
$landCol = Col $Land
foreach ($geo in $topo.objects.countries.geometries) {
  # Gan truc tiep: 'if' tra ve mang se bi PowerShell trai phang mot cap, lam vo Polygon thanh tung cung.
  if ($geo.type -eq 'Polygon') { $polys = @(, $geo.arcs) } elseif ($geo.type -eq 'MultiPolygon') { $polys = $geo.arcs } else { $polys = @() }
  $id = ([string]$geo.id).PadLeft(3, '0')
  $brush = New-Object System.Drawing.SolidBrush ($(if ($hl.ContainsKey($id)) { $hl[$id] } else { $landCol }))
  foreach ($poly in $polys) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath; $path.FillMode = 'Alternate'
    foreach ($ringIdx in $poly) {
      $r = Ring $ringIdx
      $prev = $null
      $lonsRel = foreach ($pt in $r) { $l = Rel $pt[0]; if ($prev -ne $null) { while ($l - $prev -gt 180) { $l -= 360 }; while ($l - $prev -lt -180) { $l += 360 } }; $prev = $l; $l }
      foreach ($shift in @(0, 360, -360)) {
        $pts = for ($k = 0; $k -lt $r.Count; $k++) { ToPx ($lonsRel[$k] + $shift) $r[$k][1] }
        if ($pts.Count -ge 3) { $path.AddPolygon([System.Drawing.PointF[]]$pts) }
      }
    }
    $g.FillPath($brush, $path); $g.DrawPath($penEdge, $path); $path.Dispose()
  }
  $brush.Dispose()
}
# Hoang Sa, Truong Sa: Natural Earth khong gan cho Viet Nam -> ve bo sung tu vn-islands.txt, cung mau voi Viet Nam (704).
$isl = Join-Path $PSScriptRoot 'vn-islands.txt'
if ($hl.ContainsKey('704') -and (Test-Path $isl)) {
  $bI = New-Object System.Drawing.SolidBrush $hl['704']
  $pxPerKm = $scale * ([Math]::PI / 180) * 0.87 / 111.0
  $rMin = [Math]::Max(2.5, $W / 220.0)
  foreach ($ln in (Get-Content $isl -Encoding UTF8)) {
    if ($ln -match '^\s*#' -or -not $ln.Trim()) { continue }
    $f = $ln -split ';'; $q = ToPx (Rel ([double]$f[1])) ([double]$f[2]); $r = [Math]::Max($rMin, [double]$f[3] * $pxPerKm)
    $g.FillEllipse($bI, [float]($q.X - $r), [float]($q.Y - $r), [float](2 * $r), [float](2 * $r))
  }
  $bI.Dispose()
}
$g.Dispose(); $bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
"PNG $W x $H -> $Out"
if ($Points) {
  foreach ($p in ($Points -split ';')) { $f = $p -split ':'; if ($f.Count -eq 3) { $q = ToPx (Rel ([double]$f[1])) ([double]$f[2]); "{0}`t{1:0}`t{2:0}" -f $f[0], $q.X, $q.Y } }
}
