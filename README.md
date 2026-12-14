<p align="center">
  <img src="https://github.com/user-attachments/assets/bea46073-ac96-4378-8f71-1b69a4b42f1c" width="270" alt="SUNNY+ Logo">
</p>

<h1 align="center">SUNNY+</h1>

<p align="center">
  A desktop music player by Gueylord, built with Tauri, React, and Rust.
</p>

<p align="center">
  <a href="https://github.com/gueylo/SUNNY_DESK/releases/latest"><strong>Download SUNNY+ v2.2.14</strong></a>
</p>

## Download

Choose the installer for your computer from the [latest release](https://github.com/gueylo/SUNNY_DESK/releases/latest).

| Platform | Packages |
| --- | --- |
| Windows 64-bit | .exe installer or .msi |
| Linux 64-bit | .deb, .rpm, or .AppImage |
| macOS Intel and Apple Silicon | Universal .dmg |

To update an existing installation, download the latest installer for your platform.

## What's new in v2.2.14

- Phone Connect now preserves playlist track order through reordering and metadata edits.
- Supports the mobile app's legacy VIBE mood name.
- Settings and installer metadata show version 2.2.14.

## Desktop features

- Mobile-style moods, genre customizations, fonts, and playback controls.
- Full Now Playing page with artwork, lyrics, seeking, and a sleep timer.
- Darker Sunlit Brown default theme, updated navigation, and song/album favorites.
- Artist and genre discovery that keeps loading as you browse.
- Personal playlists, mixes from followed artists, and offline downloads.
- Phone Connect in Settings for library metadata and mood customizations.
- Playback prioritizes ListenFree and Audiomack in the mobile app's source order.
- Fixes for saved-data crashes, Explore links, and recommendation lookups.
- Startup splash screen, Dynamic Island, and music reels removed.

Music availability depends on the providers and the track.

## Phone Connect

Open **Settings → Phone Connect** to pair SUNNY+ mobile with this desktop.

The phone sends small, encrypted library updates, including followed artists, favorites, recent plays, playlists, moods, and mood customizations. Updates wait temporarily in the mailbox while the desktop is offline. After the desktop saves an update locally and acknowledges it, that update is deleted from the mailbox. Audio files are not transferred through this mailbox.

## Terminal installation

The scripts download the current release for your platform.

### Linux and macOS

```bash
curl -fsSL https://raw.githubusercontent.com/gueylo/SUNNY_DESK/main/install.sh | bash
```

The Linux script supports Debian/Ubuntu installations through the .deb package. Other Linux packages are available from Releases.

### Windows PowerShell

```powershell
Invoke-Expression (Invoke-WebRequest -Uri "https://raw.githubusercontent.com/gueylo/SUNNY_DESK/main/install.ps1").Content
```

## Screenshot

<p align="center">
  <img src="https://github.com/user-attachments/assets/ab9aa561-3345-45f7-a479-fd723f596ec4" width="900" alt="SUNNY+ desktop player screenshot from an earlier release">
</p>

## About this repository

This repository hosts public installers and release downloads. Application development and GitHub Actions builds live in [SUNNY_DESK_CODE](https://github.com/gueylo/SUNNY_DESK_CODE).

[All releases](https://github.com/gueylo/SUNNY_DESK/releases) · [Report an issue](https://github.com/gueylo/SUNNY_DESK/issues)
