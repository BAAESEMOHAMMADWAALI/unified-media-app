const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let allowedDownloadRoot = app.getPath('downloads');

function isAllowedSender(event) {
  const frameUrl = event.senderFrame?.url ?? '';
  return frameUrl.startsWith('file://') || frameUrl.startsWith('http://localhost:');
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#121318',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, targetUrl) => {
    if (!targetUrl.startsWith('http://localhost:') && !targetUrl.startsWith('file://')) {
      event.preventDefault();
    }
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

ipcMain.handle('storage:pickDirectory', async (event) => {
  if (!isAllowedSender(event)) return null;
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory', 'createDirectory'],
    title: 'Select Download Folder',
  });
  if (result.canceled || result.filePaths.length === 0) return null;
  allowedDownloadRoot = path.resolve(result.filePaths[0]);
  return allowedDownloadRoot;
});

ipcMain.handle('storage:ensureDirectory', async (event, folderPath) => {
  if (!isAllowedSender(event) || typeof folderPath !== 'string') return false;
  const resolved = path.resolve(folderPath);
  const rel = path.relative(allowedDownloadRoot, resolved);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error('Directory must be inside the selected download folder');
  }
  fs.mkdirSync(resolved, { recursive: true });
  return true;
});

ipcMain.handle('storage:downloadFile', async (event, { url, targetPath }) => {
  if (!isAllowedSender(event) || typeof url !== 'string' || typeof targetPath !== 'string') {
    throw new Error('Invalid download request');
  }
  const parsed = new URL(url);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only HTTP(S) downloads are allowed');
  }
  const resolved = path.resolve(targetPath);
  const rel = path.relative(allowedDownloadRoot, resolved);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error('Target must be inside the selected download folder');
  }
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(resolved, buffer);
  return resolved;
});

app.whenReady().then(createWindow);
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
