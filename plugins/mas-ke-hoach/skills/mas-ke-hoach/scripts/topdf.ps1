param([string]$In, [string]$Out)
$pp = New-Object -ComObject PowerPoint.Application
$d = $pp.Presentations.Open($In, $true, $false, $false)
$d.SaveAs($Out, 32)
$d.Close()
$pp.Quit()
