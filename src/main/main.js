const electron = require('electron');
const path = require('path');
const { registerHandlers } = require('./ipc-handlers');
const { setupTray } = require('./tray');

let mainWindow;

function createWindow() {
  mainWindow = new electron.BrowserWindow({
    width: 360,
    height: 480,
    minWidth: 300,
    minHeight: 220,
    maxHeight: 520,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: true,
    icon: path.join(__dirname, '..', '..', 'assets', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.setBackgroundColor('#00000000');
  mainWindow.loadFile(path.join(__dirname, '..', '..', 'dist', 'index.html'));
  mainWindow.on('page-title-updated', (e) => e.preventDefault());

  mainWindow.center();

  try {
    const { readSettings } = require('./store');
    const settings = readSettings();
    if (settings.windowX != null && settings.windowY != null) {
      mainWindow.setPosition(settings.windowX, settings.windowY);
    }
  } catch (_) {}
}

const gotLock = electron.app.requestSingleInstanceLock();
if (!gotLock) {
  electron.app.quit();
  return;
}

electron.app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    if (!mainWindow.isVisible()) mainWindow.show();
    mainWindow.focus();
  }
});

electron.app.whenReady().then(() => {
  electron.app.setLoginItemSettings({ openAtLogin: false });
  createWindow();
  registerHandlers(mainWindow);
  setupTray(mainWindow);

  // Global shortcut to toggle window
  electron.globalShortcut.register('Alt+T', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  electron.app.on('activate', () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

electron.app.on('window-all-closed', () => {
  // Keep running in tray on Windows
});
