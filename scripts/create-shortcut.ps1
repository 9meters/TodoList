$ws = New-Object -ComObject WScript.Shell

# Desktop shortcut
$desktop = [Environment]::GetFolderPath('Desktop')
$desktopPath = Join-Path $desktop 'Todolist.lnk'

if (Test-Path $desktopPath) {
    Remove-Item $desktopPath -Force
}

$s = $ws.CreateShortcut($desktopPath)
$s.TargetPath = 'd:\vs\todolist-desktop\node_modules\electron\dist\electron.exe'
$s.Arguments = '.'
$s.WorkingDirectory = 'd:\vs\todolist-desktop'
$s.IconLocation = 'd:\vs\todolist-desktop\assets\cat-icon.ico,0'
$s.Save()
Write-Output "Desktop shortcut: $desktopPath"

# Startup folder shortcut (auto-start on boot)
$startup = [Environment]::GetFolderPath('Startup')
$startupPath = Join-Path $startup 'Todolist.lnk'

if (Test-Path $startupPath) {
    Remove-Item $startupPath -Force
}

$s2 = $ws.CreateShortcut($startupPath)
$s2.TargetPath = 'd:\vs\todolist-desktop\node_modules\electron\dist\electron.exe'
$s2.Arguments = '.'
$s2.WorkingDirectory = 'd:\vs\todolist-desktop'
$s2.IconLocation = 'd:\vs\todolist-desktop\assets\cat-icon.ico,0'
$s2.Save()
Write-Output "Startup shortcut: $startupPath"
