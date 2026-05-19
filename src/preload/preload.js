const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getAll: () => ipcRenderer.invoke('store:getAll'),
  saveAll: (data) => ipcRenderer.invoke('store:saveAll', data),
  saveSettings: (settings) => ipcRenderer.invoke('store:saveSettings', settings),
  setOpacity: (val) => ipcRenderer.invoke('window:setOpacity', val),
  minimize: () => ipcRenderer.invoke('window:minimize'),
  close: () => ipcRenderer.invoke('window:close'),
  quit: () => ipcRenderer.invoke('window:quit'),
  toggleAutoLaunch: (enable) => ipcRenderer.invoke('setting:toggleAutoLaunch', enable),
  getAutoLaunch: () => ipcRenderer.invoke('setting:getAutoLaunch'),
  resizeWindow: (height) => ipcRenderer.invoke('window:resize', height),
});
