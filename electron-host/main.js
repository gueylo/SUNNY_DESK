const { app, BrowserWindow } = require('electron');
const serve = require('electron-serve');
const path = require('path');
const { autoUpdater } = require('electron-updater');

// Serve the 'app' directory, which will contain our exported web bundle
const loadURL = serve({ directory: 'app' });

let mainWindow;

(async () => {
  await app.whenReady();

  // Check for updates silently in the background
  autoUpdater.checkForUpdatesAndNotify();

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false // Disables CORS checks for the Deezer API
    }
  });

  // Hide the default menu bar
  mainWindow.setMenuBarVisibility(false);

  // Load the web app
  await loadURL(mainWindow);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
})();

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
