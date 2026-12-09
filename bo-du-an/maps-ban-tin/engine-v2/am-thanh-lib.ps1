# Thu vien am thanh khong can FFmpeg: giai ma MP3/MP4 -> WAV, ma hoa WAV -> MP3 (Windows Media Transcoder), doc/ghi PCM 16 bit.
# Dot-source: . engine-v2\am-thanh-lib.ps1
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]; $null = [Windows.Storage.StorageFolder, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType = WindowsRuntime]
$null = [Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime]
$script:extM = [System.WindowsRuntimeSystemExtensions].GetMethods()
$script:mOpA = $script:extM | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$script:mAPA = $script:extM | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' } | Select-Object -First 1
function Wait-OpA($op, [Type]$t) { $k = $script:mOpA.MakeGenericMethod($t).Invoke($null, @($op)); $k.Wait(-1) | Out-Null; $k.Result }
function Convert-Audio([string]$in, [string]$out, [string]$kind = 'wav') {
  # kind: wav | mp3. File dich bi ghi de.
  $inF = Wait-OpA ([Windows.Storage.StorageFile]::GetFileFromPathAsync($in)) ([Windows.Storage.StorageFile])
  $dir = Wait-OpA ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync((Split-Path $out))) ([Windows.Storage.StorageFolder])
  $outF = Wait-OpA ($dir.CreateFileAsync((Split-Path $out -Leaf), [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
  $q = [Windows.Media.MediaProperties.AudioEncodingQuality]::High
  $prof = if ($kind -eq 'mp3') { [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3($q) } else { [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateWav($q) }
  if ($kind -eq 'mp3') { $prof.Audio.Bitrate = 128000; $prof.Audio.SampleRate = 44100; $prof.Audio.ChannelCount = 1 }
  $tc = New-Object Windows.Media.Transcoding.MediaTranscoder
  $pr = Wait-OpA ($tc.PrepareFileTranscodeAsync($inF, $outF, $prof)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
  if (-not $pr.CanTranscode) { throw "Khong chuyen duoc $in -> $kind : $($pr.FailureReason)" }
  $k = $script:mAPA.MakeGenericMethod([double]).Invoke($null, @($pr.TranscodeAsync())); $k.Wait(-1) | Out-Null
}
if (-not ('Pcm' -as [type])) {
Add-Type -TypeDefinition @'
using System; using System.IO; using System.Collections.Generic;
public class Pcm {
  public int Sr; public float[] S;   // mono, -1..1
  public static Pcm Read(string wav) {
    byte[] b = File.ReadAllBytes(wav); int p = 12, fmt = 1, ch = 2, bits = 16, sr = 44100, off = -1, len = 0;
    while (p + 8 <= b.Length) { string id = System.Text.Encoding.ASCII.GetString(b, p, 4); int l = BitConverter.ToInt32(b, p + 4);
      if (id == "fmt ") { fmt = BitConverter.ToInt16(b, p + 8); ch = BitConverter.ToInt16(b, p + 10); sr = BitConverter.ToInt32(b, p + 12); bits = BitConverter.ToInt16(b, p + 22); if (fmt == 0xFFFE) fmt = BitConverter.ToInt16(b, p + 32); }
      if (id == "data") { off = p + 8; len = Math.Min(l, b.Length - off); break; } p += 8 + l + (l & 1); }
    int bps = bits / 8, fr = bps * ch; int n = len / fr; var x = new Pcm(); x.Sr = sr; x.S = new float[n];
    for (int i = 0; i < n; i++) { double m = 0; for (int c = 0; c < ch; c++) { int o = off + i * fr + c * bps;
        m += fmt == 3 ? BitConverter.ToSingle(b, o) : (bits == 16 ? BitConverter.ToInt16(b, o) / 32768.0 : (BitConverter.ToInt32(b, o) >> 8) / 8388608.0); }
      x.S[i] = (float)(m / ch); }
    return x;
  }
  public void Write(string wav) {
    using (var w = new BinaryWriter(File.Create(wav))) { int n = S.Length;
      w.Write(System.Text.Encoding.ASCII.GetBytes("RIFF")); w.Write(36 + n * 2); w.Write(System.Text.Encoding.ASCII.GetBytes("WAVEfmt ")); w.Write(16); w.Write((short)1); w.Write((short)1); w.Write(Sr); w.Write(Sr * 2); w.Write((short)2); w.Write((short)16);
      w.Write(System.Text.Encoding.ASCII.GetBytes("data")); w.Write(n * 2);
      for (int i = 0; i < n; i++) { double v = Math.Max(-1, Math.Min(1, S[i])); w.Write((short)Math.Round(v * 32767)); } }
  }
  // RMS dB theo cua so ms
  public double[] Env(int ms) { int win = Sr * ms / 1000, nw = S.Length / win; var r = new double[nw];
    for (int k = 0; k < nw; k++) { double s = 0; for (int i = 0; i < win; i++) { double v = S[k * win + i]; s += v * v; } r[k] = 10 * Math.Log10(s / win + 1e-12); } return r; }
  // Cac quang lang (giay) >= minS, nguong thr dB. Tra ve [bat_dau, ket_thuc] xen ke.
  public double[] Silences(int ms, double thr, double minS) { var e = Env(ms); var o = new List<double>(); int s = -1;
    for (int k = 0; k <= e.Length; k++) { bool q = k < e.Length && e[k] < thr;
      if (q) { if (s < 0) s = k; } else { if (s >= 0 && (k - s) * ms / 1000.0 >= minS) { o.Add(s * ms / 1000.0); o.Add(k * ms / 1000.0); } s = -1; } }
    return o.ToArray(); }
  // Cat bo doan [a,b) giay, noi hai ben bang crossfade cf giay
  public void Cut(double a, double b, double cf) { int ia = (int)(a * Sr), ib = (int)(b * Sr), c = (int)(cf * Sr);
    ia = Math.Max(c, ia); ib = Math.Min(S.Length - c, ib); if (ib <= ia) return;
    var o = new float[S.Length - (ib - ia)]; Array.Copy(S, 0, o, 0, ia - c);
    for (int i = 0; i < c; i++) { double g = (i + 0.5) / c; o[ia - c + i] = (float)(S[ia - c + i] * (1 - g) + S[ib - c + i] * g); }
    Array.Copy(S, ib, o, ia, S.Length - ib); S = o; }
  public double Peak() { double p = 0; foreach (var v in S) p = Math.Max(p, Math.Abs(v)); return p; }
  // Diem dot bien: chenh lech mau ke nhau > d (dau hieu tieng tach/click)
  public int[] Clicks(double d) { var o = new List<int>(); for (int i = 1; i < S.Length; i++) if (Math.Abs(S[i] - S[i - 1]) > d) { o.Add(i); i += Sr / 50; } return o.ToArray(); }
}
'@
}
