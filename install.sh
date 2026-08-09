#!/bin/bash
set -e

echo "====================================="
echo "   Starting SUNNY+ Installation...   "
echo "====================================="

# Check for Node.js and npm
if ! command -v npm &> /dev/null; then
    echo "Error: npm is not installed. Please install Node.js and npm first."
    exit 1
fi

# 1. Clone the repository
if [ -d "SUNNY_DESK" ]; then
    echo "Directory SUNNY_DESK already exists. Updating..."
    cd SUNNY_DESK
    git pull
else
    echo "Cloning the repository..."
    git clone https://github.com/gueylo/SUNNY_DESK.git
    cd SUNNY_DESK
fi

# 2. Install Dependencies
echo "Installing UI dependencies..."
cd desktop-ui
npm install

echo "Installing Desktop dependencies..."
cd ../desktop
npm install

# 3. Build the Linux AppImage
echo "Building the Linux AppImage (this may take a minute)..."
npm run build:linux
cd ..

# 4. Install Desktop Shortcut
echo "Adding SUNNY+ to your application menu..."
mkdir -p ~/.local/share/applications/
mkdir -p ~/.local/share/icons/

# Copy the icon
cp desktop/build/icon.png ~/.local/share/icons/sunny-plus.png

# Ensure the AppImage is executable
chmod +x linux/SUNNY+-1.0.0.AppImage

# Create the .desktop file
cat << EOF > ~/.local/share/applications/sunny-plus.desktop
[Desktop Entry]
Name=SUNNY+
Exec="$(pwd)/linux/SUNNY+-1.0.0.AppImage" --no-sandbox
Icon=sunny-plus
Type=Application
Terminal=false
Categories=AudioVideo;Audio;Player;
StartupWMClass=sunny-plus-desktop
Comment=The SUNNY+ Music Player
EOF

update-desktop-database ~/.local/share/applications/ || true

echo "====================================="
echo " Installation Complete! "
echo " You can now launch SUNNY+ from your application menu!"
echo "====================================="
