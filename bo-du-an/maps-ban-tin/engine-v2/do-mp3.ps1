# Do thoi luong MP3 (dem frame). Dung: .\do-mp3.ps1 -Dir <thu muc>  |  dot-source roi goi Get-Mp3Sec <file>
param([string]$Dir, [switch]$Lang)
# -Lang: in them cac quang lang trong tung file (de canh moc phu de outro theo giong that)
function Get-Mp3Frames([byte[]]$b) {
  # tra ve danh sach @{off;len;sec} cua tung frame am thanh (bo the ID3)
  $br1 = @(0,32,40,48,56,64,80,96,112,128,160,192,224,256,320); $br2 = @(0,8,16,24,32,40,48,56,64,80,96,112,128,144,160)
  $sr1 = @(44100,48000,32000); $sr2 = @(22050,24000,16000); $sr25 = @(11025,12000,8000)
  $i = 0; if ($b[0] -eq 0x49 -and $b[1] -eq 0x44) { $i = 10 + ($b[6] -shl 21) + ($b[7] -shl 14) + ($b[8] -shl 7) + $b[9] }
  $out = New-Object System.Collections.ArrayList
  while ($i + 4 -le $b.Length) {
    if ($b[$i] -ne 0xFF -or ($b[$i+1] -band 0xE0) -ne 0xE0) { $i++; continue }
    $ver = ($b[$i+1] -shr 3) -band 3; $bi = ($b[$i+2] -shr 4) -band 15; $si = ($b[$i+2] -shr 2) -band 3; $pad = ($b[$i+2] -shr 1) -band 1
    if ($bi -eq 0 -or $bi -eq 15 -or $si -eq 3 -or $ver -eq 1) { $i++; continue }
    if ($ver -eq 3) { $br = $br1[$bi]; $sr = $sr1[$si]; $spf = 1152; $len = [math]::Floor(144000 * $br / $sr) + $pad }
    else { $br = $br2[$bi]; $sr = $(if ($ver -eq 2) { $sr2[$si] } else { $sr25[$si] }); $spf = 576; $len = [math]::Floor(72000 * $br / $sr) + $pad }
    if ($i + $len -gt $b.Length) { break }
    [void]$out.Add(@{ off = $i; len = [int]$len; sec = $spf / $sr })
    $i += $len
  }
  return ,$out
}
function Get-Mp3Pauses([string]$file, [double]$Min = 0.15) {
  # quang lang: chuoi frame co part2_3_length < 400 bit (giong Vbee 128 kbps: khung co tieng ~2500-4000 bit). Tra ve "bat_dau-ket_thuc" (giay trong file)
  $b = [IO.File]::ReadAllBytes($file); $fr = Get-Mp3Frames $b; $runs = @(); $s = -1; $t = 0.0; $ts = 0.0
  foreach ($f in $fr) { $o = $f.off + 4; $bits = (([int]$b[$o+1] -band 0x7F) -shl 5) -bor ($b[$o+2] -shr 3)
    if ($bits -lt 400) { if ($s -lt 0) { $s = 1; $ts = $t } } else { if ($s -ge 0 -and $t - $ts -ge $Min) { $runs += '{0:N2}-{1:N2}' -f $ts, $t }; $s = -1 }
    $t += $f.sec }
  if ($s -ge 0) { $runs += '{0:N2}-het' -f $ts }
  return $runs
}
function Get-Mp3Sec([string]$file) { $s = 0.0; foreach ($f in (Get-Mp3Frames ([IO.File]::ReadAllBytes($file)))) { $s += $f.sec }; return $s }
if ($Dir) {
  foreach ($p in Get-ChildItem $Dir -Filter *.mp3 | Sort-Object Name) { "{0}`t{1:N2}s{2}" -f $p.Name, (Get-Mp3Sec $p.FullName), $(if ($Lang) { "`tlang: " + ((Get-Mp3Pauses $p.FullName) -join '  ') } else { '' }) }
}
