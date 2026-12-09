# Ham dem tieng (am tiet) theo cach doc tieng Viet - dung chung cho dem-tieng.ps1 va engine-v2\kiem-nhip.ps1
function Get-GroupSyl([int]$g, [bool]$lead) {
  if ($g -eq 0) { return 0 }
  $h = [math]::Floor($g / 100); $t = [math]::Floor(($g % 100) / 10); $u = $g % 10; $n = 0
  if ($h -gt 0 -or -not $lead) { $n += 2 }            # "X tram" / "khong tram"
  if ($t -ge 2) { $n += 2 } elseif ($t -eq 1) { $n += 1 } elseif ($u -gt 0 -and ($h -gt 0 -or -not $lead)) { $n += 1 }  # "Y muoi" / "muoi" / "linh"
  if ($u -gt 0) { $n += 1 }
  return $n
}
function Get-IntSyl([string]$digits) {
  $digits = $digits.TrimStart('0'); if ($digits -eq '') { return 1 }
  $groups = @(); while ($digits.Length -gt 3) { $groups = ,($digits.Substring($digits.Length - 3)) + $groups; $digits = $digits.Substring(0, $digits.Length - 3) }
  $groups = ,$digits + $groups
  $n = 0; for ($i = 0; $i -lt $groups.Count; $i++) {
    $g = [int]$groups[$i]; $n += Get-GroupSyl $g ($i -eq 0)
    if ($g -gt 0 -and $i -lt $groups.Count - 1) { $n += 1 }   # nghin / trieu / ty
  }
  return $n
}
function Get-TokenSyl([string]$w) {
  $w = $w.Trim(",;:!?()""'".ToCharArray())
  if ($w -eq '') { return 0 }
  # ngay dd.MM hoac dd.MM.yyyy -> "<so> thang <so> [nam <so>]"
  if ($w -match '^(\d{1,2})\.(\d{1,2})(\.(\d{4}))?\.?$') {
    $n = (Get-IntSyl $matches[1]) + 1 + (Get-IntSyl $matches[2]); if ($matches[4]) { $n += 1 + (Get-IntSyl $matches[4]) }; return $n
  }
  # so kieu Viet: 6.590,5 ; 57,77 ; 35% ; Q2/2026
  if ($w -match '^Q(\d)/(\d{4})$') { return 2 + 1 + (Get-IntSyl $matches[2]) }   # "quy hai nam ..."
  if ($w -match '^(\d[\d\.]*)(,(\d+))?(%?)$') {
    $n = Get-IntSyl ($matches[1] -replace '\.', '')
    if ($matches[3]) { $n += 1 + (Get-IntSyl $matches[3]) }   # "phay ..."
    if ($matches[4]) { $n += 2 }                              # "phan tram"
    return $n
  }
  if ($w -match '\d') { return [math]::Max(1, ($w -replace '\D', '').Length) }
  # chu viet tat in hoa (USTR, VN30, FED) -> moi chu mot tieng
  if ($w -cmatch '^[A-Z]{2,6}$') { return $w.Length }
  if ($w -match '-') { return ($w.Split('-') | ForEach-Object { Get-TokenSyl $_ } | Measure-Object -Sum).Sum }
  # tu Latin khong dau dai (Index, Investing) -> 2 tieng
  if ($w -match '^[A-Za-z]{5,}$') { return 2 }
  return 1
}
function Get-Syl([string]$s) {
  $n = 0; foreach ($w in ($s -split '\s+')) { $n += Get-TokenSyl $w }; return $n
}

