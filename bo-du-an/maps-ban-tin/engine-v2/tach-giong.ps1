# Tach MOT file giong Vbee (cac doan cach nhau bang khoang nghi dai, vd <break time=3s/>) thanh tung file 01.mp3, 02.mp3...
# Muc dich: Vbee xu ly ~2 phut/lan va phai lan luot -> tao 1 lan cho ca 8 doan thay vi 8 lan.
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\tach-giong.ps1 -In <file.mp3> -Out data\<ngay>\giong [-Ten 01,02,...] [-NghiToiThieu 1.5]
# Moi doan giu ~0,03 s lang dau va ~0,45 s lang cuoi nhu file Vbee rieng le (de cong thuc canh phim khong doi).
param([Parameter(Mandatory)][string]$In, [Parameter(Mandatory)][string]$Out, [string[]]$Ten = @(), [double]$NghiToiThieu = 1.5)
$ErrorActionPreference = 'Stop'
$Ten = @($Ten | ForEach-Object { $_ -split ',' } | Where-Object { $_ } | ForEach-Object { if ($_ -match '^\d+$') { '{0:00}' -f [int]$_ } else { $_ } })   # -File doi 01 thanh 1: dem lai 2 chu so
. (Join-Path $PSScriptRoot 'do-mp3.ps1')
$b = [IO.File]::ReadAllBytes($In); $fr = Get-Mp3Frames $b
# frame im lang: part2_3_length < 400 bit (xem Get-Mp3Pauses)
$sil = @($fr | ForEach-Object { $o = $_.off + 4; ((([int]$b[$o+1] -band 0x7F) -shl 5) -bor ($b[$o+2] -shr 3)) -lt 400 })
$fs = $fr[0].sec; $need = [math]::Ceiling($NghiToiThieu / $fs)
# cac quang lang dai (chi so frame)
$gaps = @(); $s = -1
for ($i = 0; $i -le $sil.Count; $i++) { $q = ($i -lt $sil.Count) -and $sil[$i]; if ($q) { if ($s -lt 0) { $s = $i } } else { if ($s -ge 0 -and $i - $s -ge $need) { $gaps += , @($s, $i) }; $s = -1 } }
# doan co tieng = giua cac quang lang dai (bo lang dau/cuoi file)
$segs = @(); $a = 0
foreach ($gp in $gaps) { if ($gp[0] -gt $a) { $segs += , @($a, $gp[0]) }; $a = $gp[1] }
if ($a -lt $fr.Count) { $segs += , @($a, $fr.Count) }
$segs = @($segs | Where-Object { ($_[1] - $_[0]) * $fs -gt 0.5 })
if ($Ten.Count -and $Ten.Count -ne $segs.Count) { Write-Warning "Tim thay $($segs.Count) doan, ten dua vao $($Ten.Count): kiem tra lai khoang nghi" }
New-Item -ItemType Directory -Force $Out | Out-Null
$lead = [math]::Round(0.03 / $fs); $tail = [math]::Round(0.45 / $fs)
for ($k = 0; $k -lt $segs.Count; $k++) {
  $st = [math]::Max(0, $segs[$k][0] - $lead); $en = [math]::Min($fr.Count, $segs[$k][1] + $tail)
  if ($k -eq 0 -and $st -eq 0 -and [Text.Encoding]::ASCII.GetString($b, $fr[0].off + 4, [math]::Min(40, $fr[0].len - 4)) -match 'Xing|Info') { $st = 1 }
  $ms = New-Object IO.MemoryStream; for ($i = $st; $i -lt $en; $i++) { $ms.Write($b, $fr[$i].off, $fr[$i].len) }
  $name = if ($k -lt $Ten.Count) { $Ten[$k] } else { '{0:00}' -f ($k + 1) }
  [IO.File]::WriteAllBytes((Join-Path $Out "$name.mp3"), $ms.ToArray())
  "{0}.mp3  {1:N2}s" -f $name, (($en - $st) * $fs)
}
