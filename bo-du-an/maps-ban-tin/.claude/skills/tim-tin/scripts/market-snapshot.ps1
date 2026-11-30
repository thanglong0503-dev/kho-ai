# Anh chup thi truong (Yahoo Finance chart API, khong can key) -> market.tsv
# Dung de: (1) biet thi truong nao bien dong manh nhat -> goi y chu de; (2) doi chieu so lieu trong tin.
# Luu y: Yahoo la nguon tham khao (tier D = data). So lieu dua len video phai doi chieu nguon chinh thong (HOSE, SBV...).
param([string]$OutDir)
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
if (-not $OutDir) { $OutDir = Join-Path (Get-Location) ('data\' + (Get-Date -Format 'yyyy-MM-dd')) }
New-Item -ItemType Directory -Force $OutDir | Out-Null

$symbols = [ordered]@{
  'VN-Index' = '^VNINDEX.VN'; 'S&P 500' = '^GSPC'; 'Nasdaq' = '^IXIC'; 'Dow Jones' = '^DJI'; 'VIX' = '^VIX'
  'Nikkei 225' = '^N225'; 'Hang Seng' = '^HSI'; 'Shanghai' = '000001.SS'; 'KOSPI' = '^KS11'; 'DAX' = '^GDAXI'
  'Vang (USD/oz)' = 'GC=F'; 'Dau Brent' = 'BZ=F'; 'Dau WTI' = 'CL=F'; 'DXY' = 'DX-Y.NYB'
  'Loi suat UST 10Y (%)' = '^TNX'; 'USD/VND' = 'VND=X'; 'Bitcoin' = 'BTC-USD'
}
$vn = [TimeSpan]::FromHours(7)
$rows = New-Object System.Collections.Generic.List[string]
$rows.Add("name`tlast`td1_pct`td5_pct`tm1_pct`ttime_vn")
function Get-Pct($a, $b) { if ($b) { return ('{0:+0.00;-0.00;0.00}' -f (($a / $b - 1) * 100)) } else { return '' } }
foreach ($name in $symbols.Keys) {
  $sym = $symbols[$name]
  try {
    $wc = New-Object Net.WebClient; $wc.Headers.Add('User-Agent', 'Mozilla/5.0')
    $u = 'https://query1.finance.yahoo.com/v8/finance/chart/' + [uri]::EscapeDataString($sym) + '?range=1mo&interval=1d'
    $j = ([Text.Encoding]::UTF8.GetString($wc.DownloadData($u)) | ConvertFrom-Json).chart.result[0]
    $c = @($j.indicators.quote[0].close | Where-Object { $_ -ne $null })
    $last = $c[-1]
    $t = [DateTimeOffset]::FromUnixTimeSeconds([long]$j.meta.regularMarketTime).ToOffset($vn).ToString('dd.MM HH:mm')
    $d1 = if ($c.Count -ge 2) { Get-Pct $last $c[-2] } else { '' }
    $d5 = if ($c.Count -ge 6) { Get-Pct $last $c[-6] } else { '' }
    $m1 = Get-Pct $last $c[0]
    $rows.Add("$name`t$('{0:0.##}' -f $last)`t$d1`t$d5`t$m1`t$t")
  } catch { $rows.Add("$name`tERR`t`t`t`t$($_.Exception.Message -replace '\s+',' ')") }
}
[IO.File]::WriteAllLines((Join-Path $OutDir 'market.tsv'), $rows, (New-Object Text.UTF8Encoding $false))
$rows | ForEach-Object { $_ }
