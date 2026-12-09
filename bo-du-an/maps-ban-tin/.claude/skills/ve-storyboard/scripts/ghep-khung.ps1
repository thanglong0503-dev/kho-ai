# ghep-khung.ps1 - ghep phan giua tung khung vao khung mau 1080x1920 (logo, dong dau, phu de, nguon, luoi soat).
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File .claude\skills\ve-storyboard\scripts\ghep-khung.ps1 -Day 2026-11-30 [-Logo <blobid>]
# Dau vao: data/<ngay>/storyboard/mid/<id>.html - dong 1: <!-- ten: ... -->, dong 2: <!-- nguon: ... -->, con lai la HTML vung giua (position absolute, y 452-1180).
#          data/<ngay>/storyboard/phim.json - trang phu de dau tien cua moi canh duoc ve tinh tren canvas (phim that do sb.js chay karaoke).
# Dau ra:  data/<ngay>/storyboard/project/<id>.dc.html
# File chi dung ASCII (PowerShell 5.1 doc script khong BOM theo ANSI); chu tieng Viet nam trong file dau vao.
param([Parameter(Mandatory)][string]$Day, [string]$Logo = 'LOGO')
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')
$sb = Join-Path $root "data\$Day\storyboard"; $mid = Join-Path $sb 'mid'; $proj = Join-Path $sb 'project'
New-Item -ItemType Directory -Force $proj | Out-Null
$enc = New-Object Text.UTF8Encoding $false
$tpl = [IO.File]::ReadAllText((Join-Path $PSScriptRoot '..\template\khung-mau.dc.html'), [Text.Encoding]::UTF8)
$cfg = Get-Content (Join-Path $sb 'phim.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$d = [datetime]::ParseExact($Day, 'yyyy-MM-dd', $null); $dvn = $d.ToString('dd.MM.yyyy')
function Esc([string]$s) { $s.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;') }
$n = 0
foreach ($f in Get-ChildItem $mid -Filter *.html) {
  $id = $f.BaseName
  $lines = [IO.File]::ReadAllLines($f.FullName, [Text.Encoding]::UTF8)
  $ten = ($lines[0] -replace '^\s*<!--\s*ten:\s*', '') -replace '\s*-->\s*$', ''
  $nguon = ($lines[1] -replace '^\s*<!--\s*nguon:\s*', '') -replace '\s*-->\s*$', ''
  $body = ($lines | Select-Object -Skip 2) -join "`n"
  $c = $cfg.canh | Where-Object { $_.id -eq $id } | Select-Object -First 1
  $l1 = ''; $l2 = ''
  if ($c -and $c.pages) { $l1 = Esc $c.pages[0].l[0]; $l2 = Esc $c.pages[0].l[1] }
  $subs = "<div style=`"position: absolute; left: 60px; right: 120px; top: 1194px; display: flex; flex-direction: column; align-items: center;`">`n" +
    "<p style=`"margin: 0; font-size: 51px; line-height: 1.45; font-weight: 800; text-align: center; text-shadow: 0 6px 0 #021B33; color: #FFFFFF;`">$l1</p>`n" +
    "<p style=`"margin: 0; font-size: 51px; line-height: 1.45; font-weight: 800; text-align: center; text-shadow: 0 6px 0 #021B33; color: #7F97B2;`">$l2</p>`n</div>"
  $s = $tpl
  $s = $s -replace '<title>NN T[^<]*</title>', ("<title>" + (Esc $ten) + "</title>")
  $s = $s.Replace('/_blob/LOGO', "/_blob/$Logo").Replace(' &middot; dd.MM.yyyy', " &middot; $dvn")
  $s = [regex]::Replace($s, '(<span style="color: #9FB3C8;"> \S )dd\.MM\.yyyy(</span>)', ('${1}' + $dvn + '${2}'))
  # thay vung giua
  $s = [regex]::Replace($s, '(?s)<!-- T\S+ DO:.*?(?=<!-- C)', { param($m) "<!-- VUNG GIUA -->`n$body`n`n" })
  # thay phu de
  $s = [regex]::Replace($s, '(?s)<div style="position: absolute; left: 60px; right: 120px; top: 1194px;.*?</div>', { param($m) $subs })
  # thay nguon
  $s = [regex]::Replace($s, '(?s)(top: 1386px;[^>]*>)[^<]*(</div>)', ('${1}' + (Esc $nguon).Replace('$', '$$') + '${2}'))
  # Font thuong hieu Mirae Asset (anh chot 1.12.2026): Helvetica Neue, thay the Arimo
  $brand = "'Helvetica Neue', Helvetica, 'Arimo', Arial, sans-serif"
  $s = $s.Replace("'Inter', 'Segoe UI', sans-serif", $brand).Replace("'Roboto Mono', monospace", $brand).Replace("'Noto Serif', Georgia, serif", $brand)
  $s = $s.Replace('font-family="Roboto Mono, monospace"', 'font-family="Helvetica Neue, Helvetica, Arimo, Arial, sans-serif"').Replace('font-family="Inter, sans-serif"', 'font-family="Helvetica Neue, Helvetica, Arimo, Arial, sans-serif"')
  if ((Esc $nguon).Length -gt 48) { Write-Warning "$id : dong nguon dai $((Esc $nguon).Length) ky tu (> 48)" }
  [IO.File]::WriteAllText((Join-Path $proj "$id.dc.html"), $s, $enc); $n++
}
"OK: $n khung -> $proj"
