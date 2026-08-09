# SUNNY+ Desktop: Over-The-Air (OTA) Updates Guide

This application supports automatic Over-The-Air (OTA) updates using `electron-updater` and GitHub Releases. This means your users will automatically receive new features and bug fixes silently in the background!

## How It Works

1. **Background Polling**: When a user launches SUNNY+, the core backend in `electron-host/main.js` calls `autoUpdater.checkForUpdatesAndNotify()`.
2. **GitHub Check**: The app reaches out to your GitHub Repository (`gueylo/SUNNY_DESK`) and checks the "Releases" tab for a version number higher than what is currently installed.
3. **Download & Install**: If a new version is detected, the `.AppImage` (or `.exe` on Windows) is downloaded automatically in the background. Once the download finishes, the app notifies the user that an update is ready and will automatically apply it upon restart.

## How to Publish a New Update

Whenever you add new features or fix bugs in the UI (`desktop-ui`) or Backend (`electron-host`), follow these exact steps to push the update out to all your users over-the-air:

### Step 1: Increase the Version Number
Open the `package.json` file inside the `electron-host` directory and increment the `"version"` field (e.g. change `"1.0.0"` to `"1.0.1"`).

Path: `electron-host/package.json`
```json
{
  "name": "sunny-plus-desktop",
  "version": "1.0.1",
  ...
}
```

### Step 2: Push Your Source Code to GitHub
Save your code changes and commit them to your repository so your source code stays up to date:
```bash
git add .
git commit -m "Added a new cool feature"
git push origin main
```

### Step 3: Run the OTA Publish Command
Navigate to your Electron backend folder in the terminal:
```bash
cd /home/gueylo/Documents/SUNNY+DESK/electron-host
```

Provide your GitHub Personal Access Token (this grants the compiler permission to create a release on your behalf):
```bash
export GH_TOKEN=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
```

Run the Electron Builder command with the publish flag:
```bash
npx electron-builder --linux -p always
```

### What Happens Next?
- `electron-builder` will compile the new application and package it into a new `.AppImage`.
- It will automatically connect to GitHub using your `GH_TOKEN`.
- It will create a new Release for `v1.0.1` on your GitHub page.
- It will upload the new `.AppImage` and a vital `latest-linux.yml` file to the GitHub Release.
- Within minutes, any user currently running the app will automatically download and install the new version!

## Important Project Paths
- **React Frontend Code**: `desktop-ui/src/` (Where all your UI pages and components live)
- **Update Logic Script**: `electron-host/main.js` (Where the auto-updater triggers)
- **OTA Configuration**: `electron-host/package.json` (Where the `"publish"` block and GitHub repo details are set)
