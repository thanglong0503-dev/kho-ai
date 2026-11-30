# Lay noi dung chinh cua bai bao theo id trong links.tsv, cat gon de kiem chung voi it token.
# Vi du: fetch-article.ps1 -Ids n005,n018 -Chars 1500
param(
  [Parameter(Mandatory = $true)][string[]]$Ids,
  [int]$Chars = 1500,
  [string]$DataDir
)
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
if (-not $DataDir) { $DataDir = Join-Path (Get-Location) ('data\' + (Get-Date -Format 'yyyy-MM-dd')) }
$map = @{}
foreach ($l in [IO.File]::ReadAllLines((Join-Path $DataDir 'links.tsv'), [Text.Encoding]::UTF8)) {
  $p = $l -split "`t"; if ($p.Count -ge 2) { $map[$p[0]] = $p }
}
$ids2 = $Ids | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ }
foreach ($id in $ids2) {
  if (-not $map.ContainsKey($id)) { "### $id | khong tim thay id"; continue }
  $url = $map[$id][1]; $src = $map[$id][2]
  "### $id | $src | $url"
  if ($url -match 'news\.google\.com') { '(Link Google News la link chuyen huong - hay tim cung tin o nguon khac trong news.tsv)'; continue }
  try {
    $wc = New-Object Net.WebClient
    $wc.Headers.Add('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36')
    $html = [Text.Encoding]::UTF8.GetString($wc.DownloadData($url))
    $html = $html -replace '(?is)<(script|style|noscript|svg|figure|figcaption|nav|footer|header|aside)\b.*?</\1>', ' '
    $paras = [regex]::Matches($html, '(?is)<p\b[^>]*>(.*?)</p>') | ForEach-Object {
      $t = [Net.WebUtility]::HtmlDecode(($_.Groups[1].Value -replace '(?s)<[^>]+>', ' '))
      ($t -replace '\s+', ' ').Trim()
    } | Where-Object { $_.Length -ge 40 }
    $text = ($paras -join ' ')
    if (-not $text) {
      $m = [regex]::Match($html, '(?i)<meta[^>]+(?:property|name)="(?:og:)?description"[^>]+content="([^"]*)"')
      $text = if ($m.Success) { [Net.WebUtility]::HtmlDecode($m.Groups[1].Value) } else { '(khong trich duoc noi dung - co the do tuong phi hoac trang dung JavaScript)' }
    }
    if ($text.Length -gt $Chars) { $text = $text.Substring(0, $Chars) + ' ...' }
    $text
  } catch { "(loi tai bai: $($_.Exception.Message -replace '\s+',' '))" }
}
