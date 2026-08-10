# SUNNY+ Desktop App

SUNNY+ is a beautiful, feature-rich desktop music player built with Tauri, React, and Rust. It features live search, metadata fetching, a dynamic island, mini-player mode, an interactive queue, and offline audio downloading.

## Installation

You can install SUNNY+ directly from your terminal using our fast installation scripts. These scripts will automatically download the correct, pre-compiled binary for your operating system and install the application seamlessly.

### Linux & macOS

Open your terminal and paste the following command:

```bash
curl -fsSL https://raw.githubusercontent.com/gueylo/SUNNY_DESK/main/install.sh | bash
```
*Note: For Linux, this currently supports Debian/Ubuntu distributions natively using `.deb` packages. For macOS, it installs the `.dmg` directly to your Applications folder.*

### Windows

Open PowerShell and paste the following command:

```powershell
Invoke-Expression (Invoke-WebRequest -Uri "https://raw.githubusercontent.com/gueylo/SUNNY_DESK/main/install.ps1").Content
```

## Features
- **Dynamic Player**: Includes a slick Mini Player and a dynamic island that stays out of your way.
- **Offline Caching**: Download songs seamlessly to your local drive for offline listening.
- **Mobile Sync**: Control your desktop audio playback securely from your phone using a 5-digit PIN.
- **OTA Updates**: Automatically updates itself securely over-the-air using Tauri's auto-updater plugin.

---
*Note: The installation scripts pull from GitHub Releases. A release tag (e.g. `v1.0.0`) must be published for the installer scripts to work.*
