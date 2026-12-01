import React from 'react';
import ReactDOM from 'react-dom/client';
import { setDownloadExecutor } from '@unified/core';
import { App } from './App';
import './styles.css';

declare global {
  interface Window {
    desktopBridge?: {
      pickDirectory: () => Promise<string | null>;
      ensureDirectory: (folderPath: string) => Promise<boolean>;
      downloadFile?: (payload: { url: string; targetPath: string }) => Promise<string>;
    };
  }
}

setDownloadExecutor(async ({ task, sourceUrl, onProgress }) => {
  onProgress(20);
  if (sourceUrl && window.desktopBridge?.downloadFile) {
    await window.desktopBridge.downloadFile({
      url: sourceUrl,
      targetPath: `${task.targetPath}.mp4`,
    });
  }
  onProgress(100);
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
