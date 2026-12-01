import type { MediaType, SourceExtension } from '../types/media.js';
import { isSafeHttpUrl } from './pluginRuntime.js';

function toTitleCase(host: string): string {
  const clean = host.replace(/^www\./i, '').split('.')[0] ?? 'Site';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

/**
 * Automatically generates a standard-template Sandboxed JS Extension from any
 * HTTP(S) website URL for Movies, Anime, or Manga without manual coding.
 */
export function generateExtensionFromUrl(
  rawUrl: string,
  mediaType: MediaType,
  customName?: string,
): SourceExtension {
  const trimmed = rawUrl.trim();
  if (!isSafeHttpUrl(trimmed)) {
    throw new Error('Please enter a valid public http:// or https:// website URL.');
  }

  const parsed = new URL(trimmed);
  const baseUrl = `${parsed.protocol}//${parsed.host}`;
  const name = customName?.trim() || toTitleCase(parsed.hostname);
  const iconText = name.slice(0, 2).toUpperCase();

  const scriptCode = `
const BASE_URL = ${JSON.stringify(baseUrl)};
const MEDIA_TYPE = ${JSON.stringify(mediaType)};

function extractCards(html, query) {
  const results = [];
  const seen = new Set();
  const linkRe = /<a[^>]+href=["']([^"']+)["'][^>]*>([\\s\\S]*?)<\\/a>/gi;
  let m;
  while ((m = linkRe.exec(html)) !== null && results.length < 20) {
    const href = m[1];
    const inner = m[2];
    const imgMatch = inner.match(/<img[^>]+(?:src|data-src)=["']([^"']+)["']/i);
    const titleMatch = inner.match(/title=["']([^"']+)["']/i) || inner.match(/alt=["']([^"']+)["']/i);
    const textTitle = inner.replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim();
    const title = (titleMatch && titleMatch[1]) || textTitle;
    if (!title || title.length < 2 || seen.has(title)) continue;
    if (query && !title.toLowerCase().includes(query.toLowerCase()) && !href.toLowerCase().includes(query.toLowerCase())) continue;
    seen.add(title);
    const fullUrl = href.startsWith('http') ? href : BASE_URL + (href.startsWith('/') ? '' : '/') + href;
    const cover = imgMatch ? (imgMatch[1].startsWith('http') ? imgMatch[1] : BASE_URL + imgMatch[1]) : 'https://placehold.co/400x600/1a1c23/e4e2e6?text=' + encodeURIComponent(title.slice(0, 18));
    results.push({
      id: fullUrl,
      title: title.slice(0, 80),
      coverUrl: cover,
      synopsis: 'Fetched from ' + BASE_URL,
      genres: [MEDIA_TYPE.toUpperCase()],
      status: 'Released'
    });
  }
  return results;
}

exports.search = async function(query) {
  const q = encodeURIComponent(query.trim());
  const candidates = [
    BASE_URL + '/?s=' + q,
    BASE_URL + '/search?q=' + q,
    BASE_URL + '/search?keyword=' + q
  ];
  for (const url of candidates) {
    try {
      const html = await http.getText(url);
      const items = extractCards(html, query);
      if (items.length > 0) return items;
    } catch (_) {}
  }
  return [];
};

exports.getHome = async function() {
  try {
    const html = await http.getText(BASE_URL);
    const items = extractCards(html, '');
    return {
      featured: items[0] || null,
      sections: [{ title: ${JSON.stringify(name)} + ' Latest', items }]
    };
  } catch (_) {
    return { featured: null, sections: [] };
  }
};
`.trim();

  return {
    id: `auto-${parsed.hostname.replace(/[^a-z0-9]/gi, '-')}-${Date.now()}`,
    name,
    mediaType,
    lang: 'AUTO',
    version: '1.0.0',
    iconText,
    repoUrl: baseUrl,
    enabled: true,
    pinned: true,
    priority: 1,
    runtime: 'js-sandbox',
    scriptCode,
  };
}
