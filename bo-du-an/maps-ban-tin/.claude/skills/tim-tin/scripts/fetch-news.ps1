# Thu thap tin tu RSS (song song), loc theo thoi gian, khu trung, xuat file gon de AI doc it token.
# Chi dung PowerShell 5.1 co san tren Windows, khong can Python.
# Output (trong $OutDir):
#   news.tsv        id | tier | src | gio VN | tieu de | mo ta ngan   <- AI doc file nay
#   links.tsv       id | url | ten nguon                             <- chi tra cuu khi can
#   health.tsv      tinh trang tung nguon
param(
  [ValidateSet('sang', 'trua', 'chieu', 'toi', 'khuya')][string]$Session = 'sang',  # phien ban tin
  [int]$Hours = 0,           # >0: bo qua phien, lay cua so cuon N gio gan nhat
  [int]$PerSource = 15,      # toi da tin moi nguon (tranh 1 nguon lan at)
  [int]$Max = 160,           # tong so tin toi da
  [int]$DescLen = 140,       # do dai mo ta toi da (ky tu)
  [string]$OutDir,
  [switch]$Detail            # in bang tinh trang tung nguon
)
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$skillDir = Split-Path -Parent $PSScriptRoot
$sources = Get-Content -Raw -Encoding UTF8 (Join-Path $skillDir 'sources.json') | ConvertFrom-Json
if (-not $OutDir) { $OutDir = Join-Path (Get-Location) ('data\' + (Get-Date -Format 'yyyy-MM-dd')) }
New-Item -ItemType Directory -Force $OutDir | Out-Null

# ---------- Tai song song ----------
$fetch = {
  param($url)
  $r = @{ ok = $false; err = ''; body = '' }
  try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $req = [Net.HttpWebRequest]::Create($url)
    $req.Timeout = 15000; $req.ReadWriteTimeout = 15000
    $req.UserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
    $req.Accept = 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'
    $req.AutomaticDecompression = [Net.DecompressionMethods]::GZip -bor [Net.DecompressionMethods]::Deflate
    $resp = $req.GetResponse()
    $ms = New-Object IO.MemoryStream
    $resp.GetResponseStream().CopyTo($ms); $resp.Close()
    $r.body = [Text.Encoding]::UTF8.GetString($ms.ToArray()).TrimStart([char]0xFEFF)
    $r.ok = $true
  } catch { $r.err = ($_.Exception.Message -replace '\s+', ' ') }
  $r
}
$pool = [runspacefactory]::CreateRunspacePool(1, 12); $pool.Open()
$jobs = foreach ($s in $sources) {
  $ps = [powershell]::Create(); $ps.RunspacePool = $pool
  [void]$ps.AddScript($fetch).AddArgument($s.url)
  [pscustomobject]@{ src = $s; ps = $ps; h = $ps.BeginInvoke() }
}

# ---------- Ham xu ly ----------
function Get-Clean([string]$s) {
  if (-not $s) { return '' }
  $s = $s -replace '(?s)<!\[CDATA\[(.*?)\]\]>', '$1'
  $s = [Net.WebUtility]::HtmlDecode($s)
  $s = $s -replace '(?s)<[^>]+>', ' '
  $s = [Net.WebUtility]::HtmlDecode($s)
  return (($s -replace '[\t\r\n]+', ' ') -replace '\s{2,}', ' ').Trim()
}
function Get-Tag([string]$block, [string]$tag) {
  $m = [regex]::Match($block, "(?s)<$tag(?:\s[^>]*)?>(.*?)</$tag>")
  if ($m.Success) { return $m.Groups[1].Value } else { return '' }
}
function Get-Date2([string]$s, [string]$defOffset) {
  # $defOffset: mui gio gia dinh khi nguon khong ghi (vd Tuoi Tre: "11/27/2026 8:00:00 AM" = gio VN)
  if (-not $s) { return $null }
  $s = (Get-Clean $s)
  $s = $s -replace '\s(GMT|UTC|UT|Z)$', ' +00:00'
  $s = $s -replace '\sGMT([+-])(\d)$', ' ${1}0${2}:00'
  $s = $s -replace '\sEDT$', ' -04:00' -replace '\sEST$', ' -05:00' -replace '\sPDT$', ' -07:00' -replace '\sPST$', ' -08:00'
  $s = $s -replace '\s([+-]\d{2})$', ' $1:00'
  $s = $s -replace '([+-]\d{2})(\d{2})$', '$1:$2'
  if ($s -notmatch '(Z|[+-]\d{2}:\d{2})$') { $s = "$s $defOffset" }
  $d = [DateTimeOffset]::MinValue
  $styles = [Globalization.DateTimeStyles]::AssumeUniversal
  if ([DateTimeOffset]::TryParse($s, [Globalization.CultureInfo]::InvariantCulture, $styles, [ref]$d)) { return $d }
  return $null
}
function Get-Key([string]$t) {
  # bo dau tieng Viet, chu thuong, chi giu chu/so -> khoa khu trung
  $n = $t.ToLowerInvariant().Normalize([Text.NormalizationForm]::FormD)
  $sb = New-Object Text.StringBuilder
  foreach ($c in $n.ToCharArray()) {
    if ([Globalization.CharUnicodeInfo]::GetUnicodeCategory($c) -ne [Globalization.UnicodeCategory]::NonSpacingMark) { [void]$sb.Append($c) }
  }
  $k = ($sb.ToString() -replace [char]0x0111, 'd') -replace '[^a-z0-9 ]', ' '
  return (($k -replace '\s+', ' ').Trim())
}
# Chu de ngoai pham vi (so tren tieu de da bo dau)
$block = '\b(bong da|cau thu|showbiz|hoa hau|ca si|dien vien|xo so|vietlott|tu vi|cung hoang dao|nfl|nba|premier league|celebrity|recipe|horoscope)\b'

# ---------- Thu ket qua & phan tich ----------
$vn = [TimeSpan]::FromHours(7)
# Cua so theo phien (gio VN). M = cua so chinh; P = 7 gio truoc do, chi giu tin nong (>=2 nguon) de xet dot bien.
$nowVn = [DateTimeOffset]::UtcNow.ToOffset($vn)
$d0 = New-Object DateTimeOffset($nowVn.Year, $nowVn.Month, $nowVn.Day, 0, 0, 0, $vn)
$win = @{ sang = @(-2, 8); trua = @(8, 11.5); chieu = @(11.5, 15.5); toi = @(15.5, 19.5); khuya = @(19.5, 22) }[$Session]
if ($Hours -gt 0) { $to = $nowVn; $from = $nowVn.AddHours(-$Hours) }
else { $from = $d0.AddHours($win[0]); $to = $d0.AddHours($win[1]); if ($to -gt $nowVn) { $to = $nowVn } }
$priorFrom = $from.AddHours(-7)
$items = New-Object System.Collections.Generic.List[object]
$health = New-Object System.Collections.Generic.List[string]
$health.Add("src`tok`ttotal`tin_window`terror")

foreach ($j in $jobs) {
  $res = $j.ps.EndInvoke($j.h)[0]; $j.ps.Dispose()
  $s = $j.src
  if (-not $res.ok) { $health.Add("$($s.id)`tFAIL`t0`t0`t$($res.err)"); continue }
  $blocks = [regex]::Matches($res.body, '(?s)<item\b.*?</item>|<entry\b.*?</entry>')
  $kept = 0
  foreach ($b in $blocks) {
    if ($kept -ge $PerSource) { break }
    $x = $b.Value
    $title = Get-Clean (Get-Tag $x 'title')
    if (-not $title) { continue }
    $link = Get-Clean (Get-Tag $x 'link')
    if (-not $link) { $m = [regex]::Match($x, '<link[^>]*href="([^"]+)"'); if ($m.Success) { $link = $m.Groups[1].Value } }
    if (-not $link) { $link = Get-Clean (Get-Tag $x 'guid') }
    $dt = $null
    $defOff = if ($s.region -eq 'VN') { '+07:00' } else { '+00:00' }
    foreach ($t in 'pubDate', 'published', 'updated', 'dc:date') { $dt = Get-Date2 (Get-Tag $x $t) $defOff; if ($dt) { break } }
    if ($dt -and ($dt -gt $to -or $dt -lt $priorFrom)) { continue }
    $w = if ($dt -and $dt -lt $from) { 'P' } else { 'M' }
    $key = Get-Key $title
    if ($key -match $block) { continue }
    $desc = Get-Clean (Get-Tag $x 'description')
    if (-not $desc) { $desc = Get-Clean (Get-Tag $x 'summary') }
    if ($desc.Length -gt $DescLen) { $desc = $desc.Substring(0, $DescLen).TrimEnd() + '...' }
    if ((Get-Key $desc).StartsWith($key.Substring(0, [Math]::Min(40, $key.Length)))) { $desc = '' }
    $items.Add([pscustomobject]@{ w = $w; tier = $s.tier; src = $s.id; srcName = $s.name; dt = $dt; title = $title; desc = $desc; link = $link; key = $key })
    $kept++
  }
  $health.Add("$($s.id)`tOK`t$($blocks.Count)`t$kept`t")
}
$pool.Close()

# ---------- Khu trung (giu ban tier tot nhat, roi moi nhat) ----------
$seen = @{}; $final = New-Object System.Collections.Generic.List[object]
$sorted = $items | Sort-Object @{e = { $_.w } }, @{e = { $_.tier } }, @{e = { if ($_.dt) { $_.dt.UtcTicks } else { 0 } }; Descending = $true }
foreach ($it in $sorted) {
  $k = $it.key.Substring(0, [Math]::Min(50, $it.key.Length))
  if ($seen.ContainsKey($k)) { $seen[$k].dup++; continue }
  $it | Add-Member -NotePropertyName dup -NotePropertyValue 0
  $seen[$k] = $it; $final.Add($it)
}
# P: chi giu tin co it nhat 2 nguon cung dua (dup>=1), toi da 15 tin
$prior = @($final | Where-Object { $_.w -eq 'P' -and $_.dup -ge 1 } | Sort-Object dup -Descending | Select-Object -First 15)
$main = @($final | Where-Object { $_.w -eq 'M' })
$final = @($main | Sort-Object @{e = { if ($_.dt) { $_.dt.UtcTicks } else { 0 } }; Descending = $true } | Select-Object -First $Max) + $prior

# ---------- Ghi file ----------
$utf8 = New-Object Text.UTF8Encoding $false
$news = New-Object System.Collections.Generic.List[string]
$links = New-Object System.Collections.Generic.List[string]
$news.Add("id`tw`ttier`tsrc`ttime_vn`ttitle`tdesc")
$i = 0
foreach ($it in $final) {
  $i++; $id = 'n{0:000}' -f $i
  $tm = if ($it.dt) { $it.dt.ToOffset($vn).ToString('dd.MM HH:mm') } else { '?' }
  $src = if ($it.dup -gt 0) { "$($it.src)+$($it.dup)" } else { $it.src }
  $news.Add("$id`t$($it.w)`t$($it.tier)`t$src`t$tm`t$($it.title -replace "`t", ' ')`t$($it.desc -replace "`t", ' ')")
  $links.Add("$id`t$($it.link)`t$($it.srcName)")
}
[IO.File]::WriteAllLines((Join-Path $OutDir 'news.tsv'), $news, $utf8)
[IO.File]::WriteAllLines((Join-Path $OutDir 'links.tsv'), $links, $utf8)
[IO.File]::WriteAllLines((Join-Path $OutDir 'health.tsv'), $health, $utf8)

$okCount = @($health | Where-Object { $_ -cmatch "`tOK`t" }).Count
$fail = ($health | Where-Object { $_ -cmatch "`tFAIL`t" } | ForEach-Object { ($_ -split "`t")[0] }) -join ', '
"OK $okCount/$($sources.Count) nguon | phien ${Session}:$($from.ToString('dd.MM HH:mm')) -> $($to.ToString('dd.MM HH:mm')) | M=$($main.Count) P=$($prior.Count) | $OutDir"
if ($fail) { "Loi: $fail" }
if ($Detail) { $health | ForEach-Object { $_ } }
