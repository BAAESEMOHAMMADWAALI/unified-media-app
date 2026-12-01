import type { ExtensionRepo, LibraryCategory, LibraryEntry, MediaType } from './media.js';
import type { ThemeId, ThemeMode } from './theme.js';

export type ReaderMode = 'paged_ltr' | 'paged_rtl' | 'webtoon';

export interface ReaderSettings {
  mode: ReaderMode;
  showPageNumber: boolean;
  keepScreenOn: boolean;
  tapToTurn: boolean;
  zoomScale: number;
}

export interface PlayerSettings {
  defaultQuality: 'auto' | '1080p' | '720p' | '480p';
  playbackSpeed: number;
  autoPlayNext: boolean;
  subtitleSize: 'small' | 'medium' | 'large';
  subtitleLanguage: string;
  hardwareAcceleration: boolean;
}

export interface DownloadSettings {
  baseFolder: string;
  useMediaSubfolders: boolean;
  wifiOnly: boolean;
  concurrentDownloads: number;
  deleteAfterReadOrWatch: boolean;
}

export interface TrackingSettings {
  anilistConnected: boolean;
  malConnected: boolean;
  kitsuConnected: boolean;
  autoSyncProgress: boolean;
}

export interface SecuritySettings {
  appLockEnabled: boolean;
  incognitoMode: boolean;
  hideNsfwExtensions: boolean;
}

export interface AppSettings {
  activeMode: MediaType;
  themeId: ThemeId;
  themeMode: ThemeMode;
  pureBlackAmoled: boolean;
  monetAccentHex: string;
  onlyShowSearchResultsWithMatches: boolean;
  reader: ReaderSettings;
  player: PlayerSettings;
  downloads: DownloadSettings;
  tracking: TrackingSettings;
  security: SecuritySettings;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  settings: AppSettings;
  categories: LibraryCategory[];
  library: LibraryEntry[];
  repos: ExtensionRepo[];
}
