import type { MediaType, SourceExtension } from '../types/media.js';
import { isSafeHttpUrl } from './pluginRuntime.js';

interface RawManifestEntry {
  id?: string;
  name?: string;
  display_name?: string;
  mediaType?: MediaType;
  type?: MediaType;
  lang?: string;
  version?: string;
  scriptUrl?: string;
  url?: string;
  scriptCode?: string;
  isNsfw?: boolean;
}

/**
 * Fetches an extension repository manifest (Vega-style or Mihon-JS JSON)
 * and converts entries into SourceExtension objects ready for installation.
 */
export async function fetchRepoExtensions(repoUrl: string): Promise<SourceExtension[]> {
  if (!isSafeHttpUrl(repoUrl)) {
    throw new Error('Repository URL must be a valid public http:// or https:// URL.');
  }

  const res = await fetch(repoUrl, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) {
    throw new Error(`Failed to fetch repo manifest (HTTP ${res.status})`);
  }

  const data = (await res.json()) as RawManifestEntry[] | { extensions?: RawManifestEntry[]; providers?: RawManifestEntry[] };
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data.extensions)
      ? data.extensions
      : Array.isArray(data.providers)
        ? data.providers
        : [];

  return list
    .filter((entry) => Boolean(entry.name || entry.display_name))
    .map((entry, idx) => {
      const name = String(entry.display_name ?? entry.name ?? `Extension ${idx + 1}`);
      const rawType = entry.mediaType ?? entry.type;
      const mediaType: MediaType =
        rawType === 'movie' || rawType === 'anime' || rawType === 'manga' ? rawType : 'movie';

      return {
        id: String(entry.id ?? `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx}`),
        name,
        mediaType,
        lang: String(entry.lang ?? 'EN'),
        version: String(entry.version ?? '1.0.0'),
        iconText: name.slice(0, 2).toUpperCase(),
        repoUrl,
        enabled: true,
        pinned: false,
        priority: idx + 1,
        isNsfw: Boolean(entry.isNsfw),
        runtime: entry.scriptCode ? 'js-sandbox' : 'sample',
        scriptCode: entry.scriptCode,
      };
    });
}
