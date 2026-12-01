import React from 'react';
import { FolderOpen, Pause, Play, Trash2 } from 'lucide-react';
import { useAppStore } from '@unified/core';

export const DownloadsView: React.FC = () => {
  const { settings, downloads, updateDownloadStatus, removeDownload } = useAppStore();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          borderRadius: 12,
          background: 'var(--surface)',
          border: '1px solid var(--outline)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <FolderOpen size={18} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>Active Download Folder</div>
            <div style={{ fontSize: 12, opacity: 0.75 }}>{settings.downloads.baseFolder}</div>
          </div>
        </div>
        <span className="pill">{downloads.length} item(s)</span>
      </div>

      {downloads.length === 0 ? (
        <div style={{ padding: 36, textAlign: 'center', border: '1px dashed var(--outline)', borderRadius: 14, opacity: 0.78 }}>
          No downloads yet. Open any Movie, Anime, or Manga and click Download.
        </div>
      ) : (
        downloads.map((d) => (
          <div
            key={d.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: 12,
              background: 'var(--surface)',
              border: '1px solid var(--outline)',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                {d.mediaTitle} — {d.itemTitle}
              </div>
              <div style={{ fontSize: 11, opacity: 0.7 }}>{d.targetPath}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="pill active">{d.status} ({d.progress}%)</span>
              {d.status === 'downloading' ? (
                <button type="button" className="btn-secondary" onClick={() => updateDownloadStatus(d.id, 'paused')}>
                  <Pause size={14} />
                </button>
              ) : d.status === 'paused' ? (
                <button type="button" className="btn-secondary" onClick={() => updateDownloadStatus(d.id, 'downloading')}>
                  <Play size={14} />
                </button>
              ) : null}
              <button type="button" className="btn-secondary" onClick={() => removeDownload(d.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
