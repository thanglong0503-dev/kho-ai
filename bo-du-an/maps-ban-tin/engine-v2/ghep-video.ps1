# Ghep MP4 xuat tu Motion + giong doc lien (giong/giong-lien.mp3) thanh video hoan chinh. Khong can FFmpeg:
# dung bo dung video co san cua Windows 10/11 (Windows.Media.Editing) qua PowerShell 5.1.
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\ghep-video.ps1 -Day 2026-11-30 [-Video <mp4>] [-NhacVol 0]  (anh chot 01.12: tu clip sau 30.11 khong nhac nen, chi giong; can nhac thi them sau)
#  -Video   : MP4 tu Motion (mac dinh: file .mp4 moi nhat trong Downloads)
#  -NhacVol : am luong nhac nen trong MP4 (0..1), giong luon 1.0
# Ra: data/<ngay>/xuat/nhip-thi-truong-<ngay>.mp4 + xuat/kiem/*.png (khung kiem tra) + xuat/kiem.txt
param([Parameter(Mandatory)][string]$Day, [string]$Video = '', [double]$NhacVol = 0, [double[]]$Moc = @())
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Storage.StorageFolder, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Editing.MediaComposition, Windows.Media.Editing, ContentType = WindowsRuntime]
$null = [Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType = WindowsRuntime]
$ext = [System.WindowsRuntimeSystemExtensions].GetMethods()
$mOp = $ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$mPr = $ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperationWithProgress`2' } | Select-Object -First 1
$mAc = $ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' } | Select-Object -First 1
function Wait-Op($op, [Type]$t) { $k = $mOp.MakeGenericMethod($t).Invoke($null, @($op)); $k.Wait(-1) | Out-Null; $k.Result }
function Wait-Pr($op, [Type]$t, [Type]$p) { $k = $mPr.MakeGenericMethod($t, $p).Invoke($null, @($op)); $k.Wait(-1) | Out-Null; $k.Result }
function Wait-Ac($op) { $k = $mAc.Invoke($null, @($op)); $k.Wait(-1) | Out-Null }
# danh sach WinRT (IList) trong PS 5.1 khong goi .Add truc tiep duoc: goi qua ICollection<T>
function Add-Item2($list, $item, [Type]$t) { [Type]::GetType('System.Collections.Generic.ICollection`1').MakeGenericType($t).GetMethod('Add').Invoke($list, @($item)) | Out-Null }
function Get-File([string]$p) { Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($p)) ([Windows.Storage.StorageFile]) }

if (-not $Video) { $Video = (Get-ChildItem "$env:USERPROFILE\Downloads" -Filter *.mp4 | Sort-Object LastWriteTime -Descending | Select-Object -First 1).FullName }
$voice = Join-Path $root "data\$Day\giong\giong-lien.mp3"
# Chot chan: MP4 phai moi hon ban dung dua len Motion (film-v3/upload), neu khong la ban export cu
$dung = (Get-ChildItem (Join-Path $root "data\$Day\film-v3\upload") -File | Sort-Object LastWriteTime -Descending | Select-Object -First 1).LastWriteTime
$vt = (Get-Item -LiteralPath $Video).LastWriteTime
if ($vt -lt $dung) { throw "MP4 ($vt) cu hon ban dung ($dung): chua phai ban Export moi. Export lai tu Motion va bam Luu tep." }
$outDir = Join-Path $root "data\$Day\xuat"; $kiem = Join-Path $outDir 'kiem'
New-Item -ItemType Directory -Force $outDir, $kiem | Out-Null
"Video: $Video"; "Giong: $voice"

# 1. Dung composition: clip video (nhac nen giam) + giong lam rãnh am thanh nen
$comp = New-Object Windows.Media.Editing.MediaComposition
$vf = Get-File $Video
$clip = Wait-Op ([Windows.Media.Editing.MediaClip]::CreateFromFileAsync($vf)) ([Windows.Media.Editing.MediaClip])
$clip.Volume = $NhacVol
Add-Item2 $comp.Clips $clip ([Windows.Media.Editing.MediaClip])
$vo = Wait-Op ([Windows.Media.Editing.BackgroundAudioTrack]::CreateFromFileAsync((Get-File $voice))) ([Windows.Media.Editing.BackgroundAudioTrack])
$vo.Volume = 1.0; $vo.Delay = [TimeSpan]::Zero
Add-Item2 $comp.BackgroundAudioTracks $vo ([Windows.Media.Editing.BackgroundAudioTrack])
$vd = $clip.OriginalDuration.TotalSeconds; $ad = $vo.OriginalDuration.TotalSeconds
"Thoi luong: video {0:N2}s, giong {1:N2}s, lech {2:N2}s" -f $vd, $ad, ($vd - $ad)

# 2. Render: giu nguyen do phan giai, khung hinh/giay cua MP4 goc
$prof = Wait-Op ([Windows.Media.MediaProperties.MediaEncodingProfile]::CreateFromFileAsync($vf)) ([Windows.Media.MediaProperties.MediaEncodingProfile])
if (-not $prof.Audio) { $prof.Audio = [Windows.Media.MediaProperties.AudioEncodingProperties]::CreateAac(48000, 2, 192000) }
$prof.Video.Bitrate = [math]::Max($prof.Video.Bitrate, 8000000)   # 8 Mbps: du net cho 1080x1920, file ~70 MB/70 s
$name = "nhip-thi-truong-$Day.mp4"
$folder = Wait-Op ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($outDir)) ([Windows.Storage.StorageFolder])
$of = Wait-Op ($folder.CreateFileAsync($name, [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
$sw = [Diagnostics.Stopwatch]::StartNew()
$r = Wait-Pr ($comp.RenderToFileAsync($of, [Windows.Media.Editing.MediaTrimmingPreference]::Precise, $prof)) ([Windows.Media.Transcoding.TranscodeFailureReason]) ([double])
"Render: $r ($([math]::Round($sw.Elapsed.TotalSeconds))s) -> $($of.Path)"
if ("$r" -ne 'None') { throw "Render loi: $r" }

# 3. Kiem tra ban xuat: thoi luong, kich thuoc, am thanh, khung hinh tai cac moc
$c2 = New-Object Windows.Media.Editing.MediaComposition
$oc = Wait-Op ([Windows.Media.Editing.MediaClip]::CreateFromFileAsync($of)) ([Windows.Media.Editing.MediaClip])
Add-Item2 $c2.Clips $oc ([Windows.Media.Editing.MediaClip])
$p2 = Wait-Op ([Windows.Media.MediaProperties.MediaEncodingProfile]::CreateFromFileAsync($of)) ([Windows.Media.MediaProperties.MediaEncodingProfile])
$rep = @()
$rep += "File: $($of.Path)  ($([math]::Round((Get-Item $of.Path).Length / 1MB, 1)) MB)"
$rep += "Thoi luong: {0:N2}s (goc {1:N2}s)" -f $oc.OriginalDuration.TotalSeconds, $vd
$rep += "Hinh: {0}x{1}, {2} fps, {3} kbps" -f $p2.Video.Width, $p2.Video.Height, [math]::Round($p2.Video.FrameRate.Numerator / [math]::Max(1, $p2.Video.FrameRate.Denominator), 2), [math]::Round($p2.Video.Bitrate / 1000)
$rep += $(if ($p2.Audio) { "Tieng: {0} Hz, {1} kenh, {2} kbps" -f $p2.Audio.SampleRate, $p2.Audio.ChannelCount, [math]::Round($p2.Audio.Bitrate / 1000) } else { 'Tieng: KHONG CO - LOI' })
$err = 0
if ([math]::Abs($oc.OriginalDuration.TotalSeconds - $vd) -gt 0.2) { $rep += 'LOI: thoi luong ban xuat lech goc'; $err++ }
if ([math]::Abs($vd - $ad) -gt 0.3) { $rep += 'LOI: giong lech thoi luong phim > 0,3s'; $err++ }
if (-not $p2.Audio) { $err++ }
if (-not $Moc.Count) {
  # moc kiem: giua moi canh (tu film-v3/scenes.json)
  $t = 0; $Moc = @(); foreach ($s in (Get-Content (Join-Path $root "data\$Day\film-v3\scenes.json") -Raw -Encoding UTF8 | ConvertFrom-Json).scenes) { $Moc += [math]::Round($t + $s.dur * 0.6, 1); $t += $s.dur }
}
Get-ChildItem $kiem -Filter t*.jpg -ErrorAction SilentlyContinue | Remove-Item -Force
foreach ($m in $Moc) {
  $st = Wait-Op ($c2.GetThumbnailAsync([TimeSpan]::FromSeconds($m), 540, 960, [Windows.Media.Editing.VideoFramePrecision]::NearestFrame)) ([Windows.Graphics.Imaging.ImageStream])
  $png = Join-Path $kiem ("t{0:000.0}.jpg" -f $m)
  $net = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($st); $fs = [IO.File]::Create($png); $net.CopyTo($fs); $fs.Close(); $net.Close()
}
$rep += "Khung kiem: $($Moc.Count) anh trong $kiem"
# To kiem: ghep cac khung thanh mot anh (5 cot) de soat nhanh
Add-Type -AssemblyName System.Drawing
$fs = Get-ChildItem $kiem -Filter t*.jpg | Sort-Object Name; $cw = 270; $ch = 480; $cols = 5; $rows = [math]::Ceiling($fs.Count / $cols)
$bmp = New-Object Drawing.Bitmap ($cw * $cols), ($ch * [math]::Max(1, $rows)); $gr = [Drawing.Graphics]::FromImage($bmp); $gr.Clear([Drawing.Color]::Black); $i = 0
foreach ($f in $fs) { $im = [Drawing.Image]::FromFile($f.FullName); $x = ($i % $cols) * $cw; $y = [math]::Floor($i / $cols) * $ch; $gr.DrawImage($im, $x, $y, $cw, $ch); $gr.DrawString($f.BaseName, (New-Object Drawing.Font 'Arial', 14), [Drawing.Brushes]::Yellow, $x + 4, $y + 4); $im.Dispose(); $i++ }
$bmp.Save((Join-Path $outDir 'to-kiem.jpg'), [Drawing.Imaging.ImageFormat]::Jpeg); $gr.Dispose(); $bmp.Dispose()
$rep += "KET QUA: " + $(if ($err) { "$err loi" } else { 'DAT' })
$rep | Out-File (Join-Path $outDir 'kiem.txt') -Encoding utf8
$rep
