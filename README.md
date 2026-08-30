<p align="center">
  <img src="https://github.com/user-attachments/assets/bea46073-ac96-4378-8f71-1b69a4b42f1c" width="270" alt="SUNNY+ Logo">
</p>

<h1 align="center">SUNNY+</h1>

<p align="center">
  <strong>A beautiful, fast, and modern desktop music player.</strong>
  <br>
  Built with <strong>Tauri</strong>, <strong>React</strong>, and <strong>Rust</strong>.
</p>

<p align="center">
  <a href="#installation">Installation</a>
  ·
  <a href="#features">Features</a>
  ·
  <a href="#screenshots">Screenshots</a>
  ·
  <a href="#roadmap">Roadmap</a>
</p>

<p align="center">
  <img src="https://img.shields.io/github/stars/gueylo/SUNNY_DESK?style=for-the-badge">
  <img src="https://img.shields.io/github/license/gueylo/SUNNY_DESK?style=for-the-badge">
  <img src="https://img.shields.io/github/last-commit/gueylo/SUNNY_DESK?style=for-the-badge">
</p>


---

## ✨ About

**SUNNY+** is a next-generation desktop music player designed to make listening to music feel simple, beautiful, and effortless.

It combines a modern interface with powerful playback features including **live search, rich metadata, dynamic playback controls, mini-player mode, interactive queues, offline downloads, and mobile control**.

Built with **Tauri + React + Rust**, SUNNY+ stays lightweight while delivering a smooth desktop experience.

---

## 🖼️ Screenshots

> Replace the images below with screenshots from your application.

### 🎧 Main Player

<p align="center">
  <img src="https://github.com/user-attachments/assets/ab9aa561-3345-45f7-a479-fd723f596ec4" width="900" alt="SUNNY+ Main Player" />
</p>

## 🚀 Features

### 🎶 Dynamic Music Player

A modern playback experience with everything you need:

* Play / pause controls
* Previous / next track
* Progress control
* Volume control
* Interactive queue
* Mini-player mode
* Dynamic Island-style playback interface

---

### 🔍 Live Search

Find music quickly with real-time search.

SUNNY+ can retrieve music information and display rich metadata including:

* Album artwork
* Artist
* Album
* Track information
* Search results

---

### 💾 Offline Listening

Download your music and keep it available locally.

**Listen even when you're offline.**

* Local audio storage
* Offline playback
* Download management
* Local caching

---

### 📱 Mobile Sync

Turn your phone into a remote control for SUNNY+.

Connect your mobile device to the desktop player using a secure **5-digit PIN**.

Control playback without touching your computer:

**Phone → SUNNY+ Desktop**

* Play / pause
* Skip tracks
* Control playback
* Remote interaction

---

### 🔄 OTA Updates

SUNNY+ can update itself automatically using the **Tauri updater system**.

You don't need to manually download every new version.

**New release → Update notification → Install → Restart**

---

## ⚡ Built for Performance

SUNNY+ uses **Tauri** instead of a traditional Electron-based desktop architecture.

### Why?

| Technology | Purpose                       |
| ---------- | ----------------------------- |
| ⚛️ React   | User interface                |
| 🦀 Rust    | Native desktop logic          |
| 🖥️ Tauri  | Desktop application framework |
| 🎨 CSS     | UI & animations               |
| 📦 npm     | JavaScript dependencies       |

The result is a desktop application designed to be **fast, lightweight, and resource-efficient**.

---

## 💻 Installation

SUNNY+ can be installed directly from your terminal using our installation scripts.

The scripts automatically download the appropriate pre-built release for your platform.

### 🐧 Linux / 🍎 macOS

Open your terminal and run:

```bash
curl -fsSL https://raw.githubusercontent.com/gueylo/SUNNY_DESK/main/install.sh | bash
```

**Linux:** Currently supports Debian/Ubuntu-based distributions using `.deb` packages.

**macOS:** Downloads and installs the `.dmg` application.

---

### 🪟 Windows

Open **PowerShell** and run:

```powershell
Invoke-Expression (Invoke-WebRequest -Uri "https://raw.githubusercontent.com/gueylo/SUNNY_DESK/main/install.ps1").Content
```

---

## 📦 Manual Installation

You can also download SUNNY+ directly from the project's GitHub Releases.

<p align="center">

**Coming soon**

</p>

Available packages will include:

| Platform   | Package            |
| ---------- | ------------------ |
| 🐧 Linux   | `.deb`             |
| 🍎 macOS   | `.dmg`             |
| 🪟 Windows | `.exe` / installer |

---

## 🛠️ Development

Clone the repository:

```bash
git clone https://github.com/gueylo/SUNNY_DESK.git
cd SUNNY_DESK
```

Install dependencies:

```bash
npm install
```

Start the development environment:

```bash
npm run tauri dev
```

Build the application:

```bash
npm run tauri build
```

---

## 📁 Project Structure

```text
SUNNY_DESK/
│
├── src/                 # React frontend
├── src-tauri/           # Rust / Tauri backend
├── public/              # Static assets
├── docs/
│   └── screenshots/     # README screenshots
│
├── install.sh           # Linux/macOS installer
├── install.ps1          # Windows installer
├── package.json
└── README.md
```

---

## 🗺️ Roadmap

### ✅ Completed

* [x] Desktop music player
* [x] Live music search
* [x] Metadata fetching
* [x] Dynamic player
* [x] Mini-player
* [x] Interactive queue
* [x] Offline downloads
* [x] Local caching
* [x] Mobile remote control
* [x] OTA updates

### 🔮 Coming Next

* [ ] 🎨 More visual themes
* [ ] 🎵 Advanced playlist management
* [ ] 📊 Listening statistics
* [ ] 🔊 Advanced audio controls
* [ ] 📱 Improved mobile companion
* [ ] ☁️ Optional cloud synchronization
* [ ] ⌨️ Global media-key support
* [ ] 🎛️ More player customization

---

## 🔐 Privacy

SUNNY+ is designed with privacy in mind.

Your local music library and downloaded content remain on your device unless a feature explicitly requires network communication.

---

## 📸 Want to See SUNNY+ in Action?

Add your best screenshots, animations, or demo video here.

```text
docs/
└── screenshots/
    ├── main-player.png
    ├── search.png
    ├── mini-player.png
    ├── queue.png
    └── mobile-sync.png
```

For an even better README, you can add a short demo GIF:

```markdown
![SUNNY+ Demo](docs/demo.gif)
```

---

## 🤝 Contributing

Contributions, ideas, bug reports, and feature requests are welcome.

1. Fork the repository
2. Create a feature branch

```bash
git checkout -b feature/my-feature
```

3. Commit your changes

```bash
git commit -m "Add my feature"
```

4. Push your branch

```bash
git push origin feature/my-feature
```

5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**.

---

<p align="center">
  <strong>🎵 SUNNY+</strong>
  <br />
  <sub>Music should feel good.</sub>
</p>

<p align="center">
  Made with ❤️ by GUEYLORD
</p>
