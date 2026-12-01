import test from 'node:test';
import assert from 'node:assert/strict';
import {
  executeGroupedSearch,
  generateExtensionFromUrl,
  loadSandboxedPlugin,
  resolveDownloadPath,
  resolveThemeTokens,
  SAMPLE_EXTENSIONS,
  THEME_LIST,
  UnifiedPluginRunner,
  DEFAULT_SETTINGS,
} from './index.js';

const runner = new UnifiedPluginRunner();

test('Search enforces strict mode isolation for Movies, Anime, and Manga', async () => {
  const movieGroups = await executeGroupedSearch({
    query: 'Attack on Titan',
    activeMode: 'movie',
    scope: 'current',
    extensions: SAMPLE_EXTENSIONS,
    onlyWithResults: true,
    runner,
  });
  assert.ok(movieGroups.length > 0);
  assert.ok(movieGroups.every((g) => g.mediaType === 'movie'));
  assert.ok(movieGroups.every((g) => g.items.every((i) => i.mediaType === 'movie')));

  const mangaGroups = await executeGroupedSearch({
    query: 'One Piece',
    activeMode: 'manga',
    scope: 'current',
    extensions: SAMPLE_EXTENSIONS,
    onlyWithResults: true,
    runner,
  });
  assert.ok(mangaGroups.length > 0);
  assert.ok(mangaGroups.every((g) => g.mediaType === 'manga'));
});

test('Search with scope=all returns Movies, Anime, and Manga grouped by source', async () => {
  const allGroups = await executeGroupedSearch({
    query: 'Attack on Titan',
    activeMode: 'movie',
    scope: 'all',
    extensions: SAMPLE_EXTENSIONS,
    onlyWithResults: true,
    runner,
  });
  const types = new Set(allGroups.map((g) => g.mediaType));
  assert.deepEqual(types, new Set(['movie', 'anime', 'manga']));
});

test('All 15 Mihon themes resolve with AMOLED pure black support', () => {
  assert.equal(THEME_LIST.length, 15);
  const amoled = resolveThemeTokens('midnight_dusk', true, true);
  assert.equal(amoled.background, '#000000');
  const monet = resolveThemeTokens('monet', false, false, '#FF5500');
  assert.equal(monet.primary, '#FF5500');
});

test('Download path resolves media subfolders cleanly', () => {
  const path = resolveDownloadPath(DEFAULT_SETTINGS.downloads, 'manga', 'One Piece', 'Chapter 1');
  assert.equal(path, 'UnifiedMedia/Manga/One Piece/Chapter 1');
  const winPath = resolveDownloadPath(
    { ...DEFAULT_SETTINGS.downloads, baseFolder: 'C:\\Users\\Downloads\\UnifiedMedia' },
    'manga',
    'One Piece',
    'Chapter 1',
  );
  assert.equal(winPath, 'C:\\Users\\Downloads\\UnifiedMedia\\Manga\\One Piece\\Chapter 1');
});

test('Phase 2 Sandboxed JS Plugin Runtime executes custom plugin code', async () => {
  const customExt = {
    id: 'custom-js-movie',
    name: 'Custom JS Movie',
    mediaType: 'movie' as const,
    lang: 'EN',
    version: '1.0.0',
    iconText: 'CJ',
    enabled: true,
    pinned: false,
    priority: 1,
    runtime: 'js-sandbox' as const,
    scriptCode: `
      exports.search = async function(q) {
        return [{
          id: 'cj-1',
          title: 'Sandboxed: ' + q,
          coverUrl: 'https://example.com/c.jpg',
          synopsis: 'Test',
          genres: ['Sci-Fi'],
          status: 'Released'
        }];
      };
    `,
  };
  const mod = loadSandboxedPlugin(customExt);
  const results = await mod.search('Matrix');
  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'Sandboxed: Matrix');
  assert.equal(results[0].mediaType, 'movie');
  assert.equal(results[0].sourceId, 'custom-js-movie');
});

test('Auto-Extension Generator creates a valid sandboxed extension from a URL', () => {
  const ext = generateExtensionFromUrl('https://example-cinema.com', 'movie');
  assert.equal(ext.name, 'Example-cinema');
  assert.equal(ext.mediaType, 'movie');
  assert.equal(ext.runtime, 'js-sandbox');
  const mod = loadSandboxedPlugin(ext);
  assert.equal(typeof mod.search, 'function');
  assert.equal(typeof mod.getHome, 'function');
});
