import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type {
  DownloadTask,
  ExtensionRepo,
  LibraryCategory,
  LibraryEntry,
  MediaItem,
  MediaType,
  SourceExtension,
} from '../types/media.js';
import type { AppSettings, BackupPayload } from '../types/settings.js';
import { DEFAULT_REPOS, SAMPLE_EXTENSIONS } from '../extensions/sampleCatalog.js';
import { resolveDownloadPath } from '../storage/downloadPath.js';

export const DEFAULT_SETTINGS: AppSettings = {
  activeMode: 'movie',
  themeId: 'tachiyomi',
  themeMode: 'dark',
  pureBlackAmoled: false,
  monetAccentHex: '#3B82F6',
  onlyShowSearchResultsWithMatches: true,
  reader: {
    mode: 'paged_ltr',
    showPageNumber: true,
    keepScreenOn: true,
    tapToTurn: true,
    zoomScale: 1,
  },
  player: {
    defaultQuality: '1080p',
    playbackSpeed: 1,
    autoPlayNext: true,
    subtitleSize: 'medium',
    subtitleLanguage: 'en',
    hardwareAcceleration: true,
  },
  downloads: {
    baseFolder: 'UnifiedMedia',
    useMediaSubfolders: true,
    wifiOnly: false,
    concurrentDownloads: 3,
    deleteAfterReadOrWatch: false,
  },
  tracking: {
    anilistConnected: false,
    malConnected: false,
    kitsuConnected: false,
    autoSyncProgress: true,
  },
  security: {
    appLockEnabled: false,
    incognitoMode: false,
    hideNsfwExtensions: true,
  },
};

const DEFAULT_CATEGORIES: LibraryCategory[] = [
  { id: 'cat-mov-default', name: 'Watchlist', mediaType: 'movie', order: 0 },
  { id: 'cat-mov-fav', name: 'Favorites', mediaType: 'movie', order: 1 },
  { id: 'cat-ani-default', name: 'Watching', mediaType: 'anime', order: 0 },
  { id: 'cat-ani-plan', name: 'Plan to Watch', mediaType: 'anime', order: 1 },
  { id: 'cat-mng-default', name: 'Reading', mediaType: 'manga', order: 0 },
  { id: 'cat-mng-plan', name: 'Plan to Read', mediaType: 'manga', order: 1 },
];

const memoryStorage = new Map<string, string>();
let activeStorageBackend: StateStorage = {
  getItem: (name) => {
    try {
      if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
        return globalThis.localStorage.getItem(name);
      }
    } catch {
      // Fallback to in-memory storage
    }
    return memoryStorage.get(name) ?? null;
  },
  setItem: (name, value) => {
    try {
      if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
        globalThis.localStorage.setItem(name, value);
        return;
      }
    } catch {
      // Fallback to in-memory storage
    }
    memoryStorage.set(name, value);
  },
  removeItem: (name) => {
    try {
      if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
        globalThis.localStorage.removeItem(name);
        return;
      }
    } catch {
      // Fallback to in-memory storage
    }
    memoryStorage.delete(name);
  },
};

export function setStoreStorageAdapter(adapter: StateStorage) {
  activeStorageBackend = adapter;
  void useAppStore.persist.rehydrate();
}

export type DownloadExecutor = (params: {
  task: DownloadTask;
  sourceUrl?: string;
  onProgress: (progress: number) => void;
}) => Promise<void>;

let activeDownloadExecutor: DownloadExecutor | null = null;

export function setDownloadExecutor(executor: DownloadExecutor) {
  activeDownloadExecutor = executor;
}

export interface AppState {
  settings: AppSettings;
  extensions: SourceExtension[];
  repos: ExtensionRepo[];
  categories: LibraryCategory[];
  library: LibraryEntry[];
  downloads: DownloadTask[];
  history: Array<{ mediaId: string; mediaType: MediaType; title: string; subtitle: string; timestamp: number }>;

  setActiveMode: (mode: MediaType) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  updateReaderSettings: (partial: Partial<AppSettings['reader']>) => void;
  updatePlayerSettings: (partial: Partial<AppSettings['player']>) => void;
  updateDownloadSettings: (partial: Partial<AppSettings['downloads']>) => void;
  updateSecuritySettings: (partial: Partial<AppSettings['security']>) => void;
  updateTrackingSettings: (partial: Partial<AppSettings['tracking']>) => void;

  toggleExtension: (id: string) => void;
  togglePinExtension: (id: string) => void;
  moveExtensionPriority: (id: string, delta: -1 | 1) => void;
  installExtension: (ext: SourceExtension) => void;
  addRepo: (repo: ExtensionRepo) => void;
  removeRepo: (id: string) => void;

  toggleLibraryItem: (item: MediaItem, categoryId?: string) => void;
  isInLibrary: (mediaId: string) => boolean;
  addCategory: (name: string, mediaType: MediaType) => void;

  enqueueDownload: (item: MediaItem, itemTitle: string, sourceUrl?: string) => void;
  updateDownloadStatus: (id: string, status: DownloadTask['status'], progress?: number) => void;
  removeDownload: (id: string) => void;

  recordHistory: (mediaId: string, mediaType: MediaType, title: string, subtitle: string) => void;

  exportBackup: () => BackupPayload;
  importBackup: (payload: BackupPayload) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      extensions: SAMPLE_EXTENSIONS,
      repos: DEFAULT_REPOS,
      categories: DEFAULT_CATEGORIES,
      library: [],
      downloads: [],
      history: [],

      setActiveMode: (mode) =>
        set((s) => ({ settings: { ...s.settings, activeMode: mode } })),

      updateSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),

      updateReaderSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, reader: { ...s.settings.reader, ...partial } } })),

      updatePlayerSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, player: { ...s.settings.player, ...partial } } })),

      updateDownloadSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, downloads: { ...s.settings.downloads, ...partial } } })),

      updateSecuritySettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, security: { ...s.settings.security, ...partial } } })),

      updateTrackingSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, tracking: { ...s.settings.tracking, ...partial } } })),

      toggleExtension: (id) =>
        set((s) => ({
          extensions: s.extensions.map((e) => (e.id === id ? { ...e, enabled: !e.enabled } : e)),
        })),

      togglePinExtension: (id) =>
        set((s) => ({
          extensions: s.extensions.map((e) => (e.id === id ? { ...e, pinned: !e.pinned } : e)),
        })),

      moveExtensionPriority: (id, delta) =>
        set((s) => ({
          extensions: s.extensions.map((e) =>
            e.id === id ? { ...e, priority: Math.max(1, e.priority + delta) } : e,
          ),
        })),

      installExtension: (ext) =>
        set((s) => {
          const exists = s.extensions.some((e) => e.id === ext.id);
          return {
            extensions: exists
              ? s.extensions.map((e) => (e.id === ext.id ? ext : e))
              : [...s.extensions, ext],
          };
        }),

      addRepo: (repo) => set((s) => ({ repos: [...s.repos, repo] })),
      removeRepo: (id) => set((s) => ({ repos: s.repos.filter((r) => r.id !== id) })),

      toggleLibraryItem: (item, categoryId) =>
        set((s) => {
          const exists = s.library.some((entry) => entry.mediaId === item.id);
          if (exists) {
            return { library: s.library.filter((entry) => entry.mediaId !== item.id) };
          }
          const defaultCat =
            categoryId ??
            s.categories.find((c) => c.mediaType === item.mediaType)?.id ??
            'default';
          const count = item.chapters?.length ?? item.episodes?.length ?? 1;
          return {
            library: [
              ...s.library,
              {
                mediaId: item.id,
                sourceId: item.sourceId,
                mediaType: item.mediaType,
                categoryIds: [defaultCat],
                addedAt: Date.now(),
                unreadOrUnwatchedCount: count,
                item,
              },
            ],
          };
        }),

      isInLibrary: (mediaId) => get().library.some((e) => e.mediaId === mediaId),

      addCategory: (name, mediaType) =>
        set((s) => ({
          categories: [
            ...s.categories,
            {
              id: `cat-${mediaType}-${Date.now()}`,
              name,
              mediaType,
              order: s.categories.filter((c) => c.mediaType === mediaType).length,
            },
          ],
        })),

      enqueueDownload: (item, itemTitle, sourceUrl) => {
        const s = get();
        const targetPath = resolveDownloadPath(
          s.settings.downloads,
          item.mediaType,
          item.title,
          itemTitle,
        );
        const task: DownloadTask = {
          id: `dl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          mediaId: item.id,
          mediaTitle: item.title,
          mediaType: item.mediaType,
          itemTitle,
          targetPath,
          progress: activeDownloadExecutor ? 0 : 100,
          status: activeDownloadExecutor ? 'downloading' : 'completed',
          sizeBytes: item.mediaType === 'manga' ? 14_500_000 : 320_000_000,
          createdAt: Date.now(),
        };

        set((curr) => ({ downloads: [task, ...curr.downloads] }));

        if (activeDownloadExecutor) {
          activeDownloadExecutor({
            task,
            sourceUrl,
            onProgress: (progress) => get().updateDownloadStatus(task.id, 'downloading', progress),
          })
            .then(() => get().updateDownloadStatus(task.id, 'completed', 100))
            .catch(() => get().updateDownloadStatus(task.id, 'failed'));
        }
      },

      updateDownloadStatus: (id, status, progress) =>
        set((s) => ({
          downloads: s.downloads.map((d) =>
            d.id === id ? { ...d, status, progress: progress ?? d.progress } : d,
          ),
        })),

      removeDownload: (id) =>
        set((s) => ({ downloads: s.downloads.filter((d) => d.id !== id) })),

      recordHistory: (mediaId, mediaType, title, subtitle) =>
        set((s) => {
          if (s.settings.security.incognitoMode) return s;
          const filtered = s.history.filter((h) => h.mediaId !== mediaId);
          return {
            history: [{ mediaId, mediaType, title, subtitle, timestamp: Date.now() }, ...filtered].slice(0, 100),
          };
        }),

      exportBackup: () => {
        const s = get();
        return {
          version: 1,
          exportedAt: new Date().toISOString(),
          settings: s.settings,
          categories: s.categories,
          library: s.library,
          repos: s.repos,
        };
      },

      importBackup: (payload) => {
        if (
          !payload ||
          typeof payload !== 'object' ||
          payload.version !== 1 ||
          !payload.settings ||
          typeof payload.settings !== 'object' ||
          !Array.isArray(payload.categories) ||
          !Array.isArray(payload.library) ||
          !Array.isArray(payload.repos)
        ) {
          throw new Error('Invalid backup format: expected version 1 with settings, categories, library, and repos');
        }

        const mergedSettings: AppSettings = {
          ...DEFAULT_SETTINGS,
          ...payload.settings,
          reader: { ...DEFAULT_SETTINGS.reader, ...(payload.settings.reader ?? {}) },
          player: { ...DEFAULT_SETTINGS.player, ...(payload.settings.player ?? {}) },
          downloads: { ...DEFAULT_SETTINGS.downloads, ...(payload.settings.downloads ?? {}) },
          tracking: { ...DEFAULT_SETTINGS.tracking, ...(payload.settings.tracking ?? {}) },
          security: { ...DEFAULT_SETTINGS.security, ...(payload.settings.security ?? {}) },
        };

        set(() => ({
          settings: mergedSettings,
          categories: payload.categories,
          library: payload.library,
          repos: payload.repos,
        }));
      },
    }),
    {
      name: 'unified-media-app-store',
      storage: createJSONStorage(() => ({
        getItem: (name) => activeStorageBackend.getItem(name),
        setItem: (name, value) => activeStorageBackend.setItem(name, value),
        removeItem: (name) => activeStorageBackend.removeItem(name),
      })),
      partialize: (state) => ({
        settings: state.settings,
        extensions: state.extensions,
        repos: state.repos,
        categories: state.categories,
        library: state.library,
        downloads: state.downloads,
        history: state.history,
      }),
    },
  ),
);
