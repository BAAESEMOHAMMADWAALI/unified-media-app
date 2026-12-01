export type MediaType = 'movie' | 'anime' | 'manga';

export type SearchScope = 'current' | 'all';

export interface StreamSource {
  id: string;
  label: string;
  quality: string;
  url: string;
  type: 'mp4' | 'hls' | 'torrent';
  headers?: Record<string, string>;
}

export interface SubtitleTrack {
  id: string;
  language: string;
  label: string;
  url: string;
}

export interface Episode {
  id: string;
  number: number;
  season?: number;
  title: string;
  durationMinutes?: number;
  airDate?: string;
  thumbnailUrl?: string;
  watched?: boolean;
  progressSeconds?: number;
  streams: StreamSource[];
  subtitles?: SubtitleTrack[];
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  scanlator?: string;
  uploadedAt?: string;
  read?: boolean;
  lastPageRead?: number;
  pages: string[];
}

export interface MediaItem {
  id: string;
  sourceId: string;
  mediaType: MediaType;
  title: string;
  coverUrl: string;
  backdropUrl?: string;
  synopsis: string;
  genres: string[];
  status: 'Ongoing' | 'Completed' | 'Released' | 'Hiatus';
  authorOrDirector?: string;
  year?: number;
  rating?: number;
  episodes?: Episode[];
  chapters?: Chapter[];
}

export interface SearchResultGroup {
  sourceId: string;
  sourceName: string;
  sourceLang: string;
  mediaType: MediaType;
  items: MediaItem[];
  error?: string;
}

export interface SourceExtension {
  id: string;
  name: string;
  mediaType: MediaType;
  lang: string;
  version: string;
  iconText: string;
  repoUrl?: string;
  enabled: boolean;
  pinned: boolean;
  priority: number;
  isNsfw?: boolean;
  runtime: 'sample' | 'js-sandbox';
  /** JS module source code for Phase 2 sandboxed runtime */
  scriptCode?: string;
}

export interface ExtensionRepo {
  id: string;
  name: string;
  url: string;
  mediaTypes: MediaType[];
  enabled: boolean;
}

export interface LibraryCategory {
  id: string;
  name: string;
  mediaType: MediaType;
  order: number;
}

export interface LibraryEntry {
  mediaId: string;
  sourceId: string;
  mediaType: MediaType;
  categoryIds: string[];
  addedAt: number;
  unreadOrUnwatchedCount: number;
  item: MediaItem;
}

export type DownloadStatus = 'queued' | 'downloading' | 'paused' | 'completed' | 'failed';

export interface DownloadTask {
  id: string;
  mediaId: string;
  mediaTitle: string;
  mediaType: MediaType;
  itemTitle: string;
  targetPath: string;
  progress: number;
  status: DownloadStatus;
  sizeBytes?: number;
  createdAt: number;
}
