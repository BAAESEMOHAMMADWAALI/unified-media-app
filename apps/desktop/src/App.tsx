import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Clock,
  Download,
  Film,
  Home,
  Puzzle,
  Search,
  Settings,
} from 'lucide-react';
import {
  resolveThemeTokens,
  useAppStore,
  type Chapter,
  type Episode,
  type MediaItem,
  type MediaType,
} from '@unified/core';
import { TopModeSwitcher } from './components/TopModeSwitcher';
import { HomeView } from './components/HomeView';
import { SearchView } from './components/SearchView';
import { LibraryView } from './components/LibraryView';
import { ExtensionsView } from './components/ExtensionsView';
import { DownloadsView } from './components/DownloadsView';
import { SettingsView } from './components/SettingsView';
import { MediaDetailModal } from './components/MediaDetailModal';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { MangaReaderModal } from './components/MangaReaderModal';

type TabId = 'home' | 'library' | 'search' | 'history' | 'extensions' | 'downloads' | 'settings';

function getNavItems(mode: MediaType): Array<{ id: TabId; label: string; icon: React.ReactNode }> {
  if (mode === 'manga') {
    return [
      { id: 'library', label: 'Library', icon: <Bookmark size={17} /> },
      { id: 'home', label: 'Updates & Browse', icon: <Home size={17} /> },
      { id: 'history', label: 'History', icon: <Clock size={17} /> },
      { id: 'search', label: 'Global Search', icon: <Search size={17} /> },
      { id: 'extensions', label: 'Extensions', icon: <Puzzle size={17} /> },
      { id: 'downloads', label: 'Downloads', icon: <Download size={17} /> },
      { id: 'settings', label: 'Settings', icon: <Settings size={17} /> },
    ];
  }
  return [
    { id: 'home', label: mode === 'movie' ? 'Movies Home' : 'Anime Home', icon: <Film size={17} /> },
    { id: 'search', label: 'Search', icon: <Search size={17} /> },
    { id: 'library', label: mode === 'movie' ? 'Watchlist' : 'Anime Library', icon: <Bookmark size={17} /> },
    { id: 'history', label: 'History', icon: <Clock size={17} /> },
    { id: 'extensions', label: 'Extensions', icon: <Puzzle size={17} /> },
    { id: 'downloads', label: 'Downloads', icon: <Download size={17} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={17} /> },
  ];
}

export const App: React.FC = () => {
  const { settings, setActiveMode, history } = useAppStore();
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [playingEpisode, setPlayingEpisode] = useState<{ item: MediaItem; episode: Episode } | null>(null);
  const [readingChapter, setReadingChapter] = useState<{ item: MediaItem; chapter: Chapter } | null>(null);

  useEffect(() => {
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
    const isDark =
      settings.themeMode === 'dark' || (settings.themeMode === 'system' && prefersDark);
    const tokens = resolveThemeTokens(
      settings.themeId,
      isDark,
      settings.pureBlackAmoled,
      settings.monetAccentHex,
    );
    const root = document.documentElement;
    root.style.setProperty('--bg', tokens.background);
    root.style.setProperty('--on-bg', tokens.onBackground);
    root.style.setProperty('--surface', tokens.surface);
    root.style.setProperty('--on-surface', tokens.onSurface);
    root.style.setProperty('--surface-var', tokens.surfaceVariant);
    root.style.setProperty('--on-surface-var', tokens.onSurfaceVariant);
    root.style.setProperty('--primary', tokens.primary);
    root.style.setProperty('--on-primary', tokens.onPrimary);
    root.style.setProperty('--primary-container', tokens.primaryContainer);
    root.style.setProperty('--on-primary-container', tokens.onPrimaryContainer);
    root.style.setProperty('--secondary', tokens.secondary);
    root.style.setProperty('--outline', tokens.outline);
    root.style.setProperty('--error', tokens.error);
  }, [settings.themeId, settings.themeMode, settings.pureBlackAmoled, settings.monetAccentHex]);

  const navItems = getNavItems(settings.activeMode);
  const activeNav = navItems.find((n) => n.id === activeTab) ?? navItems[0];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <TopModeSwitcher
          activeMode={settings.activeMode}
          onSelectMode={(mode) => {
            setActiveMode(mode);
            setActiveTab(mode === 'manga' ? 'library' : 'home');
          }}
        />

        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div style={{ fontSize: 11, opacity: 0.65, padding: '6px 8px' }}>
          Theme: {settings.themeId.replace('_', ' ')}
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <h1 style={{ fontSize: 17, fontWeight: 700 }}>{activeNav.label}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {settings.security.incognitoMode && <span className="pill active">Incognito</span>}
            <button type="button" className="btn-secondary" onClick={() => setActiveTab('search')}>
              <Search size={14} /> Quick Search
            </button>
          </div>
        </header>

        <div className="content-scroll">
          {activeTab === 'home' && <HomeView onSelectMedia={setSelectedMedia} />}
          {activeTab === 'search' && <SearchView onSelectMedia={setSelectedMedia} />}
          {activeTab === 'library' && <LibraryView onSelectMedia={setSelectedMedia} />}
          {activeTab === 'extensions' && <ExtensionsView />}
          {activeTab === 'downloads' && <DownloadsView />}
          {activeTab === 'settings' && <SettingsView />}
          {activeTab === 'history' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {history.filter((h) => h.mediaType === settings.activeMode).length === 0 ? (
                <div style={{ padding: 36, textAlign: 'center', opacity: 0.7 }}>
                  No {settings.activeMode} history yet.
                </div>
              ) : (
                history
                  .filter((h) => h.mediaType === settings.activeMode)
                  .map((h) => (
                    <div
                      key={`${h.mediaId}-${h.timestamp}`}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 10,
                        background: 'var(--surface)',
                        border: '1px solid var(--outline)',
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{h.title}</div>
                        <div style={{ fontSize: 12, opacity: 0.72 }}>{h.subtitle}</div>
                      </div>
                      <span style={{ fontSize: 11, opacity: 0.65 }}>
                        {new Date(h.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))
              )}
            </div>
          )}
        </div>
      </main>

      {selectedMedia && (
        <MediaDetailModal
          item={selectedMedia}
          onClose={() => setSelectedMedia(null)}
          onPlayEpisode={(item, episode) => {
            setSelectedMedia(null);
            setPlayingEpisode({ item, episode });
          }}
          onReadChapter={(item, chapter) => {
            setSelectedMedia(null);
            setReadingChapter({ item, chapter });
          }}
        />
      )}

      {playingEpisode && (
        <VideoPlayerModal
          item={playingEpisode.item}
          episode={playingEpisode.episode}
          onClose={() => setPlayingEpisode(null)}
        />
      )}

      {readingChapter && (
        <MangaReaderModal
          item={readingChapter.item}
          chapter={readingChapter.chapter}
          onClose={() => setReadingChapter(null)}
        />
      )}
    </div>
  );
};
