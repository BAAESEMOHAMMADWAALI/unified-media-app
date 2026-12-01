import type { MediaItem, MediaType, SearchResultGroup, SearchScope, SourceExtension } from '../types/media.js';

export interface SearchProviderRunner {
  search(extension: SourceExtension, query: string): Promise<MediaItem[]>;
}

export interface SearchOptions {
  query: string;
  activeMode: MediaType;
  scope: SearchScope;
  extensions: SourceExtension[];
  onlyWithResults?: boolean;
  hideNsfw?: boolean;
  runner: SearchProviderRunner;
}

/**
 * Mihon-style concurrent source-grouped search.
 * Enforces strict MediaType isolation when scope === 'current',
 * or queries across all 3 (Movies + Anime + Manga) when scope === 'all'.
 */
export async function executeGroupedSearch(options: SearchOptions): Promise<SearchResultGroup[]> {
  const trimmed = options.query.trim();
  if (!trimmed) return [];

  const eligibleExtensions = options.extensions
    .filter((ext) => ext.enabled)
    .filter((ext) => (options.hideNsfw ? !ext.isNsfw : true))
    .filter((ext) => (options.scope === 'all' ? true : ext.mediaType === options.activeMode))
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return a.priority - b.priority;
    });

  const groups = await Promise.all(
    eligibleExtensions.map(async (ext): Promise<SearchResultGroup> => {
      try {
        const rawItems = await options.runner.search(ext, trimmed);
        // Enforce strict mediaType match per extension
        const items = rawItems.filter((item) => item.mediaType === ext.mediaType);
        return {
          sourceId: ext.id,
          sourceName: ext.name,
          sourceLang: ext.lang,
          mediaType: ext.mediaType,
          items,
        };
      } catch (err) {
        return {
          sourceId: ext.id,
          sourceName: ext.name,
          sourceLang: ext.lang,
          mediaType: ext.mediaType,
          items: [],
          error: err instanceof Error ? err.message : 'Search failed',
        };
      }
    }),
  );

  if (options.onlyWithResults) {
    return groups.filter((g) => g.items.length > 0);
  }
  return groups;
}
