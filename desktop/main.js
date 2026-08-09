const { app, BrowserWindow, ipcMain, screen, Tray, nativeImage, protocol } = require('electron');
const serve = require('electron-serve');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');
const mobileSyncServer = require('./mobileSyncServer');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { secure: true, standard: true, supportFetchAPI: true, corsEnabled: true, allowServiceWorkers: true, bypassCSP: true } }
]);

const loadURL = serve({ directory: 'dist' });

let mainWindow;
let miniWindow;
let splashWindow;

let isDynamicIslandEnabled = false;

(async () => {
  await app.whenReady();
  
  const { session } = require('electron');
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission === 'geolocation') {
      callback(true);
    } else {
      callback(false);
    }
  });

  const filter = {
    urls: ['http://*/*', 'https://*/*']
  };
  session.defaultSession.webRequest.onHeadersReceived(filter, (details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Access-Control-Allow-Origin': ['*'],
        'Access-Control-Allow-Methods': ['*'],
        'Access-Control-Allow-Headers': ['*']
      }
    });
  });

  autoUpdater.checkForUpdatesAndNotify();
  mobileSyncServer.start();

  splashWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    show: true,
    icon: path.join(__dirname, 'build/icon.png')
  });
  splashWindow.loadFile(path.join(__dirname, 'splash.html'));

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false, // Don't show until ready
    icon: path.join(__dirname, 'build/icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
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
      preload: path.join(__dirname, 'preload.js')
    }
  });

  let isReady = false;
  let isTimerDone = false;

  const showMainApp = () => {
    if (isReady && isTimerDone) {
      if (splashWindow) {
        splashWindow.close();
        splashWindow = null;
      }
      mainWindow.show();
    }
  };

  setTimeout(() => {
    isTimerDone = true;
    showMainApp();
  }, 4000);

  mainWindow.once('ready-to-show', () => {
    isReady = true;
    showMainApp();
  });

  // Load the React app. Main window gets the root, mini window gets the /mini route
  // In production (served from file://), HashRouter is required.
  await loadURL(mainWindow);
  
  // Also load the same app instance into miniWindow but at the /mini route
  await loadURL(miniWindow);
  miniWindow.loadURL('app://-/#/mini');
  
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

const getSettingsPath = () => path.join(app.getPath('userData'), 'settings.json');
const getOfflineAudioPath = () => path.join(app.getPath('userData'), 'offline_audio');

ipcMain.handle('store-get', (event, key) => {
  try {
    const data = fs.readFileSync(getSettingsPath(), 'utf-8');
    const settings = JSON.parse(data);
    return settings[key] !== undefined ? settings[key] : null;
  } catch (e) {
    return null;
  }
});

ipcMain.handle('store-set', (event, key, value) => {
  try {
    let settings = {};
    try {
      settings = JSON.parse(fs.readFileSync(getSettingsPath(), 'utf-8'));
    } catch(e) {}
    settings[key] = value;
    fs.writeFileSync(getSettingsPath(), JSON.stringify(settings));
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
});

ipcMain.handle('save-audio', (event, track, buffer) => {
  try {
    const dir = getOfflineAudioPath();
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    
    let tracks = [];
    const metaPath = path.join(dir, 'metadata.json');
    try {
      tracks = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
    } catch(e) {}
    
    tracks = tracks.filter(t => t.id !== track.id);
    tracks.push({
      id: track.id,
      trackData: track,
      downloadedAt: Date.now()
    });
    fs.writeFileSync(metaPath, JSON.stringify(tracks));
    
    fs.writeFileSync(path.join(dir, `${track.id}.blob`), Buffer.from(buffer));
    return true;
  } catch(e) {
    console.error(e);
    return false;
  }
});

ipcMain.handle('get-audio', (event, trackId) => {
  try {
    const p = path.join(getOfflineAudioPath(), `${trackId}.blob`);
    if (fs.existsSync(p)) {
      return fs.readFileSync(p);
    }
  } catch(e) {}
  return null;
});

ipcMain.handle('delete-audio', (event, trackId) => {
  try {
    const dir = getOfflineAudioPath();
    const p = path.join(dir, `${trackId}.blob`);
    if (fs.existsSync(p)) fs.unlinkSync(p);
    
    const metaPath = path.join(dir, 'metadata.json');
    let tracks = [];
    try {
      tracks = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
      tracks = tracks.filter(t => t.id !== trackId);
      fs.writeFileSync(metaPath, JSON.stringify(tracks));
    } catch(e) {}
    
    return true;
  } catch(e) {
    return false;
  }
});

ipcMain.handle('get-downloaded-tracks', () => {
  try {
    const metaPath = path.join(getOfflineAudioPath(), 'metadata.json');
    const tracks = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
    return tracks.map(t => ({ ...t.trackData, downloadedAt: t.downloadedAt }));
  } catch(e) {
    return [];
  }
});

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

// Mobile Sync IPC
ipcMain.handle('get-mobile-sync-info', () => {
  return mobileSyncServer.getSyncInfo();
});

ipcMain.on('sync-state-to-mobile', (event, state) => {
  mobileSyncServer.broadcastState(state);
});

mobileSyncServer.on('mobile-command', (command, payload) => {
  if (mainWindow) {
    mainWindow.webContents.send('on-mobile-command', { command, payload });
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
