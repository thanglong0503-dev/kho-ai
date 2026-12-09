# Xuat thumbnail da duyet (Design canvas .dc.html) thanh PNG 1080x1920, luu CHUNG thu muc video: data/<ngay>/xuat/nhip-thi-truong-<ngay>-thumbnail.png
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\xuat-thumbnail.ps1 -Day 2026-11-30 -Board B4
# Anh /_blob/<id> tren canvas -> file local: khai trong -Blob "id=duong/dan,id2=..." hoac dung bang mac dinh (logo, anh da biet).
param([Parameter(Mandatory)][string]$Day, [Parameter(Mandatory)][string]$Board, [string]$Blob = '')
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$src = Join-Path $root "data\$Day\thumbnail\project\$Board.dc.html"
$out = Join-Path $root "data\$Day\xuat"; New-Item -ItemType Directory -Force $out | Out-Null
$map = @{ '2c17aac5da1593f6bf5c1c194f11f0d9' = 'ban-giao\assets\masvn-logo-white.svg'; 'aaa072e3e4d6c4960e236c8f3cb1df71' = "data\2026-11-30\anh\tru-so-nhnn\tru-so-nhnn.png" }
foreach ($p in ($Blob -split ',' | Where-Object { $_ -match '=' })) { $a = $p -split '=', 2; $map[$a[0].Trim()] = $a[1].Trim() }
$s = [IO.File]::ReadAllText($src, [Text.Encoding]::UTF8)
$body = [regex]::Match($s, '(?s)<x-dc>(.*)</x-dc>').Groups[1].Value
$body = [regex]::Replace($body, '(?s)<helmet>(.*?)</helmet>', '$1')
$miss = @()
$body = [regex]::Replace($body, '/_blob/([0-9a-f]{32})', { param($m) $id = $m.Groups[1].Value; if ($map.ContainsKey($id)) { 'file:///' + ((Join-Path $root $map[$id]) -replace '\\', '/' -replace ' ', '%20') } else { $script:miss += $id; $m.Value } })
if ($miss.Count) { throw "Thieu file local cho anh canvas: $($miss -join ', ') (them bang -Blob id=duong/dan)" }
$tmp = Join-Path $env:TEMP "thumb-$Board.html"
[IO.File]::WriteAllText($tmp, "<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:#03294E}</style>$body", (New-Object Text.UTF8Encoding $false))
$png = Join-Path $out "nhip-thi-truong-$Day-thumbnail.png"
$e = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$ErrorActionPreference = 'Continue'
& $e --headless --disable-gpu --allow-file-access-from-files --hide-scrollbars --force-device-scale-factor=1 --window-size=1080,1920 --virtual-time-budget=5000 --screenshot="$png" ('file:///' + ($tmp -replace '\\', '/')) 2>$null | Out-Null
Start-Sleep 2; Remove-Item $tmp -Force
Add-Type -AssemblyName System.Drawing; $im = [Drawing.Image]::FromFile($png); $w = $im.Width; $h = $im.Height; $im.Dispose()
if ($w -ne 1080 -or $h -ne 1920) { throw "Anh ra $w x $h, can 1080x1920" }
"OK: $png ($w x $h, $([math]::Round((Get-Item $png).Length / 1KB)) KB)"
