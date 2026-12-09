# Audit video hoan chinh: am thanh (do to, dinh, re, giong vao dung moc) + tung khung hinh (giat, khung lap, chop, lat trang phu de so voi giong).
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\audit-video.ps1 -Day 2026-11-30
# Doc: xuat/nhip-thi-truong-<ngay>.mp4, giong/moc.tsv, film-v3/scenes.json, film-v3/scene-*.js (moc trang)
# Ra: xuat/audit/audit.txt, xuat/audit/am-thanh.png (duong do to), xuat/audit/to-*.jpg (to khung 4 khung/giay), xuat/audit/khung/ (anh full khung loi)
param([Parameter(Mandatory)][string]$Day, [int]$FpsTo = 4)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$x = Join-Path $root "data\$Day\xuat"; $mp4 = Join-Path $x "nhip-thi-truong-$Day.mp4"
$ad = Join-Path $x 'audit'; $kd = Join-Path $ad 'khung'; New-Item -ItemType Directory -Force $ad, $kd | Out-Null
Get-ChildItem $ad -File | Remove-Item -Force; Get-ChildItem $kd -File | Remove-Item -Force

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.IO; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class AV {
  // RMS dBFS theo cua so winMs (tron kenh), dinh, so mau cham tran
  public static double[] Rms(string wav, int winMs, out int sr, out double peakDb, out long clip) {
    byte[] b = File.ReadAllBytes(wav); int p = 12; int fmt = 1, ch = 2, bits = 16; sr = 48000; int dataOff = -1, dataLen = 0;
    while (p + 8 <= b.Length) { string id = System.Text.Encoding.ASCII.GetString(b, p, 4); int len = BitConverter.ToInt32(b, p + 4);
      if (id == "fmt ") { fmt = BitConverter.ToInt16(b, p + 8); ch = BitConverter.ToInt16(b, p + 10); sr = BitConverter.ToInt32(b, p + 12); bits = BitConverter.ToInt16(b, p + 22); if (fmt == 0xFFFE) fmt = BitConverter.ToInt16(b, p + 32); }
      if (id == "data") { dataOff = p + 8; dataLen = Math.Min(len, b.Length - dataOff); break; } p += 8 + len + (len & 1); }
    int bps = bits / 8, frame = bps * ch; long n = dataLen / frame; int win = sr * winMs / 1000; int nw = (int)(n / win);
    double[] r = new double[nw]; double pk = 0; clip = 0;
    for (int w = 0; w < nw; w++) { double s = 0;
      for (int i = 0; i < win; i++) { long f = (long)w * win + i; double m = 0;
        for (int c = 0; c < ch; c++) { int o = dataOff + (int)(f * frame) + c * bps; double v;
          if (fmt == 3) v = BitConverter.ToSingle(b, o); else if (bits == 16) v = BitConverter.ToInt16(b, o) / 32768.0; else v = (BitConverter.ToInt32(b, o) >> 8) / 8388608.0;
          double a = Math.Abs(v); if (a > pk) pk = a; if (a >= 0.999) clip++; m += v; }
        m /= ch; s += m * m; }
      r[w] = 10 * Math.Log10(s / win + 1e-12); }
    peakDb = 20 * Math.Log10(pk + 1e-12); return r;
  }
  // Do lech trung binh (0..255) giua hai anh trong vung r
  public static double Diff(Bitmap a, Bitmap b, Rectangle r) {
    BitmapData da = a.LockBits(r, ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb), db = b.LockBits(r, ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
    int bytes = da.Stride * r.Height; byte[] x = new byte[bytes], y = new byte[bytes]; Marshal.Copy(da.Scan0, x, 0, bytes); Marshal.Copy(db.Scan0, y, 0, bytes);
    a.UnlockBits(da); b.UnlockBits(db); long s = 0; int cnt = 0;
    for (int row = 0; row < r.Height; row++) for (int i = 0; i < r.Width * 3; i++) { int k = row * da.Stride + i; s += Math.Abs(x[k] - y[k]); cnt++; }
    return (double)s / cnt;
  }
  public static double Luma(Bitmap a) { Rectangle r = new Rectangle(0, 0, a.Width, a.Height); BitmapData d = a.LockBits(r, ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
    int bytes = d.Stride * r.Height; byte[] x = new byte[bytes]; Marshal.Copy(d.Scan0, x, 0, bytes); a.UnlockBits(d); long s = 0; for (int i = 0; i < bytes; i++) s += x[i]; return (double)s / bytes; }
}
'@

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]; $null = [Windows.Storage.StorageFolder, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Editing.MediaComposition, Windows.Media.Editing, ContentType = WindowsRuntime]
$null = [Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType = WindowsRuntime]
$null = [Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType = WindowsRuntime]
$ext = [System.WindowsRuntimeSystemExtensions].GetMethods()
$mOp = $ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$mAP = $ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' } | Select-Object -First 1
function Wait-Op($op, [Type]$t) { $k = $mOp.MakeGenericMethod($t).Invoke($null, @($op)); $k.Wait(-1) | Out-Null; $k.Result }
function Wait-AP($op) { $k = $mAP.MakeGenericMethod([double]).Invoke($null, @($op)); $k.Wait(-1) | Out-Null }
function Get-File([string]$p) { Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($p)) ([Windows.Storage.StorageFile]) }
$rep = New-Object System.Collections.ArrayList; $err = 0; $warn = 0
function Add-Rep($s) { [void]$rep.Add($s); $s }

# ---- Moc tham chieu ----
$sc = (Get-Content (Join-Path $root "data\$Day\film-v3\scenes.json") -Raw -Encoding UTF8 | ConvertFrom-Json).scenes
$st = @{}; $t0 = 0.0; $cuts = @(); foreach ($s in $sc) { $st[$s.id] = $t0; if ($t0 -gt 0) { $cuts += $t0 }; $t0 += $s.dur }; $END = $t0
$pages = @()   # moc lat trang tuyet doi
foreach ($s in $sc) { if ($s.id -eq 'outro') { continue }
  $js = [IO.File]::ReadAllText((Join-Path $root "data\$Day\film-v3\scene-$($s.id).js"), [Text.Encoding]::UTF8)
  $k = 0; foreach ($m in [regex]::Matches($js, '"t":([0-9.]+),"l":\["([^"]*)"')) { if ($k -gt 0) { $pages += [pscustomobject]@{ id = $s.id; t = $st[$s.id] + [double]$m.Groups[1].Value; l = $m.Groups[2].Value } }; $k++ } }
$oj = [IO.File]::ReadAllText((Join-Path $root "data\$Day\film-v3\scene-outro.js"), [Text.Encoding]::UTF8)
$k = 0; foreach ($m in [regex]::Matches($oj, "W\.subs\(kit, \['([^']*)'[^\]]*\], ([0-9.]+), ([0-9.]+)\)")) { if ($k -gt 0) { $pages += [pscustomobject]@{ id = 'outro'; t = $st['outro'] + [double]$m.Groups[2].Value; l = $m.Groups[1].Value } }; $k++ }
$moc = @(Import-Csv (Join-Path $root "data\$Day\giong\moc.tsv") -Delimiter "`t" -Encoding UTF8)

# ---- 1. Am thanh ----
Add-Rep "== AM THANH =="
$wavName = 'am-thanh.wav'; $fold = Wait-Op ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($ad)) ([Windows.Storage.StorageFolder])
$wf = Wait-Op ($fold.CreateFileAsync($wavName, [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
$tc = New-Object Windows.Media.Transcoding.MediaTranscoder
$pr = Wait-Op ($tc.PrepareFileTranscodeAsync((Get-File $mp4), $wf, [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateWav([Windows.Media.MediaProperties.AudioEncodingQuality]::High))) ([Windows.Media.Transcoding.PrepareTranscodeResult])
if (-not $pr.CanTranscode) { throw "Khong tach duoc am thanh: $($pr.FailureReason)" }
Wait-AP ($pr.TranscodeAsync())
$sr = 0; $pk = 0.0; $clip = 0L; $W = 20
$r = [AV]::Rms((Join-Path $ad $wavName), $W, [ref]$sr, [ref]$pk, [ref]$clip)
$dt = $W / 1000.0
Add-Rep ("Dinh: {0:N1} dBFS; mau cham tran: {1}" -f $pk, $clip)
if ($clip -gt 0) { Add-Rep "LOI: am thanh bi re (cham tran $clip mau)"; $err++ } elseif ($pk -gt -1) { Add-Rep 'CANH BAO: dinh sat 0 dBFS'; $warn++ }
# vung giong / vung chi co nhac (theo moc.tsv)
$inV = New-Object bool[] $r.Length
foreach ($m in $moc) { $a = [int]([double]$m.bat_dau / $dt); $z = [int](([double]$m.ket_thuc - 0.45) / $dt); for ($i = [math]::Max(0, $a); $i -lt [math]::Min($r.Length, $z); $i++) { $inV[$i] = $true } }
$vo = @(); $mu = @(); for ($i = 0; $i -lt $r.Length; $i++) { if ($inV[$i]) { $vo += $r[$i] } elseif ($i * $dt -gt 0.3 -and $i * $dt -lt $END - 2) { $mu += $r[$i] } }
function Get-Pct($arr, $p) { $s = $arr | Sort-Object; $s[[int][math]::Floor(($s.Count - 1) * $p)] }
$vL = Get-Pct $vo 0.7; $mL = if ($mu.Count) { Get-Pct $mu 0.5 } else { -90 }
Add-Rep ("Giong (P70): {0:N1} dB; nhac luc khong co giong (trung vi): {1:N1} dB; chenh: {2:N1} dB" -f $vL, $mL, ($vL - $mL))
if ($vL - $mL -lt 12) { Add-Rep 'CANH BAO: nhac sat giong (< 12 dB), co the lan loi'; $warn++ }
if ($vL -lt -26) { Add-Rep 'CANH BAO: giong nho (P70 < -26 dBFS)'; $warn++ }
# mat tieng giua cau: > 0,8 s rat nho trong vung giong
$run = 0; for ($i = 0; $i -lt $r.Length; $i++) { if ($inV[$i] -and $r[$i] -lt -55) { $run++ } else { if ($run * $dt -gt 0.8) { Add-Rep ("LOI: mat tieng {0:N2}-{1:N2}s" -f (($i - $run) * $dt), ($i * $dt)); $err++ }; $run = 0 } }
# giong vao dung moc: diem nang luong vot len quanh moi bat_dau
foreach ($m in $moc) { $e0 = [double]$m.bat_dau; $a = [int](($e0 - 0.3) / $dt); $z = [int](($e0 + 0.6) / $dt); $base = $mL; $on = $null
  for ($i = [math]::Max(1, $a); $i -lt [math]::Min($r.Length, $z); $i++) { if ($r[$i] -gt $base + 10) { $on = $i * $dt; break } }
  if ($null -eq $on) { Add-Rep ("LOI: {0} khong thay giong vao quanh {1:N2}s" -f $m.canh, $e0); $err++ } else { $d = $on - $e0; $flag = if ([math]::Abs($d) -gt 0.25) { $warn++; '  CANH BAO lech' } else { '' }; Add-Rep ("  {0}: giong vao {1:N2}s (moc {2:N2}s, lech {3:+0.00;-0.00}s){4}" -f $m.canh, $on, $e0, $d, $flag) } }
# duong do to -> anh
Add-Type -AssemblyName System.Drawing
$gw = 1400; $gh = 300; $bm = New-Object Drawing.Bitmap $gw, $gh; $g = [Drawing.Graphics]::FromImage($bm); $g.Clear([Drawing.Color]::FromArgb(3, 41, 78))
foreach ($m in $moc) { $xa = [double]$m.bat_dau / $END * $gw; $xz = [double]$m.ket_thuc / $END * $gw; $g.FillRectangle((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(40, 245, 130, 32))), [float]$xa, 0, [float]($xz - $xa), $gh) }
foreach ($c in $cuts) { $g.DrawLine([Drawing.Pens]::Gray, [float]($c / $END * $gw), 0, [float]($c / $END * $gw), $gh) }
$pen = New-Object Drawing.Pen ([Drawing.Color]::White), 1
for ($i = 1; $i -lt $r.Length; $i++) { $y1 = $gh * (1 - ($r[$i - 1] + 60) / 60); $y2 = $gh * (1 - ($r[$i] + 60) / 60); $g.DrawLine($pen, [float](($i - 1) * $dt / $END * $gw), [float]$y1, [float]($i * $dt / $END * $gw), [float]$y2) }
$g.DrawString('cam = vung giong (moc.tsv), xam = cat canh; truc doc -60..0 dBFS', (New-Object Drawing.Font 'Arial', 11), [Drawing.Brushes]::Yellow, 6, 6)
$bm.Save((Join-Path $ad 'am-thanh.png')); $g.Dispose(); $bm.Dispose()
Remove-Item (Join-Path $ad $wavName) -Force

# ---- 2. Tung khung hinh ----
Add-Rep ''; Add-Rep "== HINH (tung khung) =="
$comp = New-Object Windows.Media.Editing.MediaComposition
$clip2 = Wait-Op ([Windows.Media.Editing.MediaClip]::CreateFromFileAsync((Get-File $mp4))) ([Windows.Media.Editing.MediaClip])
[Type]::GetType('System.Collections.Generic.ICollection`1').MakeGenericType([Windows.Media.Editing.MediaClip]).GetMethod('Add').Invoke($comp.Clips, @($clip2)) | Out-Null
$fps = 30; $N = [int][math]::Floor($clip2.OriginalDuration.TotalSeconds * $fps)
$tw = 108; $th = 192   # 1/10 khung
function Get-Frame([double]$t, [int]$w, [int]$h) { $s = Wait-Op ($comp.GetThumbnailAsync([TimeSpan]::FromSeconds($t), $w, $h, [Windows.Media.Editing.VideoFramePrecision]::NearestFrame)) ([Windows.Graphics.Imaging.ImageStream]); $n = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($s); $im = New-Object Drawing.Bitmap ([Drawing.Image]::FromStream($n)); $n.Close(); $im }
$full = New-Object Drawing.Rectangle 0, 0, $tw, $th
$midR = New-Object Drawing.Rectangle 0, ([int](300 / 10)), $tw, ([int](820 / 10))   # vung hinh y 300-1120 (bo phu de)
$subR = New-Object Drawing.Rectangle 6, ([int](1150 / 10)), ($tw - 18), ([int](190 / 10))   # dai phu de y 1150-1340
$d = New-Object double[] $N; $ds = New-Object double[] $N; $dm = New-Object double[] $N; $lu = New-Object double[] $N
$sw = [Diagnostics.Stopwatch]::StartNew(); $prev = $null; $keep = @{}
$step = [int]($fps / $FpsTo); $N = $N - 1   # bo khung chot (sat cuoi file, WinRT hay loi)
# KHONG dung GetThumbnailsAsync (lay ca lo): no chi lay mau ~15 hinh/giay, tra ve khung trung -> bao nham "khung lap".
# Lay tung khung (NearestFrame), gui song song 60 yeu cau mot dot: ~6 khung/giay may.
# Luu y: PowerShell khong phan biet hoa thuong - khong dat bien $n (trung $N).
$gen = $mOp.MakeGenericMethod([Windows.Graphics.Imaging.ImageStream]); $LO = 60
for ($a = 0; $a -lt $N; $a += $LO) {
  $z = [math]::Min($N, $a + $LO); $tasks = @()
  for ($i = $a; $i -lt $z; $i++) { $tasks += $gen.Invoke($null, @($comp.GetThumbnailAsync([TimeSpan]::FromSeconds(($i + 0.5) / $fps), $tw, $th, [Windows.Media.Editing.VideoFramePrecision]::NearestFrame))) }
  try { [Threading.Tasks.Task]::WaitAll([Threading.Tasks.Task[]]$tasks) } catch { }
  for ($i = $a; $i -lt $z; $i++) {
    try {
      $strm = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($tasks[$i - $a].Result); $f = New-Object Drawing.Bitmap ([Drawing.Image]::FromStream($strm)); $strm.Close()
    } catch { Add-Rep ("  CANH BAO: khong lay duoc khung {0} ({1:N2}s)" -f $i, ($i / $fps)); $warn++; continue }
    $lu[$i] = [AV]::Luma($f)
    if ($prev) { $d[$i] = [AV]::Diff($prev, $f, $full); $ds[$i] = [AV]::Diff($prev, $f, $subR); $dm[$i] = [AV]::Diff($prev, $f, $midR); $prev.Dispose() }
    if ($i % $step -eq 0) { $keep[$i] = New-Object Drawing.Bitmap $f }
    $prev = $f
  }
}
$prev.Dispose()
Add-Rep ("Da chup {0} khung ({1:N0}s); kich thuoc goc {2}x{3}" -f $N, $sw.Elapsed.TotalSeconds, 1080, 1920)
# phan loai
$isCut = New-Object bool[] $N; foreach ($c in $cuts) { $ci = [int][math]::Round($c * $fps); for ($j = $ci - 3; $j -le $ci + 12; $j++) { if ($j -ge 0 -and $j -lt $N) { $isCut[$j] = $true } } }
$med = ($d | Where-Object { $_ -gt 0 } | Sort-Object)[[int](($d | Where-Object { $_ -gt 0 }).Count / 2)]
$jumps = @(); for ($i = 2; $i -lt $N - 1; $i++) { if (-not $isCut[$i] -and $d[$i] -gt 12 -and $d[$i] -gt 4 * [math]::Max($d[$i - 1], $d[$i + 1]) ) { $jumps += $i } }
$dups = @(); for ($i = 2; $i -lt $N - 1; $i++) { if ($d[$i] -lt 0.05 -and $d[$i - 1] -gt 1.5 -and $d[$i + 1] -gt 1.5) { $dups += $i } }
$flash = @(); for ($i = 2; $i -lt $N - 2; $i++) { if ([math]::Abs($lu[$i] - $lu[$i - 1]) -gt 25 -and [math]::Abs($lu[$i + 1] - $lu[$i]) -gt 25) { $flash += $i } }
$black = @(); for ($i = 0; $i -lt $N; $i++) { if ($lu[$i] -lt 8) { $black += $i } }
Add-Rep ("Do lech khung trung vi: {0:N2}; khung giat ngoai diem cat: {1}; khung lap giua chuyen dong: {2}; chop sang/toi: {3}; khung den: {4}" -f $med, $jumps.Count, $dups.Count, $flash.Count, $black.Count)
foreach ($i in ($jumps + $flash | Select-Object -Unique | Select-Object -First 15)) { Add-Rep ("  CANH BAO giat/chop tai {0:N2}s (khung {1}, lech {2:N1})" -f ($i / $fps), $i, $d[$i]); $warn++
  $im = Get-Frame (($i + 0.5) / $fps) 540 960; $im.Save((Join-Path $kd ("giat-{0:000.00}.jpg" -f ($i / $fps))), [Drawing.Imaging.ImageFormat]::Jpeg); $im.Dispose() }
# so do tung khung (de tra cuu): khung, giay, lech toan khung, lech dai phu de, do sang, nhan
$csv = @("khung`tgiay`tlech`tlech_phude`tsang`tnhan"); for ($i = 0; $i -lt $N; $i++) { $tag = @(); if ($jumps -contains $i) { $tag += 'giat' }; if ($dups -contains $i) { $tag += 'lap' }; if ($isCut[$i]) { $tag += 'cat' }; $csv += ("{0}`t{1:N3}`t{2:N2}`t{3:N2}`t{4:N1}`t{5}" -f $i, ($i / $fps), $d[$i], $ds[$i], $lu[$i], ($tag -join ',')) }
$csv | Out-File (Join-Path $ad 'tung-khung.tsv') -Encoding utf8
# khung lap: gom theo canh
if ($dups.Count) { $byS = @{}; foreach ($i in $dups) { $tt = $i / $fps; $sid = ($sc | Where-Object { $tt -ge $st[$_.id] -and $tt -lt $st[$_.id] + $_.dur } | Select-Object -First 1).id; $byS[$sid] = 1 + [int]$byS[$sid] }; Add-Rep ("  Khung lap theo canh: " + (($byS.GetEnumerator() | Sort-Object Name | ForEach-Object { "$($_.Name)=$($_.Value)" }) -join ', ')) }
if ($dups.Count -gt 6) { Add-Rep "  CANH BAO: nhieu khung lap giua chuyen dong ($($dups.Count)) - co the khung bi rot khi xuat"; $warn++ }
if ($black.Count) { Add-Rep "  LOI: co $($black.Count) khung den"; $err++ }
# an tuong giay 0: khung dau khong duoc chi co nen (do tuong phan vung giua y 230-560 tren 960)
if ($keep.ContainsKey(0)) { $b0 = $keep[0]; $v = @(); for ($y = [int]($th * 0.24); $y -lt [int]($th * 0.58); $y += 2) { for ($xx = 4; $xx -lt $tw - 4; $xx += 2) { $v += $b0.GetPixel($xx, $y).GetBrightness() } }
  $m0 = ($v | Measure-Object -Average).Average; $sd0 = [math]::Sqrt((($v | ForEach-Object { ($_ - $m0) * ($_ - $m0) }) | Measure-Object -Average).Average)
  if ($sd0 -lt 0.12) { Add-Rep ("LOI: khung 0 gan nhu chi co nen (tuong phan {0:N3}) - nguoi luot qua truoc khi thay noi dung" -f $sd0); $err++ } else { Add-Rep ("Khung 0: co noi dung (tuong phan {0:N3})" -f $sd0) } }
# khung dung yen (anh chot 01.12.2026): quang lien tiep lech toan khung < 0,08 dai hon 1,2 s (ngoai outro)
$runS = 0; $tOut = $st['outro']; for ($i = 1; $i -lt $N; $i++) { if ($dm[$i] -lt 0.08 -and ($i / $fps) -lt $tOut) { $runS++ } else { if ($runS / $fps -gt 1.2) { Add-Rep ("  CANH BAO: dung yen {0:N2}s tu {1:N2}s" -f ($runS / $fps), (($i - $runS) / $fps)); $warn++ }; $runS = 0 } }
# lat trang phu de: tim dinh lech dai phu de quanh moi moc trang
Add-Rep ''; Add-Rep "== PHU DE so voi GIONG (moc lat trang) =="
foreach ($p in $pages) { $ci = [int][math]::Round($p.t * $fps); $best = -1; $bv = 0
  for ($j = $ci - 15; $j -le $ci + 15; $j++) { if ($j -gt 0 -and $j -lt $N -and $ds[$j] -gt $bv) { $bv = $ds[$j]; $best = $j } }
  $tf = $best / $fps; $dl = $tf - $p.t; $flag = if ($bv -lt 6) { $warn++; '  CANH BAO: khong thay lat trang ro' } elseif ([math]::Abs($dl) -gt 0.1) { $warn++; '  CANH BAO lech' } else { '' }
  Add-Rep ("  {0} {1,6:N2}s '{2}': lat o {3:N2}s (lech {4:+0.00;-0.00}){5}" -f $p.id, $p.t, $p.l, $tf, $dl, $flag) }
# moc lat trang so voi quang lang giong (giong phai nghi truoc khi trang moi hien)
# ---- 3. To khung de soat bang mat ----
$cols = 10; $per = 60; $keys = @($keep.Keys | Sort-Object); $sheet = 0
for ($a = 0; $a -lt $keys.Count; $a += $per) {
  $sub = $keys[$a..([math]::Min($keys.Count, $a + $per) - 1)]; $rows = [math]::Ceiling($sub.Count / $cols)
  $bm = New-Object Drawing.Bitmap ([int]($tw * 1.5 * $cols)), ([int]($th * 1.5 * $rows)); $g = [Drawing.Graphics]::FromImage($bm); $g.Clear([Drawing.Color]::Black); $q = 0
  foreach ($i in $sub) { $xx = ($q % $cols) * $tw * 1.5; $yy = [math]::Floor($q / $cols) * $th * 1.5; $g.DrawImage($keep[$i], [float]$xx, [float]$yy, [float]($tw * 1.5), [float]($th * 1.5)); $g.DrawString(('{0:N2}' -f ($i / $fps)), (New-Object Drawing.Font 'Arial', 9), [Drawing.Brushes]::Yellow, [float]($xx + 2), [float]($yy + 2)); $q++ }
  $sheet++; $bm.Save((Join-Path $ad ("to-{0:00}.jpg" -f $sheet)), [Drawing.Imaging.ImageFormat]::Jpeg); $g.Dispose(); $bm.Dispose() }
foreach ($b in $keep.Values) { $b.Dispose() }
Add-Rep ''; Add-Rep "To khung: $sheet to (4 khung/giay) trong $ad"
Add-Rep ("KET QUA: {0} loi, {1} canh bao" -f $err, $warn)
$rep | Out-File (Join-Path $ad 'audit.txt') -Encoding utf8
