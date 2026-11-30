# Engine v2: tu kiem tra + to duyet anh cho data/<ngay>/film-v2.
# Cach dung:  powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\kiem-tra.ps1 -Day 2026-11-27
param([Parameter(Mandatory = $true)][string]$Day, [string]$History = '')
$root = Split-Path $PSScriptRoot -Parent; $film = Join-Path $root "data\$Day\film-v2"
if (-not $History) { $History = Join-Path $root 'data\lich-su-bo-cuc.json' }
$edge = (Get-Command msedge -ErrorAction SilentlyContinue).Source
if (-not $edge) { $edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" }
$url = 'file:///' + ($film -replace '\\', '/' -replace ' ', '%20') + '/test.html'
$BJ = Get-Content (Join-Path $film 'beats.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$shots = Join-Path $film 'shots'; New-Item -ItemType Directory -Force $shots | Out-Null
$flags = @('--headless', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars', '--window-size=540,960', '--virtual-time-budget=4000')

# 1) Tu kiem tra moi canh o trang thai cuoi
$dom = & $edge @flags --dump-dom "$url#audit" 2>$null | Out-String
$m = [regex]::Match($dom, '<pre id="audit"[^>]*>(.*?)</pre>', 'Singleline')
$loi = 0
if (-not $m.Success) { Write-Output 'LOI: khong doc duoc ket qua tu kiem tra'; $loi++ }
else {
  $res = [System.Net.WebUtility]::HtmlDecode($m.Groups[1].Value) | ConvertFrom-Json
  foreach ($p in $res.PSObject.Properties) {
    $iss = @($p.Value.issues)
    if ($iss.Count -eq 0) { Write-Output ("OK   {0,-10} ({1})" -f $p.Name, $p.Value.kind) }
    else { foreach ($i in $iss) { Write-Output ("{0,-9} {1,-10} {2}" -f $i[0], $p.Name, $i[1]); if ($i[0] -eq 'LOI') { $loi++ } } }
  }
  # Da dang: so chu ky bo cuc hom nay voi tung ngay truoc, roi luu vao lich su.
  $sigs = @($res.PSObject.Properties | ForEach-Object { $_.Value.sig } | Where-Object { $_ })
  Write-Output ("Bo cuc: " + ($sigs -join ' | '))
  $H = [ordered]@{}
  if (Test-Path $History) { (Get-Content $History -Raw -Encoding UTF8 | ConvertFrom-Json).PSObject.Properties | ForEach-Object { $H[$_.Name] = @($_.Value) } }
  $maxO = 0; $maxD = ''
  foreach ($d in @($H.Keys)) {
    if ($d -eq $Day -or $d -gt $Day) { continue }
    $o = @($sigs | Where-Object { $H[$d] -contains $_ }).Count / [math]::Max(1, $sigs.Count)
    if ($o -gt $maxO) { $maxO = $o; $maxD = $d }
  }
  Write-Output ("Trung bo cuc cao nhat: {0:P0} {1}" -f $maxO, $maxD)
  if ($maxO -ge 0.5) { Write-Output "LOI       da-dang    Trung >= 50% bo cuc voi ngay $maxD"; $loi++ }
  $H[$Day] = $sigs
  [IO.File]::WriteAllText($History, ($H | ConvertTo-Json -Depth 5), (New-Object Text.UTF8Encoding $false))
}

# 2) To duyet: moi canh 2 moc (giua, cuoi)
$cells = @()
foreach ($b in $BJ.beats) {
  foreach ($t in @([math]::Min(3.5, $b.dur / 2), ($b.dur - 0.3))) {
    $h = "{0}-t{1}" -f $b.id, [int]([math]::Round($t * 10)); $png = Join-Path $shots "$h.png"
    & $edge @flags --screenshot="$png" "$url#$h" 2>$null | Out-Null; $cells += $png
  }
}
Add-Type -AssemblyName System.Drawing
$cols = 8; $rows = [math]::Ceiling($cells.Count / $cols); $cw = 270; $ch = 480
$bmp = New-Object System.Drawing.Bitmap ($cols * $cw), ($rows * $ch); $g = [System.Drawing.Graphics]::FromImage($bmp)
for ($i = 0; $i -lt $cells.Count; $i++) { if (Test-Path $cells[$i]) { $im = [System.Drawing.Image]::FromFile($cells[$i]); $g.DrawImage($im, ($i % $cols) * $cw, [math]::Floor($i / $cols) * $ch, $cw, $ch); $im.Dispose() } }
$sheet = Join-Path $film 'to-duyet.png'; $bmp.Save($sheet); $g.Dispose(); $bmp.Dispose()
Write-Output "To duyet: $sheet"
Write-Output ("Tong loi: {0}" -f $loi)
