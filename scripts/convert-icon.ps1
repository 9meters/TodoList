Add-Type -AssemblyName System.Drawing

$src = 'd:\vs\todolist-desktop\assets\picture1.jpg'

$img = [System.Drawing.Image]::FromFile($src)

function New-HQBitmap($size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = 'HighQualityBicubic'
    $g.CompositingQuality = 'HighQuality'
    $g.SmoothingMode = 'HighQuality'
    $g.PixelOffsetMode = 'HighQuality'
    $g.DrawImage($img, 0, 0, $size, $size)
    $g.Dispose()
    return $bmp
}

# --- 256x256 PNG (for Electron taskbar — best color) ---
$png256 = New-HQBitmap 256
$png256.Save('d:\vs\todolist-desktop\assets\icon.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Output "Created icon.png ($((Get-Item 'd:\vs\todolist-desktop\assets\icon.png').Length) bytes)"

# --- ICO via GetHicon from HQ bitmap ---
$hIcon = $png256.GetHicon()
$icon = [System.Drawing.Icon]::FromHandle($hIcon)
$fs = [System.IO.File]::Create('d:\vs\todolist-desktop\assets\cat-icon.ico')
$icon.Save($fs)
$fs.Close()
$icon.Dispose()
Write-Output "Created cat-icon.ico ($((Get-Item 'd:\vs\todolist-desktop\assets\cat-icon.ico').Length) bytes)"

Copy-Item 'd:\vs\todolist-desktop\assets\cat-icon.ico' 'd:\vs\todolist-desktop\assets\icon.ico' -Force

# --- 16x16 tray PNG ---
$tray16 = New-HQBitmap 16
$tray16.Save('d:\vs\todolist-desktop\assets\tray-icon.png', [System.Drawing.Imaging.ImageFormat]::Png)
$tray16.Dispose()
Write-Output "Created tray-icon.png"

$png256.Dispose()
$img.Dispose()
Write-Output "Done."
