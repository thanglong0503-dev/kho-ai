# dem-tieng.ps1 - dem so tieng (am tiet) loi doc theo cach doc tieng Viet va kiem nhip.
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File dem-tieng.ps1 -File data\<ngay>\storyboard\phim.json [-Rate 4.5]
# Dau vao: phim.json (canh[].dur, canh[].pages[].l) - loi doc = noi dung cac trang phu de.
# Hoac -Text "cau can dem" de dem nhanh mot cau.
# Ghi chu: file chi dung ky tu ASCII vi PowerShell 5.1 doc script khong BOM theo ANSI.
param([string]$File, [string]$Text, [double]$Rate = 4.5)
$ErrorActionPreference = 'Stop'

. (Join-Path $PSScriptRoot 'dem-tieng-ham.ps1')

if ($Text) { $n = Get-Syl $Text; "{0} tieng | {1:N1} giay o {2} tieng/giay" -f $n, ($n / $Rate), $Rate; return }
if (-not $File) { throw 'Can -File phim.json hoac -Text' }
$j = Get-Content -LiteralPath $File -Raw -Encoding UTF8 | ConvertFrom-Json
$tot = 0; $totDur = 0; $warn = 0
"{0,-6} {1,5} {2,6} {3,8} {4,6}  {5}" -f 'canh', 'dur', 'tieng', 'doc(s)', 'lap%', 'danh gia'
foreach ($c in $j.canh) {
  if (-not $c.pages) { "{0,-6} {1,5}  (khong co loi - bo qua)" -f $c.id, $c.dur; continue }
  $txt = ($c.pages | ForEach-Object { $_.l -join ' ' }) -join ' '
  $n = Get-Syl $txt; $sec = $n / $Rate; $fill = 100 * $sec / $c.dur
  $tot += $n; $totDur += $c.dur
  $msg = 'OK'
  if ($fill -gt 95) { $msg = 'QUA DAY: cat chu hoac them giay'; $warn++ }
  elseif ($fill -lt 65) { $msg = 'THUA: them y hoac bot giay'; $warn++ }
  # goi y moc t cho tung trang: bat dau 0.2 giay, moi trang noi tiep theo so tieng cua trang truoc
  $acc = 0.2; $sug = @(); foreach ($p in $c.pages) { $sug += ('{0:N1}' -f $acc); $acc += (Get-Syl ($p.l -join ' ')) / $Rate }
  "{0,-6} {1,5} {2,6} {3,8:N1} {4,6:N0}  {5} | t goi y: {6}" -f $c.id, $c.dur, $n, $sec, $fill, $msg, ($sug -join ', ')
}
# Hook = trang phu de dau tien cua canh dau (toi da 5 giay)
$first = $j.canh[0]
if ($first.pages -and $first.pages.Count -ge 1) {
  $hn = Get-Syl ($first.pages[0].l -join ' ')
  "Hook (trang dau canh {0}): {1} tieng, doc het {2:N1} giay o {3} tieng/giay ({4})" -f $first.id, $hn, ($hn / $Rate), $Rate, $(if ($hn / $Rate -le 5) { 'OK <= 5 giay' } else { 'QUA 5 GIAY' })
  if ($hn / $Rate -gt 5) { $warn++ }
}
"Tong loi: {0} tieng trong {1} giay canh co loi -> {2:N2} tieng/giay neu doc lien; canh bao: {3}" -f $tot, $totDur, ($tot / [math]::Max(1, $totDur)), $warn
