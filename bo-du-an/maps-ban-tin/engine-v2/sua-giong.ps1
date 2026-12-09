# Rut quang nghi trong giong Vbee cho het "khung" (anh phan hoi 02.12.2026: Vbee 1.33x doc nhanh hon nhung KHONG rut quang nghi
# -> cau ngan, nghi dai 0,4 s, nghe giat). Lam tren PCM (giai ma bang Windows), noi bang crossfade 10 ms, ma hoa lai MP3 44,1 kHz mono.
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\sua-giong.ps1 -Day 2026-12-02 [-Phay 0.2] [-Cham 0.3] [-Duoi 0.25]
# Doc: data/<ngay>/giong/goc-vbee/NN.mp3 (lan dau tu sao luu tu giong/NN.mp3), loi-vbee.txt (dau cau tung doan, de biet nghi phay hay cham)
# Ra:  giong/NN.mp3 + giong/NN.mp3.lang.tsv (quang lang do tu PCM: "a<TAB>b", "dau<TAB>x" = bat dau tieng, "het<TAB>x" = het tieng) cho dung-phim-storyboard.ps1
#      outro.mp3 chi ma hoa lai (khong cat) de cung dinh dang khi ghep.
# -ChiDo (anh chot 02.12.2026 sau khi nghe ban rut nghi: "giong nhanh qua, giong nhu clip cu ok"): GIU NGUYEN giong Vbee goc (chep tu goc-vbee/),
#   chi do quang lang tu PCM ghi .lang.tsv de chu cam karaoke chay khop nhip doc. Day la CACH MAC DINH tu 02.12.2026.
param([Parameter(Mandatory)][string]$Day, [double]$Phay = 0.2, [double]$Cham = 0.3, [double]$Dau = 0.05, [double]$Duoi = 0.25, [switch]$ChiDo)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
. (Join-Path $PSScriptRoot 'am-thanh-lib.ps1'); . (Join-Path $PSScriptRoot 'do-mp3.ps1')
$g = Join-Path $root "data\$Day\giong"; $bk = Join-Path $g 'goc-vbee'; New-Item -ItemType Directory -Force $bk | Out-Null
$tmp = Join-Path $env:TEMP "sua-giong-$Day"; New-Item -ItemType Directory -Force $tmp | Out-Null
# Loi tung doan
$txt = [IO.File]::ReadAllText((Join-Path $root "data\$Day\loi-vbee.txt"), [Text.Encoding]::UTF8)
$seg = @{}; foreach ($m in [regex]::Matches($txt, '(?s)=== (\d+) ===\s*(.*?)(?=\r?\n=== |\s*$)')) { $seg[$m.Groups[1].Value] = $m.Groups[2].Value.Trim() }
$inv = [Globalization.CultureInfo]::InvariantCulture
foreach ($f in Get-ChildItem $g -Filter '*.mp3' | Where-Object { $_.BaseName -match '^\d+$|^outro$' } | Sort-Object Name) {
  $n = $f.BaseName; $src = Join-Path $bk $f.Name
  if (-not (Test-Path $src)) { Copy-Item $f.FullName $src }
  $w = Join-Path $tmp "$n.wav"; Convert-Audio $src $w wav; $p = [Pcm]::Read($w)
  $d0 = $p.S.Length / $p.Sr
  if ($ChiDo) { Copy-Item $src $f.FullName -Force; if ($n -eq 'outro') { "outro: giu nguyen giong goc"; continue } }
  if ($n -eq 'outro') {
    Convert-Audio $w $f.FullName mp3; "{0}: chi ma hoa lai {1:N2}s -> {2:N2}s" -f $n, $d0, (Get-Mp3Sec $f.FullName); continue
  }
  # nguong lang: muc noi (P80) - 32 dB
  $e = $p.Env(10); $s = $e | Sort-Object; $thr = $s[[int]($s.Count * 0.8)] - 32
  $sil = $p.Silences(10, $thr, 0.1)
  $runs = @(); for ($i = 0; $i -lt $sil.Count; $i += 2) { $runs += , @($sil[$i], $sil[$i + 1]) }
  $lead = if ($runs.Count -and $runs[0][0] -lt 0.02) { $runs[0][1] } else { 0.0 }
  $tail = if ($runs.Count -and $runs[-1][1] -gt $d0 - 0.02) { $runs[-1][0] } else { $d0 }
  $inner = @($runs | Where-Object { $_[0] -ge 0.02 -and $_[1] -le $d0 - 0.02 -and ($_[1] - $_[0]) -ge 0.15 })
  # dau cau trong doan (tru dau cuoi): phay/cham
  $marks = @([regex]::Matches(($seg[$n] -replace '[.?!]\s*$', ''), '[,;:.?!](?=\s)') | ForEach-Object { $_.Value })
  $tg = @(); $ok = $marks.Count -eq $inner.Count
  for ($i = 0; $i -lt $inner.Count; $i++) { $tg += $(if ($ok) { if ($marks[$i] -eq ',') { $Phay } else { $Cham } } else { ($Phay + $Cham) / 2 }) }
  if (-not $ok) { Write-Warning "$n : $($marks.Count) dau cau, $($inner.Count) quang lang -> rut deu $((($Phay + $Cham) / 2))s" }
  # cat tu cuoi ve dau de vi tri phia truoc khong doi
  if (-not $ChiDo) {
  $p.Cut($tail + $Duoi, $d0, 0.01)
  for ($i = $inner.Count - 1; $i -ge 0; $i--) { $a = $inner[$i][0]; $b = $inner[$i][1]; $L = $b - $a; if ($L -gt $tg[$i] + 0.02) { $p.Cut($a + $tg[$i] / 2, $b - $tg[$i] / 2, 0.01) } }
  if ($lead -gt $Dau) { $p.Cut(0, $lead - $Dau, 0.005) }
  $w2 = Join-Path $tmp "$n-moi.wav"; $p.Write($w2); Convert-Audio $w2 $f.FullName mp3
  }
  # do lai tu PCM cua file MP3 moi (gom ca do tre bo ma hoa)
  $w3 = Join-Path $tmp "$n-kiem.wav"; Convert-Audio $f.FullName $w3 wav; $q = [Pcm]::Read($w3); $d1 = $q.S.Length / $q.Sr
  $e = $q.Env(10); $s = $e | Sort-Object; $thr = $s[[int]($s.Count * 0.8)] - 32
  $sil = $q.Silences(10, $thr, 0.1); $rows = @(); $hd = 0.0; $ht = $d1; $pz = @()
  for ($i = 0; $i -lt $sil.Count; $i += 2) { $a = $sil[$i]; $b = $sil[$i + 1]
    if ($a -lt 0.02) { $hd = $b } elseif ($b -gt $d1 - 0.05) { $ht = $a } elseif ($b - $a -ge 0.12) { $rows += ("{0}`t{1}" -f $a.ToString('0.00', $inv), $b.ToString('0.00', $inv)); $pz += '{0:N2}' -f ($b - $a) } }
  $rows = @("dau`t" + $hd.ToString('0.00', $inv)) + $rows + @("het`t" + $ht.ToString('0.00', $inv))
  [IO.File]::WriteAllLines("$($f.FullName).lang.tsv", [string[]]$rows)
  "{0}: {1:N2}s -> {2:N2}s | nghi cu: {3} | nghi moi: {4}" -f $n, $d0, (Get-Mp3Sec $f.FullName), (($inner | ForEach-Object { '{0:N2}' -f ($_[1] - $_[0]) }) -join ' '), ($pz -join ' ')
}
Remove-Item $tmp -Recurse -Force
