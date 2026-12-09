# Ghep giong doc tung canh thanh MOT file mp3 khop moc thoi gian phim (khong can FFmpeg).
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\ghep-giong.ps1 -Day 2026-11-30
# Doc: data/<ngay>/film-v3/scenes.json (thoi luong canh), storyboard/phim.json (canh nao dung file giong nao, "lead" = giay bat dau trong canh)
# Ra:  data/<ngay>/giong/giong-lien.mp3 + giong/moc.tsv. Moi file giong phai cung tan so mau, cung so kenh.
param([Parameter(Mandatory)][string]$Day)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
. (Join-Path $PSScriptRoot 'do-mp3.ps1')
$g = Join-Path $root "data\$Day\giong"
$sc = (Get-Content (Join-Path $root "data\$Day\film-v3\scenes.json") -Raw -Encoding UTF8 | ConvertFrom-Json).scenes
$cfg = Get-Content (Join-Path $root "data\$Day\storyboard\phim.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$ms = New-Object IO.MemoryStream; $now = 0.0; $t0 = 0.0; $sil = $null; $fsec = 0; $hdr = $null; $rows = @("canh`tgiong`tbat_dau`tket_thuc")
foreach ($s in $sc) {
  $c = $cfg.canh | Where-Object { $_.id -eq $s.id }
  if ($c -and $c.giong) {
    $b = [IO.File]::ReadAllBytes((Join-Path $g "$($c.giong).mp3")); $fr = Get-Mp3Frames $b
    if (-not $sil) {
      # khung im lang: cung header (bo bit padding), side info = 0 -> giai ma ra 0
      $o = $fr[0].off; $h = [byte[]]($b[$o], $b[$o+1], ($b[$o+2] -band 0xFD), $b[$o+3]); $hdr = '{0:X2}{1:X2}{2:X2}' -f $h[1], ($h[2] -band 0xFC), ($h[3] -band 0xC0)
      $len = 0; foreach ($f in $fr) { if ((($b[$f.off+2] -shr 1) -band 1) -eq 0) { $len = $f.len; break } }
      $sil = New-Object byte[] $len; [Array]::Copy($h, $sil, 4); $fsec = $fr[0].sec
    }
    $start = $t0 + $(if ($c.lead) { [double]$c.lead } else { 0.1 })
    while ($now + $fsec / 2 -lt $start) { $ms.Write($sil, 0, $sil.Length); $now += $fsec }
    $a = $now
    $first = $true
    foreach ($f in $fr) {
      $o = $f.off; $isFirst = $first; $first = $false; $key = '{0:X2}{1:X2}{2:X2}' -f $b[$o+1], ($b[$o+2] -band 0xFC), ($b[$o+3] -band 0xC0)
      if ($key.Substring(0, 2) + $key.Substring(4) -ne $hdr.Substring(0, 2) + $hdr.Substring(4)) { throw "$($c.giong).mp3 khac dinh dang voi file dau" }
      # chi khung DAU file co the la khung thong tin Xing/Info (lam sai tong thoi luong); khung im lang cua LAME cung chua chu "LAME" nen khong loc theo chu do
      if ($isFirst -and [Text.Encoding]::ASCII.GetString($b, $o + 4, [math]::Min(40, $f.len - 4)) -match 'Xing|Info') { continue }
      $ms.Write($b, $o, $f.len); $now += $f.sec
    }
    $rows += "$($s.id)`t$($c.giong)`t$([math]::Round($a,2))`t$([math]::Round($now,2))"
    if ($now -gt $t0 + $s.dur + 0.05) { Write-Warning "$($s.id): giong tran canh $([math]::Round($now - $t0 - $s.dur,2))s" }
  }
  $t0 += $s.dur
}
while ($now + $fsec / 2 -lt $t0) { $ms.Write($sil, 0, $sil.Length); $now += $fsec }
[IO.File]::WriteAllBytes((Join-Path $g 'giong-lien.mp3'), $ms.ToArray())
$rows | Out-File (Join-Path $g 'moc.tsv') -Encoding utf8
"OK: giong-lien.mp3 $([math]::Round($now,2))s (phim $([math]::Round($t0,2))s)"
$rows
