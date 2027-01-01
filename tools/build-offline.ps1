# Run this after changing any file:
#   powershell -ExecutionPolicy Bypass -File tools\build-offline.ps1
# It does two things:
#   1. gives sw.js a new version, so phones download the update
#   2. builds TEM-Reviewer-offline.html, one file that works without internet
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)
function Read-Text($path) { [IO.File]::ReadAllText($path, [Text.Encoding]::UTF8) }

# 1. version = short hash of all app files, so it changes only when the content changes
$html = Read-Text "$root\index.html"
$scripts = [regex]::Matches($html, '<script src="([^"]+)"></script>') | ForEach-Object { $_.Groups[1].Value }
$all = $html + (Read-Text "$root\styles.css") + (Read-Text "$root\manifest.webmanifest")
foreach ($s in $scripts) { $all += Read-Text (Join-Path $root $s) }
$sha = [Security.Cryptography.SHA256]::Create()
$version = ([BitConverter]::ToString($sha.ComputeHash($utf8.GetBytes($all))) -replace '-', '').Substring(0, 10).ToLower()
$sw = (Read-Text "$root\sw.js") -replace "const VERSION = '[^']*'", "const VERSION = '$version'"
[IO.File]::WriteAllText("$root\sw.js", $sw, $utf8)

# 2. one-file copy
$css = Read-Text "$root\styles.css"
$icon = [Convert]::ToBase64String([IO.File]::ReadAllBytes("$root\icons\icon-192.png"))
$html = $html -replace '\s*<link rel="manifest"[^>]*>', '' -replace '\s*<link rel="apple-touch-icon"[^>]*>', ''
$html = $html.Replace('href="icons/icon-192.png"', 'href="data:image/png;base64,' + $icon + '"')
$html = $html.Replace('<link rel="stylesheet" href="styles.css">', "<style>`n$css`n</style>")
foreach ($s in $scripts) {
  $js = (Read-Text (Join-Path $root $s)) -replace '</script', '<\/script'
  $html = $html.Replace("<script src=`"$s`"></script>", "<script>`n$js`n</script>")
}
[IO.File]::WriteAllText("$root\TEM-Reviewer-offline.html", $html, $utf8)
"Version $version. Offline copy: {0:N0} KB" -f ((Get-Item "$root\TEM-Reviewer-offline.html").Length / 1KB)
