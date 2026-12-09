# Dung phim Motion tu storyboard da duyet (data/<ngay>/storyboard/project/kNN.dc.html + phim.json).
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\dung-phim-storyboard.ps1 -Day 2026-11-27
# Ket qua: data/<ngay>/film-v3/ (module phim, test.html, upload/*.json cho ArtifactData, assets.tsv)
param([Parameter(Mandatory)][string]$Day, [string]$Base = '', [double]$TocDo = 1.0)
# -TocDo 1.08: tang toc 8% (chia moi moc thoi gian: dur, t trang phu de, data-t, data-d) cho cac canh noi dung; outro giu nguyen.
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
# Bo engine chung (shared.js, base.css, logo, score.js, scenes.json mau): film-v2 cua ngay, neu khong co thi lay ngay mau 27.11
if (-not $Base) { $Base = "data\$Day\film-v2"; if (-not (Test-Path (Join-Path $root $Base))) { $Base = 'data\2026-11-27\film-v2' } }
# shared.js = shared.js cua engine (outro can) + sb.js
$tpl = Join-Path $root '.claude\skills\dung-video\template'
$shared = [IO.File]::ReadAllText((Join-Path $root "$Base\shared.js"), [Text.Encoding]::UTF8) + "`n" + [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'lib\sb.js'), [Text.Encoding]::UTF8)
# Ten hien thi kenh (anh chot 1.12.2026): "Nhip Thi Truong"
$shared = $shared.Replace('BẢN TIN THỊ TRƯỜNG', 'NHỊP THỊ TRƯỜNG').Replace('Bản tin thị trường · ', 'Nhịp Thị Trường · ')
[IO.File]::WriteAllText((Join-Path $out 'shared.js'), $shared, $enc)
foreach ($f in 'base.css', 'logo-text.txt', 'logo-mark.txt', 'score.js') { Copy-Item (Join-Path $root "$Base\$f") $out -Force }
Copy-Item (Join-Path $tpl 'scene-outro.js') $out -Force
# Outro: hinh va chu giu nguyen van template; chi doi MOC phu de theo giong that khi phim.json co "subs" (4 cap [bat dau, ket thuc], do bang do-mp3.ps1 -Lang)
$oc = $cfg.canh | Where-Object { $_.id -eq 'outro' }
if ($oc -and $oc.subs) {
  $of = Join-Path $out 'scene-outro.js'; $osrc = [IO.File]::ReadAllText($of, [Text.Encoding]::UTF8); $n = 0; $inv = [Globalization.CultureInfo]::InvariantCulture
  $osrc = [regex]::Replace($osrc, "(W\.subs\(kit, \[[^\]]*\]), [0-9.]+, [0-9.]+\)", { param($m) $p = $oc.subs[$script:n]; $script:n++; $m.Groups[1].Value + ', ' + ([double]$p[0]).ToString($inv) + ', ' + ([double]$p[1]).ToString($inv) + ')' })
  # cau moi hien truoc giong toi da 0,1 s (audit 01.12: lay diem giua hai cau lam phu de hien som 0,2 s)
  $w = @(); for ($j = 0; $j -lt $oc.subs.Count; $j++) { $a = if ($j -eq 0) { 0 } else { [math]::Max([double]$oc.subs[$j-1][1], [double]$oc.subs[$j][0] - 0.1) }; $z = if ($j -lt $oc.subs.Count - 1) { [math]::Max([double]$oc.subs[$j][1], [double]$oc.subs[$j+1][0] - 0.1) } else { [double]$oc.subs[$j][1] + 0.2 }; $w += '[' + $a.ToString($inv) + ', ' + $z.ToString($inv) + ']' }
  $osrc = [regex]::Replace($osrc, 'this\.win = \[.*?\];', 'this.win = [' + ($w -join ', ') + '];')
  # "hien_ten": giay hien ten "Chung khoan Mirae Asset Viet Nam" (template 13,1) = luc giong doc ten; phai sau khi phu de cuoi tat
  if ($oc.hien_ten) { $tn = [double]$oc.hien_ten; $osrc = $osrc.Replace('seg(t, 13.1, 13.7)', 'seg(t, ' + $tn.ToString($inv) + ', ' + ($tn + 0.6).ToString($inv) + ')').Replace('seg(t, 13.1, 13.5)', 'seg(t, ' + $tn.ToString($inv) + ', ' + ($tn + 0.4).ToString($inv) + ')') }
  [IO.File]::WriteAllText($of, $osrc, $enc); "  outro: doi $n moc phu de theo giong"
}
$scenes = @()
# Giong doc that (data/<ngay>/giong/<giong>.mp3, canh co truong "giong"): canh dai = lead + giong + DUOI; trang phu de chia theo so tieng trong giong;
# moc data-t/data-d co gian theo ty le. Giong noi tiep thanh mot file: engine-v2\ghep-giong.ps1.
. (Join-Path $PSScriptRoot 'do-mp3.ps1')
. (Join-Path $root '.claude\skills\viet-kich-ban\scripts\dem-tieng-ham.ps1')
$DUOI = 0.1; $LANG_CUOI = 0.45   # Vbee de san ~0,45 s im lang cuoi file: canh chi dem them 0,1 s; phu de chia tren quang co tieng
# Chu viet tat doc thanh nhieu tieng (Get-Syl dem 1): so tieng khi doc
$DOC_TAT = @{ 'HOSE' = 2; 'HNX' = 3; 'VN-Index' = 4; 'VnEconomy' = 6; 'VnExpress' = 5; 'NHNN' = 4; 'FPT' = 3; 'VIC' = 3; 'VHM' = 3; 'USD' = 3 }
function Get-SylDoc([string]$w) { $k = $w.Trim(",.;:!?()%".ToCharArray()); if ($DOC_TAT.ContainsKey($k)) { return $DOC_TAT[$k] }; if ($k -cmatch '^[A-Z]{2,5}$') { return $k.Length }; return (Get-TokenSyl $w) }
# 02.12.2026: so tieng moi tu phu de lay tu LOI DOC THAT (loi-vbee.txt, doan === NN ===) thay vi doan (Brent, Musandam, S&P, 5%, USD="đô la"...).
# Khop: tu phu de trung tu doc -> 1 tieng; cac tu khong trung (so, ten nuoc ngoai) chia nhau cac tieng doc nam giua hai tu trung, theo ty le uoc tinh.
$script:loiDoc = @{}
$lv = Join-Path $root "data\$Day\loi-vbee.txt"
if (Test-Path $lv) { foreach ($m in [regex]::Matches([IO.File]::ReadAllText($lv, [Text.Encoding]::UTF8), '(?s)=== (\d+) ===\s*(.*?)(?=\r?\n=== |\s*$)')) { $script:loiDoc[$m.Groups[1].Value] = $m.Groups[2].Value.Trim() } }
function Get-SylAlign([string[]]$tok, [string]$spoken) {
  $nz = { param($s) $s.ToLower().Trim(',.;:!?()%&"“”'.ToCharArray()) }
  $S = @($spoken -split '[\s\-]+' | ForEach-Object { & $nz $_ } | Where-Object { $_ })
  $T = @($tok | ForEach-Object { & $nz $_ })
  $est = @($tok | ForEach-Object { [math]::Max(1, (Get-SylDoc $_)) })
  $out = New-Object double[] $tok.Count; $i = 0; $j = 0
  while ($i -lt $T.Count) {
    if ($j -lt $S.Count -and $T[$i] -eq $S[$j]) { $out[$i] = 1; $i++; $j++; continue }
    # nhom tu khong trung lien tiep [i, i2), tim tu trung ke tiep i2 trong S tu j+1
    $i2 = $i + 1; $j2 = -1
    while ($i2 -lt $T.Count) { $j2 = [array]::IndexOf($S, $T[$i2], $j + 1); if ($j2 -ge 0) { break }; $i2++ }
    if ($i2 -ge $T.Count) { $j2 = $S.Count }
    $n = $j2 - $j; if ($n -lt 1) { return $null }
    $se = 0; for ($q = $i; $q -lt $i2; $q++) { $se += $est[$q] }
    for ($q = $i; $q -lt $i2; $q++) { $out[$q] = $n * $est[$q] / $se }
    $i = $i2; $j = $j2
  }
  if ($j -ne $S.Count) { return $null }
  return $out
}
function Set-PageTimes($pages, [string]$mp3, [double]$vd, [string]$giong = '') {
  # Moc trang phu de (giay trong file giong). Neo: moi dau , . ? ! ; giua cau ung voi mot quang lang that trong giong (do-mp3 Get-Mp3Pauses);
  # trang bat dau sau dau cau = luc het quang lang do. Trong moi doan giua hai neo: chia theo so tieng doc. Neu so dau cau khac so quang lang: chia deu theo tieng ca canh.
  $tok = @(); $first = @()
  foreach ($p in $pages) { $first += $tok.Count; foreach ($w in (($p.l -join ' ') -split '\s+' | Where-Object { $_ })) { $tok += $w } }
  $syl = @($tok | ForEach-Object { Get-SylDoc $_ })
  if ($giong -and $script:loiDoc[$giong]) { $al = Get-SylAlign $tok $script:loiDoc[$giong]; if ($al) { $syl = @($al) } else { Write-Warning "  $giong : khong khop duoc phu de voi loi-vbee, dem tieng uoc tinh" } }
  $anc = @(); for ($i = 0; $i -lt $tok.Count - 1; $i++) { if ($tok[$i] -match '[,.?!;]$') { $anc += $i } }
  # 02.12.2026: uu tien file <giong>.lang.tsv (do tu PCM bang sua-giong.ps1: dong "a<TAB>b" moi quang lang, dong "dau<TAB>x", "het<TAB>x")
  $side = "$mp3.lang.tsv"; $headT = 0.0
  if (Test-Path $side) {
    $pz = @(); $endT = $vd - $LANG_CUOI
    foreach ($ln in [IO.File]::ReadAllLines($side)) { $a = $ln -split "`t"; if ($a[0] -eq 'het') { $endT = [double]$a[1] } elseif ($a[0] -eq 'dau') { $headT = [double]$a[1] } else { $pz += , @([double]$a[0], [double]$a[1]) } }
  } else {
    $pz = @(Get-Mp3Pauses $mp3 | Where-Object { $_ -notmatch 'het' } | ForEach-Object { $a = $_ -split '-'; , @([double]$a[0], [double]$a[1]) })
    $endT = $vd - $LANG_CUOI
  }
  # Ghep quang lang voi dau cau: so luong lech thi chon theo vi tri du kien (ty le tieng) thay vi bo neo ca canh
  $totS = 0; foreach ($x in $syl) { $totS += $x }
  $speak = $endT - $headT; foreach ($q in $pz) { $speak -= ($q[1] - $q[0]) }
  if ($anc.Count -and $pz.Count -and $anc.Count -ne $pz.Count) {
    Write-Warning "  so dau cau ($($anc.Count)) khac so quang lang ($($pz.Count)): ghep theo vi tri du kien"
    # thoi diem du kien cua moi dau cau (bo qua quang lang) va cua moi quang lang (thoi gian noi truoc no)
    $pa = @(); $c2 = 0; $ai = 0; for ($i = 0; $i -lt $tok.Count -and $ai -lt $anc.Count; $i++) { $c2 += $syl[$i]; if ($i -eq $anc[$ai]) { $pa += $c2 / $totS; $ai++ } }
    $pp = @(); $acc = 0.0; $prev = $headT; foreach ($q in $pz) { $acc += $q[0] - $prev; $prev = $q[1]; $pp += $acc / [math]::Max(0.01, $speak) }
    $na = @(); $np = @(); $used = @{}
    if ($pz.Count -gt $anc.Count) { for ($k = 0; $k -lt $anc.Count; $k++) { $best = -1; $bd = 9; for ($m = 0; $m -lt $pz.Count; $m++) { if ($used[$m] -or ($np.Count -and $m -le $np[-1])) { continue }; $d = [math]::Abs($pp[$m] - $pa[$k]); if ($d -lt $bd) { $bd = $d; $best = $m } }; if ($best -ge 0) { $used[$best] = 1; $na += $anc[$k]; $np += $best } } }
    else { for ($m = 0; $m -lt $pz.Count; $m++) { $best = -1; $bd = 9; for ($k = 0; $k -lt $anc.Count; $k++) { if ($used[$k] -or ($na.Count -and $anc[$k] -le $na[-1])) { continue }; $d = [math]::Abs($pp[$m] - $pa[$k]); if ($d -lt $bd) { $bd = $d; $best = $k } }; if ($best -ge 0) { $used[$best] = 1; $na += $anc[$best]; $np += $m } } }
    $anc = $na; $pz = @($np | ForEach-Object { , $pz[$_] })
  }
  # moc bat dau cua tung tu: [batdau_doan, ketthuc_doan] theo neo
  $bs = @($headT); $be = @(); $bi = @(0)
  if ($anc.Count -eq $pz.Count -and $anc.Count -gt 0) { for ($k = 0; $k -lt $anc.Count; $k++) { $be += $pz[$k][0]; $bs += $pz[$k][1]; $bi += $anc[$k] + 1 } } else { $bi = @(0) }
  $be += $endT; $bi += $tok.Count
  $wt = New-Object double[] $tok.Count; $we = New-Object double[] $tok.Count
  for ($s = 0; $s -lt $bi.Count - 1; $s++) {
    $a = $bi[$s]; $z = $bi[$s + 1]; $tot = 0; for ($i = $a; $i -lt $z; $i++) { $tot += $syl[$i] }; $cum = 0
    for ($i = $a; $i -lt $z; $i++) { $wt[$i] = $bs[$s] + ($be[$s] - $bs[$s]) * $cum / [math]::Max(1, $tot); $cum += $syl[$i]; $we[$i] = $bs[$s] + ($be[$s] - $bs[$s]) * $cum / [math]::Max(1, $tot) }
  }
  $res = @()
  for ($j = 0; $j -lt $first.Count; $j++) { $z = if ($j + 1 -lt $first.Count) { $first[$j + 1] } else { $tok.Count }
    $res += [pscustomobject]@{ t = $wt[$first[$j]]; w = @($wt[$first[$j]..($z - 1)]); e = $we[$z - 1] } }
  return $res
}
foreach ($c in $cfg.canh) {
  $dur = if ($c.id -eq 'outro') { $c.dur } else { [math]::Round($c.dur / $TocDo, 2) }
  $gf = if ($c.giong) { Join-Path $root "data\$Day\giong\$($c.giong).mp3" } else { '' }
  if ($gf -and (Test-Path $gf) -and $c.id -ne 'outro') {
    $vd = Get-Mp3Sec $gf; $lead = if ($c.lead) { [double]$c.lead } else { 0.1 }
    $dur = [math]::Round($lead + $vd + $DUOI, 2); $k = $c.dur / $dur
    $pt = Set-PageTimes $c.pages $gf $vd $c.giong
    # knot (moc cu -> moc moi) theo TUNG TU (04.12.2026; truoc la theo trang nen dau/vet cam som 0,7-1,4 s):
    # moc cu cua tu = dau trang + ty le tieng trong trang (storyboard dat data-t theo nhip uoc 4,5 tieng/giay),
    # moc moi = luc tu do bat dau trong giong that. data-t dat dung luc mot tu se di cung tu do.
    $oldT = @($c.pages | ForEach-Object { [double]$_.t })
    $knot = @(, @(0.0, 0.0))
    for ($j = 0; $j -lt $c.pages.Count; $j++) {
      $tk = @((($c.pages[$j].l -join ' ') -split '\s+') | Where-Object { $_ }); $sy = @($tk | ForEach-Object { Get-SylDoc $_ }); $tot = 0; foreach ($x in $sy) { $tot += $x }
      $oA = $oldT[$j]; $oB = if ($j + 1 -lt $oldT.Count) { $oldT[$j + 1] } else { [math]::Min([double]$c.dur, $oA + $tot / 4.5) }
      $nw = @($pt[$j].w); $cum = 0
      for ($i = 0; $i -lt [math]::Min($sy.Count, $nw.Count); $i++) {
        $ox = $oA + ($oB - $oA) * $cum / [math]::Max(1, $tot); $nx = [math]::Round($lead + $nw[$i], 2); $cum += $sy[$i]
        if ($ox -gt $knot[-1][0] + 0.001 -and $nx -gt $knot[-1][1] + 0.001) { $knot += , @($ox, $nx) } }
      $c.pages[$j].t = [math]::Round($lead + $pt[$j].t, 2)
      $c.pages[$j] | Add-Member -Force NoteProperty w @($pt[$j].w | ForEach-Object { [math]::Round($lead + $_, 2) })
      $c.pages[$j] | Add-Member -Force NoteProperty e ([math]::Round($lead + $pt[$j].e, 2)) }
    $knot += , @([double]$c.dur, $dur)
    "  $($c.id): giong $([math]::Round($vd,2))s -> canh $dur s"
  } else { $k = $TocDo; $knot = $null }
  $sc1 = [ordered]@{ id = $c.id; name = $c.ten; dur = $dur; desc = $c.ten }
  # chuyen canh day (push) 0,35 s cho cac canh sau canh dau (thay cat cung), outro mo dan
  if ($scenes.Count -gt 0) { $sc1.enter = if ($c.id -eq 'outro') { [ordered]@{ kind = 'fade'; dur = 0.5 } } else { [ordered]@{ kind = 'push'; dur = 0.35 } } }
  $scenes += $sc1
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
  $body = $body.Replace("'Helvetica Neue', Helvetica, 'Arimo', Arial, sans-serif", 'var(--sans)').Replace('font-family="Helvetica Neue, Helvetica, Arimo, Arial, sans-serif"', 'style="font-family: var(--sans)"')
  # chu trong SVG: thuoc tinh font-family -> style theo bien font cua phim (doi font ca phim chi can sua scenes.json)
  $body = $body -replace 'font-family="Roboto Mono, monospace"', 'style="font-family: var(--mono)"' -replace 'font-family="Inter, sans-serif"', 'style="font-family: var(--sans)"'
  # Motion khong nhan anh SVG tai len: nhung thang ma SVG logo (logo-text.txt)
  $body = [regex]::Replace($body, '<img data-asset="masvn-logo-white\.svg"[^>]*>', '<div data-logo="1" style="position: relative; width: 254px; height: 80px;"></div>')
  $usedAssets.Remove('masvn-logo-white.svg')
  if ($knot) {
    # data-t: noi suy tung doan giua cac moc trang (cu -> moi); data-d: co gian deu
    $inv = [Globalization.CultureInfo]::InvariantCulture
    $body = [regex]::Replace($body, 'data-(t2?|d2?)="([0-9.]+)"', { param($m) $x = [double]$m.Groups[2].Value
      if ($m.Groups[1].Value.StartsWith('d')) { $y = $x / $k } else { $y = $x / $k; for ($q = 0; $q -lt $knot.Count - 1; $q++) { $a = $knot[$q]; $z = $knot[$q + 1]; if ($x -le $z[0]) { $y = $a[1] + ($z[1] - $a[1]) * ($x - $a[0]) / [math]::Max(0.01, $z[0] - $a[0]); break } } }
      'data-' + $m.Groups[1].Value + '="' + [math]::Round($y, 2).ToString($inv) + '"' })
    # 04.12.2026: phan tu chu thuong (span khong long the) hieu ung hl/stamp/pop/in ma chu trung loi doc -> hien dung luc giong doc toi chu do
    # (vi du vet cam "ngay", dau "LOI TU DAU?", nhan "CAO NHAT HON 2 TUAN"). Khop ca cum, hoac cum con >= 2 tu; chi nhan neu cach moc noi suy <= 3 s.
    $nz = { param($s) ($s.ToLowerInvariant() -replace '[,.?!;:"“”()]', '' -split '\s+' | Where-Object { $_ }) }
    $sw = @(); $st = @(); foreach ($p in $c.pages) { $tk = @(& $nz ($p.l -join ' ')); for ($i = 0; $i -lt [math]::Min($tk.Count, @($p.w).Count); $i++) { $sw += $tk[$i]; $st += [double]$p.w[$i] } }
    $body = [regex]::Replace($body, '(<span[^>]*?data-a="(hl|stamp|pop|in)"[^>]*?data-t=")([0-9.]+)("[^>]*>)([^<]+)(</span>)', { param($m)
      $ew = @(& $nz $m.Groups[5].Value); $y0 = [double]$m.Groups[3].Value; $best = $null; $bd = 3.01
      for ($n = $ew.Count; $n -ge [math]::Min(2, $ew.Count) -and $null -eq $best; $n--) {
        for ($o = 0; $o -le $ew.Count - $n; $o++) { for ($i = 0; $i -le $sw.Count - $n; $i++) {
          $ok = $true; for ($q = 0; $q -lt $n; $q++) { if ($sw[$i + $q] -ne $ew[$o + $q]) { $ok = $false; break } }
          if ($ok) { $d = [math]::Abs($st[$i] - $y0); if ($d -lt $bd) { $bd = $d; $best = $st[$i] } } } } }
      if ($null -ne $best) { $m.Groups[1].Value + [math]::Round($best, 2).ToString($inv) + $m.Groups[4].Value + $m.Groups[5].Value + $m.Groups[6].Value } else { $m.Value } })
    # vet cam rong dat ngay truoc chu no gach duoi (<span data-a="in|hl" ...></span><span ...>CHU</span>): neo vao luc doc CHU
    $body = [regex]::Replace($body, '(<span[^>]*?data-a="(?:in|hl)"[^>]*?data-t=")([0-9.]+)("[^>]*></span><span[^>]*>)([^<]+)(</span>)', { param($m)
      $ew = @(& $nz $m.Groups[4].Value); $y0 = [double]$m.Groups[2].Value; $best = $null; $bd = 3.01
      if ($ew.Count) { for ($i = 0; $i -le $sw.Count - $ew.Count; $i++) { $ok = $true; for ($q = 0; $q -lt $ew.Count; $q++) { if ($sw[$i + $q] -ne $ew[$q]) { $ok = $false; break } }
        if ($ok) { $d = [math]::Abs($st[$i] - $y0); if ($d -lt $bd) { $bd = $d; $best = $st[$i] } } } }
      if ($null -ne $best) { $m.Groups[1].Value + [math]::Round($best, 2).ToString($inv) + $m.Groups[3].Value + $m.Groups[4].Value + $m.Groups[5].Value } else { $m.Value } })
  } elseif ($k -ne 1.0) { $body = [regex]::Replace($body, 'data-(t2?|d2?)="([0-9.]+)"', { param($m) 'data-' + $m.Groups[1].Value + '="' + [math]::Round([double]$m.Groups[2].Value / $k, 2).ToString([Globalization.CultureInfo]::InvariantCulture) + '"' }); if (-not $c.giong) { foreach ($p in $c.pages) { $p.t = [math]::Round($p.t / $k, 2) } } }
  # Vung giua -> .sb-mid (may quay troi, nhip day theo trang phu de, Ken Burns anh: lib/sb.js, anh chot 01.12.2026)
  $body = $body.Replace('<!-- VUNG GIUA -->', '<div class="sb-mid" style="position: absolute; inset: 0; transform-origin: 540px 733px;">')
  $iPd = $body.IndexOf('<!-- CỐ ĐỊNH: phụ đề'); $iNg = $body.IndexOf('<!-- CỐ ĐỊNH: dòng nguồn')
  $iEnd = if ($iPd -ge 0) { $iPd } elseif ($iNg -ge 0) { $iNg } else { -1 }
  if ($body.Contains('class="sb-mid"') -and $iEnd -ge 0) { $body = $body.Insert($iEnd, '</div>') } elseif ($body.Contains('class="sb-mid"')) { $body = $body.Replace('<div class="sb-mid" style="position: absolute; inset: 0; transform-origin: 540px 733px;">', '') }
  $body = $body.Trim()
  $script:camDir = -1 * $(if ($script:camDir) { $script:camDir } else { -1 })
  $js = "kit.scene('" + $c.id + "', W.sb(" + ([ordered]@{ html = $body; pages = $c.pages; dur = $dur; cam = $script:camDir } | ConvertTo-Json -Depth 6 -Compress) + "));`n"
  [IO.File]::WriteAllText((Join-Path $out "scene-$($c.id).js"), $js, $enc)
}
$old = Get-Content (Join-Path $root "$Base\scenes.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$old.scenes = $scenes
# Font thuong hieu Mirae Asset cho moi phim (anh chot 1.12.2026)
$old.fonts = [ordered]@{ sans = [ordered]@{ family = 'Arimo'; or = 'instrument-sans'; weights = @(400, 700) }; serif = [ordered]@{ family = 'Arimo'; or = 'instrument-sans'; weights = @(700) }; mono = [ordered]@{ family = 'Arimo'; or = 'instrument-sans'; weights = @(400, 700) } }
[IO.File]::WriteAllText((Join-Path $out 'scenes.json'), ($old | ConvertTo-Json -Depth 8 -Compress), $enc)
$usedAssets['flat-asia.png'] = '.claude/skills/dung-video/natural-earth/maps/flat-asia.png'
($usedAssets.GetEnumerator() | ForEach-Object { "$($_.Key)`t$($_.Value)" }) | Out-File (Join-Path $out 'assets.tsv') -Encoding utf8
# Trang thu local test.html (#<id>-t<giay*10>), anh tro toi file tren may (dung cho kiem-truoc-xuat.ps1)
$amap = ($usedAssets.GetEnumerator() | ForEach-Object { '"' + $_.Key + '":"../../../' + ($_.Value -replace '\\', '/') + '"' }) -join ','
[IO.File]::WriteAllText((Join-Path $out 'test.html'), [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'lib\test-mau.html'), [Text.Encoding]::UTF8).Replace('__ASSETS__', '{' + $amap + '}'), $enc)
# goi upload cho ArtifactData (moi file mot doc {kind,text})
Get-ChildItem $out -File | Where-Object { $_.Name -match '\.(js|css|json|txt)$' -and $_.Name -ne 'assets.tsv' } | ForEach-Object {
  $kind = switch -regex ($_.Name) { '\.js$' { 'js' } '\.css$' { 'css' } '\.json$' { 'json' } default { 'text' } }
  $doc = [ordered]@{ kind = $kind; text = [IO.File]::ReadAllText($_.FullName, [Text.Encoding]::UTF8) }
  [IO.File]::WriteAllText((Join-Path $up "$($_.Name).json"), ($doc | ConvertTo-Json -Compress), $enc)
}
$total = ($scenes | ForEach-Object { $_.dur } | Measure-Object -Sum).Sum
"OK: $($cfg.canh.Count) canh, $total giay -> $out ; tai san: $($usedAssets.Count)"
