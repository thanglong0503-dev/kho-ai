# Tai anh/footage co giay phep ve du an, kem bang chung giay phep.
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File tai-anh.ps1 -Day 2026-11-27 -Slug greer -Url <file truc tiep> -Page <trang goc> -License "Public domain (PD-USGov)" -Author "Office of the USTR" -Credit "Ảnh: USTR" -Note "Chan dung chinh thuc 2025"
param(
  [Parameter(Mandatory)][string]$Day,
  [Parameter(Mandatory)][string]$Slug,
  [Parameter(Mandatory)][string]$Url,
  [Parameter(Mandatory)][string]$Page,
  [Parameter(Mandatory)][string]$License,
  [string]$Author = '',
  [string]$Credit = '',
  [string]$Note = '',
  [switch]$DefaultUA   # dung dinh danh mac dinh cua PowerShell (vi du Flickr chan dinh danh bot)
)
$ErrorActionPreference = 'Stop'
# Chi nhan giay phep duoc phep (quy chuan muc 2)
$ok = '^(Public domain|PD|CC0|CC BY [0-9.]+|Pixabay Content License|Pexels License|Logo chinh thuc|Fair use)'   # Logo chinh thuc: logo tai tu website doanh nghiep, chi de nhan dien (anh cho phep 30.11.2026)
if ($License -notmatch $ok -or $License -match 'SA') { throw "Giay phep '$License' khong nam trong danh sach duoc phep (PD, CC0, CC BY, Pixabay, Pexels; cam CC BY-SA)." }
$root = Split-Path (Split-Path (Split-Path (Split-Path $PSScriptRoot)))   # thu muc du an
$dir = Join-Path $root "data\$Day\anh\$Slug"
New-Item -ItemType Directory -Force $dir | Out-Null
$ext = [IO.Path]::GetExtension(([uri]$Url).AbsolutePath); if (-not $ext) { $ext = '.jpg' }
$file = Join-Path $dir ("$Slug" + $ext.ToLower())
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
# Thu lai khi bi gioi han tan suat (429): cho 20, 40, 60, 80 giay
for ($i = 1; $i -le 5; $i++) {
  try { if ($DefaultUA) { Invoke-WebRequest -Uri $Url -OutFile $file -UseBasicParsing } else { Invoke-WebRequest -Uri $Url -OutFile $file -UseBasicParsing -UserAgent 'MAPS-news-bot/1.0 (image licensing check)' }; break }
  catch { $code = 0; if ($_.Exception.Response) { $code = [int]$_.Exception.Response.StatusCode }; if ($i -eq 5 -or ($code -ne 429 -and $code -ne 503)) { throw }; Write-Host "Lan $i loi: $($_.Exception.Message.Substring(0,[Math]::Min(80,$_.Exception.Message.Length))) - cho $($i*20) giay"; Start-Sleep -Seconds ($i * 20) }
}
$len = (Get-Item $file).Length
$w = 0; $h = 0
if ($ext -ne '.svg') { Add-Type -AssemblyName System.Drawing; $img = [System.Drawing.Image]::FromFile($file); $w = $img.Width; $h = $img.Height; $img.Dispose() }
$meta = [ordered]@{ slug = $Slug; file = (Split-Path $file -Leaf); url = $Url; page = $Page; license = $License; author = $Author; credit = $Credit; note = $Note; width = $w; height = $h; bytes = $len; downloaded = (Get-Date -Format 'dd.MM.yyyy HH:mm') }
$meta | ConvertTo-Json | Out-File (Join-Path $dir 'giay-phep.json') -Encoding utf8
# So nguon anh cua ngay
$log = Join-Path $root "data\$Day\anh\so-nguon-anh.tsv"
if (-not (Test-Path $log)) { "slug`tfile`tlicense`tauthor`tcredit`tpage" | Out-File $log -Encoding utf8 }
"$Slug`t$($meta.file)`t$License`t$Author`t$Credit`t$Page" | Out-File $log -Append -Encoding utf8
"OK $Slug -> $file ($w x $h, $([math]::Round($len/1KB)) KB)"
