# Engine v2: sinh phim tu data/<ngay>/beats.json.
# Cach dung:  powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\dung-phim.ps1 -Day 2026-11-27
# Ket qua: data/<ngay>/film-v2/ (mo test.html de xem) va film-v2/upload/*.json (tai len phim Motion).
param([Parameter(Mandatory = $true)][string]$Day, [string]$History = '')
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
if (-not $History) { $History = Join-Path $root 'data\lich-su-bo-cuc.json' }
$eng = $PSScriptRoot; $tpl = Join-Path $root '.claude\skills\dung-video\template'
$dd = Join-Path $root "data\$Day"; $out = Join-Path $dd 'film-v2'; $up = Join-Path $out 'upload'
$u = New-Object Text.UTF8Encoding $false
$BJ = Get-Content (Join-Path $dd 'beats.json') -Raw -Encoding UTF8 | ConvertFrom-Json

# ---- Kiem tra truoc khi dung ----
$err = @(); $total = 0; $seen = @{}
foreach ($b in $BJ.beats) {
  $total += [double]$b.dur
  if ($b.id -notmatch '^[a-z][a-z0-9]{0,30}$') { $err += "id khong hop le: $($b.id)" }
  if ($seen[$b.id]) { $err += "id trung: $($b.id)" }; $seen[$b.id] = 1
  if ($b.id -ne 'outro') {
    if (@($b.subs).Count -ne 2) { $err += "$($b.id): phu de phai dung 2 dong" }
    foreach ($l in @($b.subs)) { if (($l -replace '\|', '').Trim().Length -gt 24) { $err += "$($b.id): phu de qua 24 ky tu: $l" } }
    $all = ($b | ConvertTo-Json -Depth 10 -Compress)
    if ($all -match '\b\d{1,2}/\d{1,2}\b') { $err += "$($b.id): ngay dung dau / (phai dung dau cham)" }
  }
}
if ($BJ.beats[-1].id -ne 'outro') { $err += 'canh cuoi phai la outro' }
if ($total -lt 75 -or $total -gt 90) { $err += "tong thoi luong $total giay, phai 75-90" }
if ($err.Count) { $err | ForEach-Object { Write-Output "LOI: $_" }; exit 1 }

# ---- Sinh phim ----
New-Item -ItemType Directory -Force $out, $up | Out-Null
foreach ($f in 'base.css', 'logo-text.txt', 'logo-mark.txt', 'scene-outro.js') { Copy-Item (Join-Path $tpl $f) $out -Force }
Copy-Item (Join-Path $eng 'score.js'), (Join-Path $eng 'test.html') $out -Force
# Bo nho chong lap: chu ky bo cuc 7 ngay gan nhat (tru chinh ngay nay) + kind:layout cua ngay lien truoc.
$avoid = @()
if (Test-Path $History) {
  $H = Get-Content $History -Raw -Encoding UTF8 | ConvertFrom-Json
  $days = @($H.PSObject.Properties | Where-Object { $_.Name -lt $Day } | Sort-Object Name -Descending | Select-Object -First 7)
  foreach ($d in $days) { $avoid += @($d.Value) }
  if ($days.Count) { $avoid += @($days[0].Value | ForEach-Object { ($_ -split '-')[0] }) }
}
$BJ | Add-Member -NotePropertyName avoid -NotePropertyValue @($avoid | Select-Object -Unique) -Force
[IO.File]::WriteAllText((Join-Path $out 'beats.json'), ($BJ | ConvertTo-Json -Depth 20 -Compress), $u)
$tok = [IO.File]::ReadAllText((Join-Path $eng 'tokens.json'))
$shared = [IO.File]::ReadAllText((Join-Path $tpl 'shared.js')) + "`nW.T = " + $tok + ";`n" + [IO.File]::ReadAllText((Join-Path $eng 'lib\beats.js'))
[IO.File]::WriteAllText((Join-Path $out 'shared.js'), $shared, $u)
Get-ChildItem $out -Filter 'scene-*.js' | Where-Object { $_.Name -ne 'scene-outro.js' } | Remove-Item -Force
$scenes = @()
foreach ($b in $BJ.beats) {
  if ($b.id -ne 'outro') { [IO.File]::WriteAllText((Join-Path $out "scene-$($b.id).js"), "kit.scene('$($b.id)', W.beat('$($b.id)'));`n", $u) }
  $desc = if ($b.desc) { $b.desc } elseif ($b.id -eq 'outro') { 'Outro ban do phang da chot.' } else { (@($b.head) + @($b.subs) | Where-Object { $_ }) -join ' · ' }
  $name = if ($b.name) { $b.name } else { $b.id }
  $scenes += [pscustomobject]@{ id = $b.id; name = $name; dur = [double]$b.dur; desc = ($desc -replace '\|', '') }
}
$S = Get-Content (Join-Path $tpl 'scenes.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$S.stage = 'final'
$S.fonts | Add-Member -NotePropertyName mono -NotePropertyValue ([pscustomobject]@{ family = 'Roboto Mono'; or = 'dm-mono'; weights = @(500, 700) }) -Force
$S.scenes = $scenes
[IO.File]::WriteAllText((Join-Path $out 'scenes.json'), ($S | ConvertTo-Json -Depth 10 -Compress), $u)

# ---- Goi tai len Motion: moi module mot file {kind,text} ----
Get-ChildItem $up -Filter '*.json' | Remove-Item -Force
$kinds = @{ '.css' = 'css'; '.js' = 'js'; '.txt' = 'text'; '.json' = 'json' }
foreach ($f in Get-ChildItem $out -File | Where-Object { $_.Extension -in '.css', '.js', '.txt', '.json' }) {
  $doc = [ordered]@{ kind = $kinds[$f.Extension]; text = [IO.File]::ReadAllText($f.FullName) }
  [IO.File]::WriteAllText((Join-Path $up ($f.Name + '.json')), ($doc | ConvertTo-Json -Compress), $u)
}
Write-Output ("OK: {0} canh, {1} giay -> {2} (tranh {3} chu ky bo cuc cu)" -f $BJ.beats.Count, $total, $out, @($avoid).Count)
