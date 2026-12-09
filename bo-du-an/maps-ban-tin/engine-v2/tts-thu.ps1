# tts-thu.ps1 - tao ban nghe thu giong ElevenLabs (co moc thoi gian tung ky tu) va do tieng/giay.
# Can bien moi truong ELEVENLABS_API_KEY (anh tu dat bang: setx ELEVENLABS_API_KEY "<key>"). Script khong in key.
# Dung: powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\tts-thu.ps1 [-Voices id1,id2] [-Models eleven_v4,eleven_flash_v2_5] [-TextFile ban-giao\giong-thu\doan-mau.txt] [-Out ban-giao\giong-thu]
param(
  [string[]]$Voices = @('jdlxsPOZOHdGEfcItXVu', 'xVv8qLTTnsYnrysc2Lx4', '9EE00wK5qV6tPtpQIxvy', 'N0Z0aL8qHhzwUHwRBcVo'),
  [string[]]$Models = @('eleven_v4', 'eleven_flash_v2_5'),
  [string]$TextFile = 'ban-giao\giong-thu\doan-mau.txt',
  [string]$Out = 'ban-giao\giong-thu',
  [double]$Speed = 1.0, [int]$Seed = 2711
)
$ErrorActionPreference = 'Stop'
$key = [Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY', 'Process')
if (-not $key) { $key = [Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY', 'User') }
if (-not $key) { throw 'Chua co bien moi truong ELEVENLABS_API_KEY.' }
$root = Split-Path $PSScriptRoot
$text = [IO.File]::ReadAllText((Join-Path $root $TextFile), [Text.Encoding]::UTF8).Trim()
$syl = ($text -split '\s+' | Where-Object { $_ -match '\w' }).Count
$outDir = Join-Path $root $Out; New-Item -ItemType Directory -Force $outDir | Out-Null
$h = @{ 'xi-api-key' = $key; 'Accept' = 'application/json' }
$rows = @()
foreach ($v in $Voices) {
  $name = $v
  try { $info = Invoke-RestMethod "https://api.elevenlabs.io/v1/voices/$v" -Headers $h; $name = $info.name } catch { Write-Warning "Khong doc duoc thong tin giong $v (co the phai them giong vao tai khoan tu Voice Library): $($_.Exception.Message)" }
  foreach ($m in $Models) {
    $body = @{ text = $text; model_id = $m; language_code = 'vi'; seed = $Seed; apply_text_normalization = 'off';
      voice_settings = @{ stability = 0.55; similarity_boost = 0.75; style = 0; use_speaker_boost = $true; speed = $Speed } } | ConvertTo-Json -Depth 4
    $bytes = [Text.Encoding]::UTF8.GetBytes($body)
    $slug = (($name -replace '[^A-Za-z0-9]+', '-').Trim('-')).ToLower() + "-$m"
    try {
      $r = Invoke-RestMethod "https://api.elevenlabs.io/v1/text-to-speech/$v/with-timestamps?output_format=mp3_44100_128" -Method Post -Headers $h -ContentType 'application/json; charset=utf-8' -Body $bytes
      [IO.File]::WriteAllBytes((Join-Path $outDir "$slug.mp3"), [Convert]::FromBase64String($r.audio_base64))
      ($r.alignment | ConvertTo-Json -Depth 4 -Compress) | Out-File (Join-Path $outDir "$slug.json") -Encoding utf8
      $ends = $r.alignment.character_end_times_seconds; $dur = [double]$ends[$ends.Count - 1]
      $rate = [math]::Round($syl / $dur, 2); $sug = [math]::Round([math]::Min(1.1, [math]::Max(0.9, $Speed * 3.7 / $rate)), 2)
      $rows += [pscustomobject]@{ giong = $name; voice_id = $v; model = $m; giay = [math]::Round($dur, 2); tieng = $syl; tieng_giay = $rate; speed_goi_y = $sug; file = "$slug.mp3" }
      "OK  $slug  $([math]::Round($dur,1)) giay  $rate tieng/giay  (speed goi y $sug)"
    } catch { $msg = $_.Exception.Message; "LOI $slug : $msg"; $rows += [pscustomobject]@{ giong = $name; voice_id = $v; model = $m; giay = ''; tieng = $syl; tieng_giay = ''; speed_goi_y = ''; file = "LOI: $msg" } }
  }
}
$rows | Export-Csv (Join-Path $outDir 'bang-do.csv') -NoTypeInformation -Encoding UTF8
"Xong: $($rows.Count) ban -> $outDir"
