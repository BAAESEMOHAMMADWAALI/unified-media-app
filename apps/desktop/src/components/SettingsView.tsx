import React, { useState } from 'react';
import { Download, FolderOpen, Upload } from 'lucide-react';
import { THEME_LIST, useAppStore, type ReaderMode, type ThemeMode } from '@unified/core';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    updateDownloadSettings,
    updateReaderSettings,
    updatePlayerSettings,
    updateTrackingSettings,
    updateSecuritySettings,
    exportBackup,
    importBackup,
  } = useAppStore();

  const [filter, setFilter] = useState('');
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const q = filter.trim().toLowerCase();
  const match = (text: string) => !q || text.toLowerCase().includes(q);

  const handlePickFolder = async () => {
    if (window.desktopBridge?.pickDirectory) {
      const picked = await window.desktopBridge.pickDirectory();
      if (picked) updateDownloadSettings({ baseFolder: picked });
      return;
    }
    const manual = window.prompt('Enter local download folder path:', settings.downloads.baseFolder);
    if (manual?.trim()) updateDownloadSettings({ baseFolder: manual.trim() });
  };

  const handleExport = () => {
    const json = JSON.stringify(exportBackup(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `unified-media-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      const parsed = JSON.parse(txt);
      importBackup(parsed);
      setBackupMsg('Backup restored successfully.');
    } catch (err) {
      setBackupMsg(err instanceof Error ? `Restore failed: ${err.message}` : 'Invalid backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 920 }}>
      <input
        className="input"
        placeholder="Search settings (theme, download folder, reader, player, tracking, backup)..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />

      {match('appearance theme dark light amoled monet') && (
        <section style={{ padding: 18, borderRadius: 14, background: 'var(--surface)', border: '1px solid var(--outline)', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Appearance & Mihon Themes (15 Themes)</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {(['light', 'dark', 'system'] as ThemeMode[]).map((m) => (
              <button key={m} type="button" className={`pill ${settings.themeMode === m ? 'active' : ''}`} onClick={() => updateSettings({ themeMode: m })}>
                {m.toUpperCase()}
              </button>
            ))}
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, marginLeft: 8 }}>
              <input
                type="checkbox"
                checked={settings.pureBlackAmoled}
                onChange={(e) => updateSettings({ pureBlackAmoled: e.target.checked })}
              />
              Pure Black (AMOLED)
            </label>
            {settings.themeId === 'monet' && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                Monet Accent:
                <input
                  type="color"
                  value={settings.monetAccentHex}
                  onChange={(e) => updateSettings({ monetAccentHex: e.target.value })}
                />
              </label>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))', gap: 10 }}>
            {THEME_LIST.map((t) => {
              const selected = settings.themeId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateSettings({ themeId: t.id })}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: selected ? `2px solid var(--primary)` : '1px solid var(--outline)',
                    background: 'var(--surface-var)',
                    color: 'var(--on-surface)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ width: 18, height: 18, borderRadius: 999, background: t.dark.primary, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, fontWeight: selected ? 700 : 500 }}>{t.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {match('downloads storage folder path') && (
        <section style={{ padding: 18, borderRadius: 14, background: 'var(--surface)', border: '1px solid var(--outline)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Downloads & Local Storage Folder</h3>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input
              className="input"
              value={settings.downloads.baseFolder}
              onChange={(e) => updateDownloadSettings({ baseFolder: e.target.value })}
            />
            <button type="button" className="btn-primary" style={{ whiteSpace: 'nowrap' }} onClick={handlePickFolder}>
              <FolderOpen size={15} /> Choose Folder
            </button>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={settings.downloads.useMediaSubfolders}
              onChange={(e) => updateDownloadSettings({ useMediaSubfolders: e.target.checked })}
            />
            Organize into Movies/, Anime/, Manga/ subfolders
          </label>
        </section>
      )}

      {match('reader manga webtoon paged') && (
        <section style={{ padding: 18, borderRadius: 14, background: 'var(--surface)', border: '1px solid var(--outline)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Manga Reader (Mihon)</h3>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              className="input"
              style={{ width: 220 }}
              value={settings.reader.mode}
              onChange={(e) => updateReaderSettings({ mode: e.target.value as ReaderMode })}
            >
              <option value="paged_ltr">Paged (Left to Right)</option>
              <option value="paged_rtl">Paged (Right to Left)</option>
              <option value="webtoon">Webtoon (Long-strip)</option>
            </select>
            <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={settings.reader.showPageNumber}
                onChange={(e) => updateReaderSettings({ showPageNumber: e.target.checked })}
              />
              Show page number
            </label>
          </div>
        </section>
      )}

      {match('player video subtitles quality speed') && (
        <section style={{ padding: 18, borderRadius: 14, background: 'var(--surface)', border: '1px solid var(--outline)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Video Player & Subtitles (Vega)</h3>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              className="input"
              style={{ width: 160 }}
              value={settings.player.defaultQuality}
              onChange={(e) => updatePlayerSettings({ defaultQuality: e.target.value as typeof settings.player.defaultQuality })}
            >
              <option value="auto">Auto Quality</option>
              <option value="1080p">1080p</option>
              <option value="720p">720p</option>
              <option value="480p">480p</option>
            </select>
            <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={settings.player.autoPlayNext}
                onChange={(e) => updatePlayerSettings({ autoPlayNext: e.target.checked })}
              />
              Auto-play next episode
            </label>
          </div>
        </section>
      )}

      {match('tracking anilist mal kitsu security incognito nsfw backup') && (
        <section style={{ padding: 18, borderRadius: 14, background: 'var(--surface)', border: '1px solid var(--outline)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Tracking, Security & Backup</h3>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={settings.tracking.anilistConnected}
                onChange={(e) => updateTrackingSettings({ anilistConnected: e.target.checked })}
              />
              AniList Sync
            </label>
            <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={settings.tracking.malConnected}
                onChange={(e) => updateTrackingSettings({ malConnected: e.target.checked })}
              />
              MyAnimeList Sync
            </label>
            <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={settings.security.incognitoMode}
                onChange={(e) => updateSecuritySettings({ incognitoMode: e.target.checked })}
              />
              Incognito Mode
            </label>
            <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={settings.security.hideNsfwExtensions}
                onChange={(e) => updateSecuritySettings({ hideNsfwExtensions: e.target.checked })}
              />
              Hide NSFW Extensions
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 4, alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn-secondary" onClick={handleExport}>
              <Download size={14} /> Export JSON Backup
            </button>
            <label className="btn-secondary" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Restore JSON Backup
              <input type="file" accept=".json" hidden onChange={handleImport} />
            </label>
            {backupMsg && <span style={{ fontSize: 12, color: 'var(--primary)' }}>{backupMsg}</span>}
          </div>
        </section>
      )}
    </div>
  );
};
