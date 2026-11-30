# Ban do "ma tran diem" tu du lieu Natural Earth: ve mat na dat lien bang natural-earth-map.ps1 roi lay mau theo luoi.
# Vi du:
#   .\natural-earth-dots.ps1 -Out world-dots.png -W 2400 -Step 16 -Dot 9
#   .\natural-earth-dots.ps1 -Out vn-dots.png -Res 50m -Center 108.5 -LonMin -8 -LonMax 9 -LatMin 7 -LatMax 23.8 -W 1000 -Step 14 -Dot 9
param(
  [string]$Out = "$PWD\dots.png",
  [ValidateSet('110m', '50m')][string]$Res = '110m',
  [double]$Center = 150, [double]$LonMin = -180, [double]$LonMax = 180, [double]$LatMin = -56, [double]$LatMax = 76,
  [int]$W = 2400, [int]$Step = 16, [double]$Dot = 9,
  [string]$LandDot = '#3B6C9C', [string]$HiDot = '#F58220', [string]$HiId = '704'
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$mask = Join-Path $env:TEMP "ne-mask-$PID.png"
& (Join-Path $PSScriptRoot 'natural-earth-map.ps1') -Out $mask -Res $Res -Center $Center -LonMin $LonMin -LonMax $LonMax -LatMin $LatMin -LatMax $LatMax -W $W -Land '#FFFFFF' -Edge '#FFFFFF' -EdgeWidth 0.5 -Grid:$false -Highlight "${HiId}:#FF0000" | Out-Null
$m = New-Object System.Drawing.Bitmap $mask
$bmp = New-Object System.Drawing.Bitmap $m.Width, $m.Height
$g = [System.Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = 'AntiAlias'; $g.Clear([System.Drawing.Color]::Transparent)
function Col([string]$h) { $h = $h.TrimStart('#'); [System.Drawing.Color]::FromArgb(255, [Convert]::ToInt32($h.Substring(0, 2), 16), [Convert]::ToInt32($h.Substring(2, 2), 16), [Convert]::ToInt32($h.Substring(4, 2), 16)) }
$bL = New-Object System.Drawing.SolidBrush (Col $LandDot); $bH = New-Object System.Drawing.SolidBrush (Col $HiDot)
$n = 0
for ($y = [int]($Step / 2); $y -lt $m.Height; $y += $Step) {
  for ($x = [int]($Step / 2); $x -lt $m.Width; $x += $Step) {
    $c = $m.GetPixel($x, $y)
    if ($c.A -gt 120) {
      $hi = ($c.R -gt 200 -and $c.G -lt 80)
      $g.FillEllipse($(if ($hi) { $bH } else { $bL }), [float]($x - $Dot / 2), [float]($y - $Dot / 2), [float]$Dot, [float]$Dot); $n++
    }
  }
}
$g.Dispose(); $m.Dispose(); Remove-Item $mask
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
"PNG $W px, $n diem -> $Out"
