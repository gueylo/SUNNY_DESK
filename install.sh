#!/bin/bash
set -e

REPO="gueylo/SUNNY_DESK"
API_URL="https://api.github.com/repos/$REPO/releases/latest"

echo "====================================="
echo "   Installing SUNNY+ Desktop App     "
echo "====================================="

# Detect OS
OS="$(uname -s)"
ARCH="$(uname -m)"

if [ "$OS" = "Linux" ]; then
    echo "Detected Linux ($ARCH)."
    
    # We only support Debian/Ubuntu based via .deb for automated install right now
    if ! command -v dpkg &> /dev/null; then
        echo "Error: Only Debian/Ubuntu based Linux distributions are supported via this script."
        echo "Please download the AppImage manually from the GitHub releases page."
        exit 1
    fi
    
    echo "Fetching latest release information..."
    DOWNLOAD_URL=$(curl -s $API_URL | grep "browser_download_url" | grep -E '\.deb"' | grep "amd64" | cut -d '"' -f 4 | head -n 1)
    
    if [ -z "$DOWNLOAD_URL" ]; then
        # Try generic .deb if amd64 specific is not found
        DOWNLOAD_URL=$(curl -s $API_URL | grep "browser_download_url" | grep -E '\.deb"' | cut -d '"' -f 4 | head -n 1)
    fi
    
    if [ -z "$DOWNLOAD_URL" ]; then
        echo "Error: Could not find a .deb release asset for Linux."
        exit 1
    fi
    
    TMP_DEB="/tmp/sunny_plus_latest.deb"
    echo "Downloading: $DOWNLOAD_URL"
    curl -L -o "$TMP_DEB" "$DOWNLOAD_URL"
    
    echo "Installing..."
    sudo dpkg -i "$TMP_DEB" || sudo apt-get install -f -y
    
    rm "$TMP_DEB"
    echo "Installation Complete! You can now launch SUNNY+."

elif [ "$OS" = "Darwin" ]; then
    echo "Detected macOS."
    
    echo "Fetching latest release information..."
    DOWNLOAD_URL=$(curl -s $API_URL | grep "browser_download_url" | grep -E '\.dmg"' | cut -d '"' -f 4 | head -n 1)
    
    if [ -z "$DOWNLOAD_URL" ]; then
        echo "Error: Could not find a .dmg release asset for macOS."
        exit 1
    fi
    
    TMP_DMG="/tmp/sunny_plus_latest.dmg"
    echo "Downloading: $DOWNLOAD_URL"
    curl -L -o "$TMP_DMG" "$DOWNLOAD_URL"
    
    echo "Mounting DMG..."
    MOUNT_POINT=$(hdiutil attach "$TMP_DMG" | grep -o '/Volumes/.*')
    
    echo "Installing to /Applications..."
    # Usually the app is named SUNNY+.app or something similar inside the DMG
    cp -R "$MOUNT_POINT"/*.app /Applications/
    
    echo "Unmounting DMG..."
    hdiutil detach "$MOUNT_POINT"
    rm "$TMP_DMG"
    
    echo "Installation Complete! You can find SUNNY+ in your Applications folder."

else
    echo "Unsupported OS: $OS"
    echo "Please visit https://github.com/$REPO/releases to download the app manually."
    exit 1
fi
