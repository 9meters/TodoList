$ws = New-Object -ComObject WScript.Shell
$path = [Environment]::GetFolderPath('Desktop') + '\Todolist.lnk'
$s = $ws.CreateShortcut($path)
Write-Output "Target: $($s.TargetPath)"
Write-Output "WorkingDir: $($s.WorkingDirectory)"
Write-Output "Icon: $($s.IconLocation)"
Write-Output "Args: $($s.Arguments)"
