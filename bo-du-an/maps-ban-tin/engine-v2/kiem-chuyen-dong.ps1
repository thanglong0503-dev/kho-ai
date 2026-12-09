# Kiem "khung dung yen" TRUOC khi export (anh nhac 01.12.2026: boi canh dung im lau gay nham chan).
# Chup trang thu film-v3/test.html moi 0,25 s tung canh, do lech giua hai anh lien tiep (bo vung phu de karaoke vi chu doi mau lien tuc),
# bao quang lien tiep gan nhu khong doi > -NguongGiay (mac dinh 1,2 s).
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\kiem-chuyen-dong.ps1 -Day 2026-12-01 [-Buoc 0.25] [-NguongGiay 1.2]
param([Parameter(Mandatory)][string]$Day, [double]$Buoc = 0.25, [double]$NguongGiay = 1.2, [string[]]$Canh = @())
$ErrorActionPreference = 'Stop'; $Canh = @($Canh | ForEach-Object { $_ -split ',' } | Where-Object { $_ })
$root = Split-Path $PSScriptRoot
$f3 = Join-Path $root "data\$Day\film-v3"; $sh = Join-Path $f3 'shots\chuyen-dong'
New-Item -ItemType Directory -Force $sh | Out-Null; Get-ChildItem $sh -Filter *.png | Remove-Item -Force
$e = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$base = 'file:///' + ($f3 -replace '\\', '/' -replace ' ', '%20') + '/test.html'
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class KD {
  // lech trung binh 0..255 trong vung y0..y1 (bo phu de)
  public static double Diff(string a, string b, int y0, int y1) {
    using (var A = new Bitmap(a)) using (var B = new Bitmap(b)) {
      var r = new Rectangle(0, y0, Math.Min(A.Width, B.Width), Math.Min(y1, A.Height) - y0);
      var da = A.LockBits(r, ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb); var db = B.LockBits(r, ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
      int n = da.Stride * r.Height; byte[] x = new byte[n], y = new byte[n]; Marshal.Copy(da.Scan0, x, 0, n); Marshal.Copy(db.Scan0, y, 0, n); A.UnlockBits(da); B.UnlockBits(db);
      long s = 0; for (int i = 0; i < n; i++) s += Math.Abs(x[i] - y[i]); return (double)s / n;
    }
  }
}
'@
$sc = (Get-Content (Join-Path $f3 'scenes.json') -Raw -Encoding UTF8 | ConvertFrom-Json).scenes | Where-Object { $_.id -ne 'outro' }
if ($Canh.Count) { $sc = $sc | Where-Object { $Canh -contains $_.id } }
$ErrorActionPreference = 'Continue'
$rep = @(); $loi = 0
foreach ($s in $sc) {
  $files = @()
  for ($t = 0.0; $t -lt [double]$s.dur - 0.05; $t += $Buoc) {
    $h = '{0}-t{1}' -f $s.id, [math]::Round($t * 10); $pf = Join-Path $sh ("{0}-{1:000}.png" -f $s.id, [math]::Round($t * 100))
    & $e --headless --disable-gpu --allow-file-access-from-files --window-size=270,480 --force-device-scale-factor=1 --screenshot="$pf" "$base#$h" 2>$null | Out-Null
    $files += [pscustomobject]@{ t = $t; f = $pf }
  }
  Start-Sleep 1
  # vung so sanh: y 0..290 tren anh 480 (khung 1080x1920 -> 0..1160: logo, vung giua), bo phu de y >= 1180
  $run = 0.0; $maxRun = 0.0; $at = 0.0; $ds = @()
  for ($i = 1; $i -lt $files.Count; $i++) {
    if (-not (Test-Path $files[$i].f) -or -not (Test-Path $files[$i - 1].f)) { continue }
    $d = [KD]::Diff($files[$i - 1].f, $files[$i].f, 60, 292); $ds += $d
    if ($d -lt 0.35) { $run += $Buoc; if ($run -gt $maxRun) { $maxRun = $run; $at = $files[$i].t - $run } } else { $run = 0 }
  }
  $avg = if ($ds.Count) { ($ds | Measure-Object -Average).Average } else { 0 }
  $flag = if ($maxRun -gt $NguongGiay) { $loi++; "  LOI: dung yen {0:N2}s tu {1:N2}s" -f $maxRun, $at } else { '' }
  $rep += "{0}: {1:N1}s, chuyen dong TB {2:N2}, quang dung yen dai nhat {3:N2}s{4}" -f $s.id, [double]$s.dur, $avg, $maxRun, $flag
}
$rep += "KET QUA: $loi canh co quang dung yen > $NguongGiay s"
$rep | Out-File (Join-Path $f3 'kiem-chuyen-dong.txt') -Encoding utf8
$rep
