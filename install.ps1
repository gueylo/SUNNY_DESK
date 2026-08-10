$ErrorActionPreference = "Stop"

$repo = "gueylo/SUNNY_DESK"
$apiUrl = "https://api.github.com/repos/$repo/releases/latest"

Write-Host "====================================="
Write-Host "   Installing SUNNY+ Desktop App     "
Write-Host "====================================="
Write-Host "Fetching latest release information from GitHub..."

# Fetch latest release JSON
$release = Invoke-RestMethod -Uri $apiUrl

# Find the .exe asset
$asset = $release.assets | Where-Object { $_.name -like "*.exe" } | Select-Object -First 1

if (-not $asset) {
    Write-Error "Could not find a .exe release asset for Windows."
    exit 1
}

$downloadUrl = $asset.browser_download_url
$tempInstaller = "$env:TEMP\sunny_plus_installer.exe"

Write-Host "Downloading: $downloadUrl"
Invoke-WebRequest -Uri $downloadUrl -OutFile $tempInstaller

Write-Host "Starting Installer..."
# Execute the installer
Start-Process -FilePath $tempInstaller -Wait -NoNewWindow

# Cleanup
Remove-Item -Path $tempInstaller -Force

Write-Host "Installation Complete! You can now launch SUNNY+."
