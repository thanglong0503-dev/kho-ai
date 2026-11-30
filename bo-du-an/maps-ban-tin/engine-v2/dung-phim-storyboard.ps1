# Dung phim Motion tu storyboard da duyet (data/<ngay>/storyboard/project/kNN.dc.html + phim.json).
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\dung-phim-storyboard.ps1 -Day 2026-11-27
# Ket qua: data/<ngay>/film-v3/ (module phim, test.html, upload/*.json cho ArtifactData, assets.tsv)
param([Parameter(Mandatory)][string]$Day)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$sb = Join-Path $root "data\$Day\storyboard"; $proj = Join-Path $sb 'project'
$out = Join-Path $root "data\$Day\film-v3"; $up = Join-Path $out 'upload'
New-Item -ItemType Directory -Force $out, $up | Out-Null
$enc = New-Object Text.UTF8Encoding $false
$cfg = Get-Content (Join-Path $sb 'phim.json') -Raw -Encoding UTF8 | ConvertFrom-Json
# Ma /_blob/ -> ten tai san (ten file)
$map = @{}; Get-Content (Join-Path $sb 'asset-map.tsv') -Encoding UTF8 | Where-Object { $_ -match "`t" } | ForEach-Object { $p = $_ -split "`t"; $map[$p[0].Trim([char]0xFEFF)] = $p[1] }
$usedAssets = @{}
# shared.js = shared.js cua engine (outro can) + sb.js
$tpl = Join-Path $root '.claude\skills\dung-video\template'
$shared = [IO.File]::ReadAllText((Join-Path $root "data\$Day\film-v2\shared.js"), [Text.Encoding]::UTF8) + "`n" + [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'lib\sb.js'), [Text.Encoding]::UTF8)
[IO.File]::WriteAllText((Join-Path $out 'shared.js'), $shared, $enc)
foreach ($f in 'base.css', 'logo-text.txt', 'logo-mark.txt', 'score.js') { Copy-Item (Join-Path $root "data\$Day\film-v2\$f") $out -Force }
Copy-Item (Join-Path $tpl 'scene-outro.js') $out -Force
$scenes = @()
foreach ($c in $cfg.canh) {
  $scenes += [ordered]@{ id = $c.id; name = $c.ten; dur = $c.dur; desc = $c.ten }
  if ($c.id -eq 'outro') { continue }
  $src = [IO.File]::ReadAllText((Join-Path $proj "$($c.id).dc.html"), [Text.Encoding]::UTF8)
  $body = ([regex]::Match($src, '(?s)<x-dc>(.*)</x-dc>')).Groups[1].Value
  $body = [regex]::Replace($body, '(?s)<helmet>.*?</helmet>', '')
  $body = [regex]::Replace($body, '(?s)<sc-if[^>]*>.*?</sc-if>', '')
  # bo phu de tinh cua storyboard (runtime ve phu de karaoke)
  $body = [regex]::Replace($body, '(?s)<div style="position: absolute; left: 60px; right: 120px; top: 1194px;[^"]*">.*?</p>\s*</div>', '')
  # anh: src="/_blob/ID" -> data-asset="ten"
  $body = [regex]::Replace($body, 'src="/_blob/([0-9a-f]{32})"', { param($m) $n = [IO.Path]::GetFileName($map[$m.Groups[1].Value]); $usedAssets[$n] = $map[$m.Groups[1].Value]; 'data-asset="' + $n + '"' })
  # Motion: font nap qua bien --sans/--serif/--mono (scenes.json); khong nhan ten font viet thang
  $body = $body -replace "'Inter', 'Segoe UI', sans-serif", 'var(--sans)' -replace "'Inter', 'Helvetica Neue', Arial, sans-serif", 'var(--sans)' -replace "'Roboto Mono', monospace", 'var(--mono)' -replace "'Noto Serif', Georgia, serif", 'var(--serif)'
  # Motion khong nhan anh SVG tai len: nhung thang ma SVG logo (logo-text.txt)
  $body = [regex]::Replace($body, '<img data-asset="masvn-logo-white\.svg"[^>]*>', '<div data-logo="1" style="position: relative; width: 254px; height: 80px;"></div>')
  $usedAssets.Remove('masvn-logo-white.svg')
  $body = $body.Trim()
  $js = "kit.scene('" + $c.id + "', W.sb(" + ([ordered]@{ html = $body; pages = $c.pages } | ConvertTo-Json -Depth 6 -Compress) + "));`n"
  [IO.File]::WriteAllText((Join-Path $out "scene-$($c.id).js"), $js, $enc)
}
$old = Get-Content (Join-Path $root "data\$Day\film-v2\scenes.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$old.scenes = $scenes
[IO.File]::WriteAllText((Join-Path $out 'scenes.json'), ($old | ConvertTo-Json -Depth 8 -Compress), $enc)
$usedAssets['flat-asia.png'] = '.claude/skills/dung-video/natural-earth/maps/flat-asia.png'
($usedAssets.GetEnumerator() | ForEach-Object { "$($_.Key)`t$($_.Value)" }) | Out-File (Join-Path $out 'assets.tsv') -Encoding utf8
# goi upload cho ArtifactData (moi file mot doc {kind,text})
Get-ChildItem $out -File | Where-Object { $_.Name -match '\.(js|css|json|txt)$' -and $_.Name -ne 'assets.tsv' } | ForEach-Object {
  $kind = switch -regex ($_.Name) { '\.js$' { 'js' } '\.css$' { 'css' } '\.json$' { 'json' } default { 'text' } }
  $doc = [ordered]@{ kind = $kind; text = [IO.File]::ReadAllText($_.FullName, [Text.Encoding]::UTF8) }
  [IO.File]::WriteAllText((Join-Path $up "$($_.Name).json"), ($doc | ConvertTo-Json -Compress), $enc)
}
$total = ($cfg.canh | Measure-Object dur -Sum).Sum
"OK: $($cfg.canh.Count) canh, $total giay -> $out ; tai san: $($usedAssets.Count)"
