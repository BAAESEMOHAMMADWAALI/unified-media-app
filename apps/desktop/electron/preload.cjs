const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopBridge', {
  pickDirectory: () => ipcRenderer.invoke('storage:pickDirectory'),
  ensureDirectory: (folderPath) => ipcRenderer.invoke('storage:ensureDirectory', folderPath),
  downloadFile: (payload) => ipcRenderer.invoke('storage:downloadFile', payload),
});
