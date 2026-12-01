import type { MediaType } from '../types/media.js';
import type { DownloadSettings } from '../types/settings.js';

const MEDIA_SUBFOLDER: Record<MediaType, string> = {
  movie: 'Movies',
  anime: 'Anime',
  manga: 'Manga',
};

const WINDOWS_RESERVED_RE = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

export function sanitizeFileName(name: string): string {
  let safe = name
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/[. ]+$/g, '')
    .trim();

  if (!safe || safe === '.' || safe === '..' || WINDOWS_RESERVED_RE.test(safe)) {
    safe = `_${safe || 'untitled'}`;
  }
  return safe;
}

export function resolveDownloadPath(
  settings: DownloadSettings,
  mediaType: MediaType,
  mediaTitle: string,
  itemTitle: string,
): string {
  const base = settings.baseFolder.replace(/[\\/]+$/, '');
  const sep = base.includes('\\') ? '\\' : '/';
  const safeMedia = sanitizeFileName(mediaTitle);
  const safeItem = sanitizeFileName(itemTitle);

  if (settings.useMediaSubfolders) {
    return `${base}${sep}${MEDIA_SUBFOLDER[mediaType]}${sep}${safeMedia}${sep}${safeItem}`;
  }
  return `${base}${sep}${safeMedia}${sep}${safeItem}`;
}

export interface StorageAdapter {
  pickDirectory(): Promise<string | null>;
  getDiskStats(folderPath: string): Promise<{ freeBytes: number; totalBytes: number; usedByDownloadsBytes: number }>;
  ensureDirectory(folderPath: string): Promise<void>;
}
