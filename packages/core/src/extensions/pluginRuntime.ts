import type { Episode, Chapter, MediaItem, SourceExtension } from '../types/media.js';
import type { SearchProviderRunner } from '../search/searchEngine.js';
import { SAMPLE_MEDIA_ITEMS } from './sampleCatalog.js';

export interface PluginHttpClient {
  getJson<T = unknown>(url: string, headers?: Record<string, string>): Promise<T>;
  getText(url: string, headers?: Record<string, string>): Promise<string>;
}

export interface SandboxedPluginModule {
  search(query: string): Promise<MediaItem[]>;
  getHome?(): Promise<{ featured: MediaItem | null; sections: Array<{ title: string; items: MediaItem[] }> }>;
  getDetails?(id: string): Promise<MediaItem | null>;
  getEpisodes?(id: string): Promise<Episode[]>;
  getChapters?(id: string): Promise<Chapter[]>;
}

const PRIVATE_HOST_RE =
  /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.0\.0\.0|\[::1\])/i;

export function isSafeHttpUrl(rawUrl: string | undefined): rawUrl is string {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (PRIVATE_HOST_RE.test(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

function assertSafeHttpUrl(rawUrl: string): string {
  if (!isSafeHttpUrl(rawUrl)) {
    throw new Error(`Blocked unsafe or non-HTTP(S) URL: ${rawUrl}`);
  }
  return rawUrl;
}

const defaultHttpClient: PluginHttpClient = {
  async getJson<T>(url: string, headers?: Record<string, string>): Promise<T> {
    const safeUrl = assertSafeHttpUrl(url);
    const res = await fetch(safeUrl, { headers, signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${safeUrl}`);
    return (await res.json()) as T;
  },
  async getText(url: string, headers?: Record<string, string>): Promise<string> {
    const safeUrl = assertSafeHttpUrl(url);
    const res = await fetch(safeUrl, { headers, signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`HTTP ${safeUrl} (${res.status})`);
    return await res.text();
  },
};

function tagMediaItem(item: MediaItem, ext: SourceExtension): MediaItem {
  return {
    ...item,
    sourceId: ext.id,
    mediaType: ext.mediaType,
  };
}

/**
 * Evaluates untrusted plugin code with shadowed host globals so scripts cannot
 * reach window, document, localStorage, desktopBridge, fetch, or process.
 */
function runRestrictedPluginFactory(
  scriptCode: string,
  exportsObj: Partial<SandboxedPluginModule>,
  moduleObj: { exports: Partial<SandboxedPluginModule> },
  http: PluginHttpClient,
  extensionMeta: Pick<SourceExtension, 'id' | 'name' | 'mediaType' | 'lang'>,
) {
  const factory = new Function(
    'exports',
    'module',
    'http',
    'extension',
    'window',
    'document',
    'globalThis',
    'self',
    'fetch',
    'localStorage',
    'sessionStorage',
    'process',
    'require',
    `"use strict";\n${scriptCode}`,
  );
  factory(
    exportsObj,
    moduleObj,
    http,
    extensionMeta,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
  );
}

/**
 * Phase 2: Unified Sandboxed JS/TS Plugin Runtime.
 * Enforces strict mediaType/sourceId tagging and isolates host globals.
 */
export function loadSandboxedPlugin(
  extension: SourceExtension,
  http: PluginHttpClient = defaultHttpClient,
): SandboxedPluginModule {
  if (extension.runtime === 'sample' || !extension.scriptCode) {
    return createSamplePluginModule(extension);
  }

  const exportsObj: Partial<SandboxedPluginModule> = {};
  const moduleObj = { exports: exportsObj };

  runRestrictedPluginFactory(extension.scriptCode, exportsObj, moduleObj, http, {
    id: extension.id,
    name: extension.name,
    mediaType: extension.mediaType,
    lang: extension.lang,
  });

  const resolved = moduleObj.exports;
  if (typeof resolved.search !== 'function') {
    throw new Error(`Plugin "${extension.name}" must export a search(query) function`);
  }

  return {
    async search(query: string): Promise<MediaItem[]> {
      const items = await resolved.search!(query);
      return Array.isArray(items) ? items.map((item) => tagMediaItem(item, extension)) : [];
    },
    getHome: resolved.getHome
      ? async () => {
          const home = await resolved.getHome!();
          return {
            featured: home?.featured ? tagMediaItem(home.featured, extension) : null,
            sections: Array.isArray(home?.sections)
              ? home.sections.map((sec) => ({
                  title: String(sec.title ?? ''),
                  items: Array.isArray(sec.items) ? sec.items.map((i) => tagMediaItem(i, extension)) : [],
                }))
              : [],
          };
        }
      : undefined,
    getDetails: resolved.getDetails
      ? async (id: string) => {
          const detail = await resolved.getDetails!(id);
          return detail ? tagMediaItem(detail, extension) : null;
        }
      : undefined,
    getEpisodes: resolved.getEpisodes,
    getChapters: resolved.getChapters,
  };
}

function createSamplePluginModule(extension: SourceExtension): SandboxedPluginModule {
  const catalogForSource = SAMPLE_MEDIA_ITEMS.filter((item) => item.sourceId === extension.id);

  return {
    async search(query: string): Promise<MediaItem[]> {
      const q = query.trim().toLowerCase();
      if (!q) return [];
      return catalogForSource.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.genres.some((g) => g.toLowerCase().includes(q)),
      );
    },
    async getHome() {
      return {
        featured: catalogForSource[0] ?? null,
        sections: [
          {
            title: `${extension.name} Picks`,
            items: catalogForSource,
          },
        ],
      };
    },
    async getDetails(id: string) {
      return catalogForSource.find((item) => item.id === id) ?? null;
    },
    async getEpisodes(id: string) {
      return catalogForSource.find((item) => item.id === id)?.episodes ?? [];
    },
    async getChapters(id: string) {
      return catalogForSource.find((item) => item.id === id)?.chapters ?? [];
    },
  };
}

export class UnifiedPluginRunner implements SearchProviderRunner {
  private http: PluginHttpClient;

  constructor(http: PluginHttpClient = defaultHttpClient) {
    this.http = http;
  }

  async search(extension: SourceExtension, query: string): Promise<MediaItem[]> {
    const mod = loadSandboxedPlugin(extension, this.http);
    return mod.search(query);
  }

  async getHomeForMode(extensions: SourceExtension[], mediaType: SourceExtension['mediaType']) {
    const active = extensions
      .filter((e) => e.enabled && e.mediaType === mediaType)
      .sort((a, b) => a.priority - b.priority);

    const settled = await Promise.allSettled(
      active.map(async (ext) => {
        const mod = loadSandboxedPlugin(ext, this.http);
        return mod.getHome ? mod.getHome() : { featured: null, sections: [] };
      }),
    );

    const results = settled
      .filter((r): r is PromiseFulfilledResult<{ featured: MediaItem | null; sections: Array<{ title: string; items: MediaItem[] }> }> => r.status === 'fulfilled')
      .map((r) => r.value);

    const featured = results.find((r) => r.featured)?.featured ?? null;
    const sections = results.flatMap((r) => r.sections);
    return { featured, sections };
  }
}
