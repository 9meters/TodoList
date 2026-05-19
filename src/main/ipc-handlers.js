const electron = require('electron');
const { readData, writeData, readSettings, writeSettings } = require('./store');

function registerHandlers(mainWindow) {
  electron.ipcMain.handle('store:getAll', () => {
    return { ...readData(), settings: readSettings() };
  });

  electron.ipcMain.handle('store:saveAll', (_event, data) => {
    const { settings, ...taskData } = data;
    writeData(taskData);
    if (settings) writeSettings(settings);
    return { success: true };
  });

  electron.ipcMain.handle('store:saveSettings', (_event, settings) => {
    writeSettings(settings);
    return { success: true };
  });

  electron.ipcMain.handle('window:setOpacity', (_event, opacity) => {
    mainWindow.setOpacity(opacity);
  });

  electron.ipcMain.handle('window:minimize', () => {
    mainWindow.minimize();
  });

  electron.ipcMain.handle('window:close', () => {
    const [x, y] = mainWindow.getPosition();
    const settings = readSettings();
    settings.windowX = x;
    settings.windowY = y;
    writeSettings(settings);
    mainWindow.hide();
  });

  electron.ipcMain.handle('window:quit', () => {
    electron.app.quit();
  });

  electron.ipcMain.handle('setting:toggleAutoLaunch', (_event, enable) => {
    electron.app.setLoginItemSettings({ openAtLogin: enable });
    return { enabled: enable };
  });

  electron.ipcMain.handle('setting:getAutoLaunch', () => {
    const settings = electron.app.getLoginItemSettings();
    return { enabled: settings.openAtLogin };
  });

  electron.ipcMain.handle('window:resize', (_event, height) => {
    const clamped = Math.max(220, Math.min(520, height));
    const [w] = mainWindow.getSize();
    mainWindow.setSize(w, Math.round(clamped));
  });

  mainWindow.on('moved', () => {
    try {
      const [x, y] = mainWindow.getPosition();
      const settings = readSettings();
      settings.windowX = x;
      settings.windowY = y;
      writeSettings(settings);
    } catch (_) {}
  });
}

module.exports = { registerHandlers };
