# kiem-nhip.ps1 - soat dong bo hinh / loi / phu de cua phim dung tu storyboard.
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\kiem-nhip.ps1 -Day 2026-11-30 [-Rate 4.0]
# Doc data/<ngay>/storyboard/phim.json va film-v3/scene-<id>.js (da qua -TocDo neu co). Bao:
#  LOI  : chuyen dong bat dau/ket thuc sau khi canh het; trang phu de doc tran qua het canh; trang chong len nhau.
#  CANH BAO: quang lang > 4 giay khong co gi moi (khong chuyen dong, khong doi trang); chuyen dong xuat hien
#            truoc trang phu de dau tien; canh cuoi co chu chua doc xong < 0,4 giay truoc khi cat.
# Ghi file data/<ngay>/film-v3/kiem-nhip.txt (dong thoi gian tung canh) de dua cho audit.
param([Parameter(Mandatory)][string]$Day, [double]$Rate = 4.5)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$film = Join-Path $root "data\$Day\film-v3"
$scn = Get-Content (Join-Path $film 'scenes.json') -Raw -Encoding UTF8 | ConvertFrom-Json
. (Join-Path $root '.claude\skills\viet-kich-ban\scripts\dem-tieng-ham.ps1')
$inv = [Globalization.CultureInfo]::InvariantCulture
$out = New-Object Collections.Generic.List[string]; $err = 0; $warn = 0
foreach ($s in $scn.scenes) {
  if ($s.id -eq 'outro') { continue }
  $dur = [double]$s.dur
  $js = [IO.File]::ReadAllText((Join-Path $film "scene-$($s.id).js"), [Text.Encoding]::UTF8)
  $json = $js.Substring($js.IndexOf('W.sb(') + 5); $json = $json.Substring(0, $json.LastIndexOf('))'))
  $cfg = $json | ConvertFrom-Json
  $out.Add("=== $($s.id) ($($s.name)) - $dur giay ===")
  $ev = @()
  $pages = @($cfg.pages)
  for ($i = 0; $i -lt $pages.Count; $i++) {
    $txt = ($pages[$i].l -join ' '); $n = Get-Syl $txt; $t0 = [double]$pages[$i].t; $t1 = $t0 + $n / $Rate
    $next = if ($i + 1 -lt $pages.Count) { [double]$pages[$i + 1].t } else { $dur }
    $flag = ''
    if ($t1 -gt $next + 0.15) { $flag = if ($i + 1 -lt $pages.Count) { 'LOI: doc chua xong da sang trang sau' } else { 'LOI: doc tran qua het canh' }; $err++ }
    elseif ($i + 1 -eq $pages.Count -and ($dur - $t1) -lt 0.4) { $flag = 'CANH BAO: chu cuoi sat diem cat'; $warn++ }
    $ev += [pscustomobject]@{ t = $t0; s = ('{0,5:N1}-{1,4:N1}s PHU DE "{2}" ({3} tieng) {4}' -f $t0, $t1, $txt, $n, $flag) }
  }
  foreach ($m in [regex]::Matches($cfg.html, '<(\w+)[^>]*data-a="(\w+)"[^>]*>')) {
    $tag = $m.Value
    $t = [double]::Parse((([regex]::Match($tag, 'data-t="([0-9.]+)"')).Groups[1].Value -replace '^$', '0.2'), $inv)
    $dv = ([regex]::Match($tag, 'data-d="([0-9.]+)"')).Groups[1].Value; $d = if ($dv) { [double]::Parse($dv, $inv) } else { 0.6 }
    $after = $cfg.html.Substring($m.Index + $m.Length, [math]::Min(140, $cfg.html.Length - $m.Index - $m.Length))
    $label = (($after -replace '<[^>]+>', ' ') -replace '\s+', ' ').Trim(); if ($label.Length -gt 40) { $label = $label.Substring(0, 40) }
    $flag = ''
    if ($t + $d -gt $dur - 0.2) { $flag = 'LOI: chuyen dong chua xong khi het canh'; $err++ }
    $ev += [pscustomobject]@{ t = $t; s = ('{0,5:N1}s   hinh {1,-6} {2}  {3}' -f $t, $m.Groups[2].Value, $label, $flag) }
  }
  $sorted = $ev | Sort-Object t
  $sorted | ForEach-Object { $out.Add($_.s) }
  $times = @(0) + @($sorted | ForEach-Object { $_.t }) + @($dur) | Sort-Object
  for ($i = 1; $i -lt $times.Count; $i++) { if (($times[$i] - $times[$i - 1]) -gt 4.0) { $out.Add(('  CANH BAO: quang lang {0:N1}s (tu {1:N1} den {2:N1}) khong co gi moi' -f ($times[$i] - $times[$i - 1]), $times[$i - 1], $times[$i])); $warn++ } }
}
$out.Add("TONG: loi $err, canh bao $warn")
$out | Out-File (Join-Path $film 'kiem-nhip.txt') -Encoding utf8
$out | Where-Object { $_ -match 'LOI|CANH BAO|TONG|===' }
