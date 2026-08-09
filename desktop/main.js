const { app, BrowserWindow, ipcMain, screen, Tray, nativeImage } = require('electron');
const serve = require('electron-serve');
const path = require('path');
const { autoUpdater } = require('electron-updater');

const loadURL = serve({ directory: 'app' });

let mainWindow;
let miniWindow;

let isDynamicIslandEnabled = false;

(async () => {
  await app.whenReady();
  autoUpdater.checkForUpdatesAndNotify();

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.setMenuBarVisibility(false);
  
  // Set up the mini window (Dynamic Island)
  const { width } = screen.getPrimaryDisplay().workAreaSize;
  const miniWidth = 350;
  const miniHeight = 80;

  miniWindow = new BrowserWindow({
    width: miniWidth,
    height: miniHeight,
    x: Math.round((width - miniWidth) / 2),
    y: 20, // Float at the top center
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    show: false, // Hidden by default
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // Load the React app. Main window gets the root, mini window gets the /mini route
  // In production (served from file://), HashRouter is required.
  await loadURL(mainWindow);
  mainWindow.loadURL('app://-/index.html');
  
  // Also load the same app instance into miniWindow but at the /mini route
  await loadURL(miniWindow);
  miniWindow.loadURL('app://-/mini');
  
  // Window visibility toggles based on mainWindow minimize and settings
  mainWindow.on('minimize', () => {
    if (miniWindow && isDynamicIslandEnabled) miniWindow.show();
  });

  mainWindow.on('restore', () => {
    if (miniWindow) miniWindow.hide();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (miniWindow) {
      miniWindow.close();
      miniWindow = null;
    }
  });
})();

// IPC Message Brokering
ipcMain.on('player-state-update', (event, state) => {
  if (miniWindow) {
    miniWindow.webContents.send('sync-state-to-mini', state);
  }
});

ipcMain.on('update-advanced-controls', (event, config) => {
  if (config.hasOwnProperty('dynamicIsland')) isDynamicIslandEnabled = config.dynamicIsland;
});

ipcMain.on('player-command-from-mini', (event, command) => {
  if (mainWindow) {
    mainWindow.webContents.send('player-command', command);
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
