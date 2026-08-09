const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Main app sends state to back-end
  sendStateUpdate: (state) => ipcRenderer.send('player-state-update', state),
  
  // Main app listens for commands from mini player (via backend)
  onPlayerCommand: (callback) => ipcRenderer.on('player-command', (_event, command) => callback(command)),
  
  // Mini player sends commands to backend
  sendCommand: (command) => ipcRenderer.send('player-command-from-mini', command),
  
  // Mini player listens for state updates from backend
  onStateUpdate: (callback) => ipcRenderer.on('sync-state-to-mini', (_event, state) => callback(state)),
  
  // Settings sync for Advanced Controllers
  updateAdvancedControls: (config) => ipcRenderer.send('update-advanced-controls', config),

  // Mobile Connect
  getMobileSyncInfo: () => ipcRenderer.invoke('get-mobile-sync-info'),
  syncStateToMobile: (state) => ipcRenderer.send('sync-state-to-mobile', state),
  onMobileCommand: (callback) => ipcRenderer.on('on-mobile-command', (_event, data) => callback(data))
});
