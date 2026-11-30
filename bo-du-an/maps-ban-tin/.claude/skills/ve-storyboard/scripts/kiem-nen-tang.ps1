# Kiem tra khung storyboard 1080x1920 tren moi nen tang: vung an toan (UI de len) va vung cat (feed 4:5, luoi 3:4).
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File kiem-nen-tang.ps1 -Day 2026-11-27
# Can: data/<ngay>/storyboard/asset-map.tsv (id<TAB>duong dan file), vung-nen-tang.json (cung thu muc script).
param([Parameter(Mandatory)][string]$Day, [string]$Only = '')
$ErrorActionPreference = 'Continue'   # msedge ghi log ra stderr
$root = Split-Path (Split-Path (Split-Path (Split-Path $PSScriptRoot)))
$sb = Join-Path $root "data\$Day\storyboard"
$proj = Join-Path $sb 'project'
$out = Join-Path $sb 'kiem-nen-tang'; New-Item -ItemType Directory -Force $out | Out-Null
$zones = Get-Content (Join-Path $PSScriptRoot 'vung-nen-tang.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$map = @{}; if (Test-Path "$sb\asset-map.tsv") { Get-Content "$sb\asset-map.tsv" -Encoding UTF8 | Where-Object { $_ -match "`t" } | ForEach-Object { $p = $_ -split "`t"; $map[$p[0]] = (Join-Path $root $p[1]) } }
$edge = (Get-Command msedge -ErrorAction SilentlyContinue).Source; if (-not $edge) { $edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" }

$measure = @'
<script>
window.addEventListener('load', () => setTimeout(() => {
  const out = [];
  document.querySelectorAll('#khung *').forEach(el => {
    const txt = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    const isImg = el.tagName === 'IMG' || el.tagName.toLowerCase() === 'svg';
    if (!txt && !isImg) return;
    if (el.closest('[aria-hidden="true"]') && !isImg) return;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    out.push({ k: txt ? 'chu' : 'hinh', t: (txt ? el.textContent : (el.getAttribute('alt') || el.getAttribute('aria-label') || el.tagName)).trim().replace(/\s+/g, ' ').slice(0, 40), x0: Math.round(r.left), y0: Math.round(r.top), x1: Math.round(r.right), y1: Math.round(r.bottom) });
  });
  document.getElementById('do').textContent = JSON.stringify(out);
}, 2500));
</script>
'@

$report = @()
$files = Get-ChildItem $proj -Filter 'k*.dc.html' | Sort-Object Name
if ($Only) { $files = @($files | Where-Object { $_.Name -eq "$Only.dc.html" }) }
foreach ($f in $files) {
  $src = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8)
  $link = ([regex]::Match($src, '<link[^>]+fonts\.googleapis[^>]+>')).Value
  $body = ([regex]::Match($src, '(?s)<x-dc>(.*)</x-dc>')).Groups[1].Value
  $body = [regex]::Replace($body, '(?s)<helmet>.*?</helmet>', '')
  $body = [regex]::Replace($body, '(?s)<sc-if[^>]*>.*?</sc-if>', '')
  foreach ($k in $map.Keys) { $body = $body.Replace("/_blob/$k", ('file:///' + ($map[$k] -replace '\\', '/'))) }
  # Lop phu: vung an toan chung + vung cat feed
  $ov = '<div aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;z-index:99">'
  $u = $zones.chung
  $ov += "<div style='position:absolute;left:$($u.trai)px;top:$($u.tren)px;width:$(1080-$u.trai-$u.phai)px;height:$(1920-$u.tren-$u.duoi)px;outline:4px dashed #00E5FF'></div>"
  foreach ($c in $zones.cat) { $ov += "<div style='position:absolute;left:0;top:$($c.y0)px;width:1080px;height:$($c.y1-$c.y0)px;outline:3px solid rgba(255,0,200,.8)'></div>" }
  $ov += '</div>'
  $html = "<!doctype html><html lang='vi'><head><meta charset='utf-8'>$link<style>body{margin:0;background:#000}</style></head><body><div id='khung' style='position:relative;width:1080px;height:1920px;overflow:hidden'>$body</div><pre id='do' style='display:none'></pre>$measure</body></html>"
  $htmlOv = $html.Replace("<pre id='do'", "$ov<pre id='do'")
  $p1 = Join-Path $out "$($f.BaseName).html"; $p2 = Join-Path $out "$($f.BaseName)-vung.html"
  [IO.File]::WriteAllText($p1, $html, (New-Object Text.UTF8Encoding $false)); [IO.File]::WriteAllText($p2, $htmlOv, (New-Object Text.UTF8Encoding $false))
  $u1 = 'file:///' + ($p1 -replace '\\', '/'); $u2 = 'file:///' + ($p2 -replace '\\', '/')
  & $edge --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files --virtual-time-budget=6000 --window-size=1080,1920 --screenshot="$out\$($f.BaseName)-vung.png" $u2 2>$null | Out-Null
  $dom = cmd /c "`"$edge`" --headless=old --disable-gpu --allow-file-access-from-files --virtual-time-budget=8000 --window-size=1080,1920 --dump-dom `"$u1`" 2>nul"
  $json = ([regex]::Match(($dom -join "`n"), "(?s)<pre id=`"do`"[^>]*>(.*?)</pre>")).Groups[1].Value
  $json = [Net.WebUtility]::HtmlDecode($json)
  if (-not $json) { $report += [pscustomobject]@{ khung = $f.BaseName; nen_tang = '-'; phan_tu = 'KHONG DO DUOC'; vi_tri = '' }; continue }
  $els = $json | ConvertFrom-Json
  foreach ($e in $els) {
    if ($e.t -match '^(Mirae Asset|Trung T.m Kinh Doanh S.)$') { continue }   # logo, watermark: vi tri da chot
    foreach ($z in $zones.nen_tang) {
      if ($e.k -ne 'chu') { continue }   # quy chuan: vung an toan chi ap cho chu; ban do, anh nen duoc tran
      if ($z.tu_y -and $e.y1 -le $z.tu_y) { continue }   # vung chi ap dung tu do cao tu_y tro xuong (cot nut, goc phai duoi)
      $bad = @(); if ($e.y0 -lt $z.tren) { $bad += 'tren' }; if ($e.y1 -gt (1920 - $z.duoi)) { $bad += 'duoi' }; if ($e.x0 -lt $z.trai) { $bad += 'trai' }; if ($e.x1 -gt (1080 - $z.phai)) { $bad += 'phai' }
      if ($bad.Count) { $report += [pscustomobject]@{ khung = $f.BaseName; nen_tang = $z.ten; phan_tu = "$($e.k): $($e.t)"; vi_tri = "x $($e.x0)-$($e.x1), y $($e.y0)-$($e.y1); lo $($bad -join ',')" } }
    }
    foreach ($c in $zones.cat) {
      if ($e.y0 -lt $c.y0 -or $e.y1 -gt $c.y1) { if ($e.k -eq 'chu' -and $c.bat_buoc) { $report += [pscustomobject]@{ khung = $f.BaseName; nen_tang = $c.ten; phan_tu = "$($e.k): $($e.t)"; vi_tri = "y $($e.y0)-$($e.y1) ngoai vung cat $($c.y0)-$($c.y1)" } } }
    }
  }
}
$report | Export-Csv (Join-Path $out 'bao-cao.csv') -NoTypeInformation -Encoding UTF8
"Khung: $($files.Count). Loi: $($report.Count). Bao cao: $out\bao-cao.csv"
$report | Group-Object khung, nen_tang | ForEach-Object { "{0,-28} {1}" -f $_.Name, $_.Count }
