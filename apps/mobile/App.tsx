import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import { ResizeMode, Video } from 'expo-av';
import {
  executeGroupedSearch,
  fetchRepoExtensions,
  generateExtensionFromUrl,
  resolveThemeTokens,
  setDownloadExecutor,
  setStoreStorageAdapter,
  THEME_LIST,
  UnifiedPluginRunner,
  useAppStore,
  type Chapter,
  type Episode,
  type MediaItem,
  type MediaType,
  type ReaderMode,
  type SearchResultGroup,
  type SearchScope,
} from '@unified/core';

setStoreStorageAdapter({
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
});

setDownloadExecutor(async ({ task, sourceUrl, onProgress }) => {
  onProgress(15);
  if (!sourceUrl) {
    onProgress(100);
    return;
  }
  const destDir = `${FileSystem.documentDirectory}UnifiedMedia/${task.mediaType}/`;
  await FileSystem.makeDirectoryAsync(destDir, { intermediates: true });
  const fileUri = `${destDir}${task.id}.mp4`;
  const dl = FileSystem.createDownloadResumable(sourceUrl, fileUri, {}, (p) => {
    if (p.totalBytesExpectedToWrite > 0) {
      const pct = Math.min(99, Math.round((p.totalBytesWritten / p.totalBytesExpectedToWrite) * 100));
      onProgress(pct);
    }
  });
  await dl.downloadAsync();
  onProgress(100);
});

type MobileTab = 'home' | 'search' | 'library' | 'extensions' | 'downloads' | 'settings';

export default function App() {
  const {
    settings,
    extensions,
    repos,
    library,
    downloads,
    setActiveMode,
    updateSettings,
    updateReaderSettings,
    updateDownloadSettings,
    toggleExtension,
    togglePinExtension,
    installExtension,
    addRepo,
    toggleLibraryItem,
    isInLibrary,
    enqueueDownload,
    removeDownload,
    recordHistory,
  } = useAppStore();

  const [tab, setTab] = useState<MobileTab>('home');
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('current');
  const [groups, setGroups] = useState<SearchResultGroup[]>([]);
  const [featured, setFeatured] = useState<MediaItem | null>(null);
  const [homeItems, setHomeItems] = useState<MediaItem[]>([]);

  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [playingEpisode, setPlayingEpisode] = useState<{ item: MediaItem; episode: Episode } | null>(null);
  const [readingChapter, setReadingChapter] = useState<{ item: MediaItem; chapter: Chapter } | null>(null);
  const [pageIdx, setPageIdx] = useState(0);

  const [siteUrl, setSiteUrl] = useState('');
  const [siteType, setSiteType] = useState<MediaType>(settings.activeMode);
  const [repoInput, setRepoInput] = useState('');

  const runner = useMemo(() => new UnifiedPluginRunner(), []);
  const tokens = resolveThemeTokens(
    settings.themeId,
    settings.themeMode !== 'light',
    settings.pureBlackAmoled,
    settings.monetAccentHex,
  );

  useEffect(() => {
    let cancelled = false;
    runner
      .getHomeForMode(extensions, settings.activeMode)
      .then((data) => {
        if (!cancelled) {
          setFeatured(data.featured);
          setHomeItems(data.sections.flatMap((s) => s.items));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFeatured(null);
          setHomeItems([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [extensions, settings.activeMode, runner]);

  useEffect(() => {
    let cancelled = false;
    if (!query.trim()) {
      setGroups([]);
      return;
    }
    const timer = setTimeout(() => {
      executeGroupedSearch({
        query,
        activeMode: settings.activeMode,
        scope,
        extensions,
        onlyWithResults: settings.onlyShowSearchResultsWithMatches,
        hideNsfw: settings.security.hideNsfwExtensions,
        runner,
      })
        .then((res) => {
          if (!cancelled) setGroups(res);
        })
        .catch(() => {
          if (!cancelled) setGroups([]);
        });
    }, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, scope, settings.activeMode, settings.onlyShowSearchResultsWithMatches, settings.security.hideNsfwExtensions, extensions, runner]);

  const pickAndroidDownloadFolder = async () => {
    try {
      const perm = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
      if (perm.granted) {
        updateDownloadSettings({ baseFolder: perm.directoryUri });
        Alert.alert('Download Folder Updated', perm.directoryUri);
      }
    } catch {
      Alert.alert('Storage Error', 'Could not open Android folder picker.');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
      {/* Top-Left Mode Switcher Header */}
      <View style={[styles.header, { backgroundColor: tokens.surface, borderBottomColor: tokens.outline }]}>
        <TouchableOpacity
          style={[styles.modeBtn, { backgroundColor: tokens.primaryContainer }]}
          onPress={() => setModeMenuOpen((v) => !v)}
        >
          <Text style={{ color: tokens.onPrimaryContainer, fontWeight: '800' }}>
            {settings.activeMode.toUpperCase()} ▾
          </Text>
        </TouchableOpacity>
        <Text style={{ color: tokens.onSurface, fontWeight: '700', fontSize: 15 }}>
          {tab.toUpperCase()}
        </Text>
      </View>

      {modeMenuOpen && (
        <View style={[styles.modeDropdown, { backgroundColor: tokens.surfaceVariant, borderColor: tokens.outline }]}>
          {(['movie', 'anime', 'manga'] as MediaType[]).map((m) => (
            <TouchableOpacity
              key={m}
              style={[
                styles.modeOption,
                m === settings.activeMode && { backgroundColor: tokens.primary, borderRadius: 8 },
              ]}
              onPress={() => {
                setActiveMode(m);
                setSiteType(m);
                setModeMenuOpen(false);
              }}
            >
              <Text
                style={{
                  color: m === settings.activeMode ? tokens.onPrimary : tokens.onSurface,
                  fontWeight: '700',
                }}
              >
                {m.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <ScrollView style={{ flex: 1, padding: 14 }}>
        {tab === 'home' && (
          <View style={{ gap: 14, paddingBottom: 24 }}>
            {featured && (
              <TouchableOpacity
                style={[styles.heroCard, { backgroundColor: tokens.surface, borderColor: tokens.outline }]}
                onPress={() => setSelectedMedia(featured)}
              >
                <Image source={{ uri: featured.backdropUrl ?? featured.coverUrl }} style={styles.heroImg} />
                <View style={{ padding: 12, gap: 4 }}>
                  <Text style={{ color: tokens.primary, fontSize: 11, fontWeight: '800' }}>
                    FEATURED {featured.mediaType.toUpperCase()}
                  </Text>
                  <Text style={{ color: tokens.onSurface, fontSize: 18, fontWeight: '800' }}>
                    {featured.title}
                  </Text>
                  <Text style={{ color: tokens.onSurfaceVariant, fontSize: 12 }} numberOfLines={2}>
                    {featured.synopsis}
                  </Text>
                </View>
              </TouchableOpacity>
            )}

            {homeItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.rowCard, { backgroundColor: tokens.surface, borderColor: tokens.outline }]}
                onPress={() => setSelectedMedia(item)}
              >
                <Image source={{ uri: item.coverUrl }} style={styles.thumb} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: tokens.onSurface, fontWeight: '700', fontSize: 15 }}>{item.title}</Text>
                  <Text style={{ color: tokens.onSurfaceVariant, fontSize: 12 }} numberOfLines={2}>
                    {item.synopsis}
                  </Text>
                  <Text style={{ color: tokens.primary, fontSize: 11, fontWeight: '700' }}>
                    {isInLibrary(item.id) ? 'In Library ✓' : 'Tap for details'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {tab === 'search' && (
          <View style={{ gap: 12, paddingBottom: 24 }}>
            <TextInput
              style={[styles.input, { backgroundColor: tokens.surfaceVariant, color: tokens.onSurface, borderColor: tokens.outline }]}
              placeholder={`Search ${scope === 'all' ? 'Movies, Anime & Manga' : settings.activeMode}...`}
              placeholderTextColor={tokens.onSurfaceVariant}
              value={query}
              onChangeText={setQuery}
            />
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <TouchableOpacity
                style={[styles.pill, { backgroundColor: scope === 'current' ? tokens.primary : tokens.surfaceVariant }]}
                onPress={() => setScope('current')}
              >
                <Text style={{ color: scope === 'current' ? tokens.onPrimary : tokens.onSurface, fontWeight: '700' }}>
                  {settings.activeMode.toUpperCase()} Only
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.pill, { backgroundColor: scope === 'all' ? tokens.primary : tokens.surfaceVariant }]}
                onPress={() => setScope('all')}
              >
                <Text style={{ color: scope === 'all' ? tokens.onPrimary : tokens.onSurface, fontWeight: '700' }}>
                  All 3 (Movies + Anime + Manga)
                </Text>
              </TouchableOpacity>
            </View>

            {groups.map((g) => (
              <View key={g.sourceId} style={{ gap: 8 }}>
                <Text style={{ color: tokens.onSurface, fontWeight: '700', fontSize: 14 }}>
                  {g.sourceName} • {g.mediaType.toUpperCase()} ({g.items.length})
                </Text>
                <FlatList
                  horizontal
                  data={g.items}
                  keyExtractor={(i) => i.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity style={{ width: 122, marginRight: 10 }} onPress={() => setSelectedMedia(item)}>
                      <Image source={{ uri: item.coverUrl }} style={{ width: 122, height: 175, borderRadius: 10 }} />
                      <Text style={{ color: tokens.onSurface, fontSize: 12, fontWeight: '600', marginTop: 4 }} numberOfLines={1}>
                        {item.title}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            ))}
          </View>
        )}

        {tab === 'library' && (
          <View style={{ gap: 10, paddingBottom: 24 }}>
            {library.filter((e) => e.mediaType === settings.activeMode).length === 0 ? (
              <Text style={{ color: tokens.onSurfaceVariant, textAlign: 'center', marginTop: 30 }}>
                Your {settings.activeMode} library is empty.
              </Text>
            ) : (
              library
                .filter((e) => e.mediaType === settings.activeMode)
                .map(({ item }) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.rowCard, { backgroundColor: tokens.surface, borderColor: tokens.outline }]}
                    onPress={() => setSelectedMedia(item)}
                  >
                    <Image source={{ uri: item.coverUrl }} style={styles.thumb} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: tokens.onSurface, fontWeight: '700' }}>{item.title}</Text>
                      <Text style={{ color: tokens.onSurfaceVariant, fontSize: 12 }}>{item.status}</Text>
                    </View>
                  </TouchableOpacity>
                ))
            )}
          </View>
        )}

        {tab === 'extensions' && (
          <View style={{ gap: 14, paddingBottom: 24 }}>
            <View style={[styles.box, { backgroundColor: tokens.surface, borderColor: tokens.outline }]}>
              <Text style={{ color: tokens.onSurface, fontWeight: '800', fontSize: 14 }}>
                Add Website Automatically (URL → Extension)
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: tokens.surfaceVariant, color: tokens.onSurface, borderColor: tokens.outline }]}
                placeholder="https://example-cinema.com"
                placeholderTextColor={tokens.onSurfaceVariant}
                value={siteUrl}
                onChangeText={setSiteUrl}
                autoCapitalize="none"
              />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {(['movie', 'anime', 'manga'] as MediaType[]).map((m) => (
                  <TouchableOpacity
                    key={m}
                    style={[styles.pill, { backgroundColor: siteType === m ? tokens.primary : tokens.surfaceVariant }]}
                    onPress={() => setSiteType(m)}
                  >
                    <Text style={{ color: siteType === m ? tokens.onPrimary : tokens.onSurface, fontSize: 12 }}>
                      {m.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity
                style={[styles.pill, { backgroundColor: tokens.primary, alignSelf: 'flex-start' }]}
                onPress={() => {
                  try {
                    const ext = generateExtensionFromUrl(siteUrl, siteType);
                    installExtension(ext);
                    setSiteUrl('');
                    Alert.alert('Extension Installed', `${ext.name} (${ext.mediaType.toUpperCase()})`);
                  } catch (err) {
                    Alert.alert('Invalid URL', err instanceof Error ? err.message : 'Check URL');
                  }
                }}
              >
                <Text style={{ color: tokens.onPrimary, fontWeight: '700' }}>+ Auto-Generate & Install</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.box, { backgroundColor: tokens.surface, borderColor: tokens.outline }]}>
              <Text style={{ color: tokens.onSurface, fontWeight: '700', fontSize: 13 }}>Add Repo Manifest URL</Text>
              <TextInput
                style={[styles.input, { backgroundColor: tokens.surfaceVariant, color: tokens.onSurface, borderColor: tokens.outline }]}
                placeholder="https://raw.githubusercontent.com/.../manifest.json"
                placeholderTextColor={tokens.onSurfaceVariant}
                value={repoInput}
                onChangeText={setRepoInput}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={[styles.pill, { backgroundColor: tokens.primaryContainer, alignSelf: 'flex-start' }]}
                onPress={async () => {
                  try {
                    const list = await fetchRepoExtensions(repoInput.trim());
                    addRepo({
                      id: `repo-${Date.now()}`,
                      name: new URL(repoInput.trim()).hostname,
                      url: repoInput.trim(),
                      mediaTypes: ['movie', 'anime', 'manga'],
                      enabled: true,
                    });
                    list.forEach((ext) => installExtension(ext));
                    setRepoInput('');
                    Alert.alert('Repo Synced', `Loaded ${list.length} extensions`);
                  } catch (err) {
                    Alert.alert('Sync Failed', err instanceof Error ? err.message : 'Invalid repo URL');
                  }
                }}
              >
                <Text style={{ color: tokens.onPrimaryContainer, fontWeight: '700' }}>Sync Repo ({repos.length})</Text>
              </TouchableOpacity>
            </View>

            {extensions
              .filter((e) => e.mediaType === settings.activeMode)
              .map((ext) => (
                <View
                  key={ext.id}
                  style={[styles.rowCard, { backgroundColor: tokens.surface, borderColor: tokens.outline, justifyContent: 'space-between' }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: tokens.onSurface, fontWeight: '700' }}>{ext.name}</Text>
                    <Text style={{ color: tokens.onSurfaceVariant, fontSize: 11 }}>
                      v{ext.version} • {ext.lang} • {ext.runtime}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => togglePinExtension(ext.id)} style={{ paddingHorizontal: 8 }}>
                    <Text style={{ color: ext.pinned ? tokens.primary : tokens.onSurfaceVariant, fontWeight: '700' }}>
                      {ext.pinned ? 'PINNED' : 'Pin'}
                    </Text>
                  </TouchableOpacity>
                  <Switch value={ext.enabled} onValueChange={() => toggleExtension(ext.id)} />
                </View>
              ))}
          </View>
        )}

        {tab === 'downloads' && (
          <View style={{ gap: 12, paddingBottom: 24 }}>
            <Text style={{ color: tokens.onSurfaceVariant, fontSize: 12 }}>
              Folder: {settings.downloads.baseFolder}
            </Text>
            {downloads.length === 0 ? (
              <Text style={{ color: tokens.onSurfaceVariant, textAlign: 'center', marginTop: 30 }}>
                No downloads yet.
              </Text>
            ) : (
              downloads.map((d) => (
                <View key={d.id} style={[styles.rowCard, { backgroundColor: tokens.surface, borderColor: tokens.outline, justifyContent: 'space-between' }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: tokens.onSurface, fontWeight: '700' }}>
                      {d.mediaTitle} — {d.itemTitle}
                    </Text>
                    <Text style={{ color: tokens.primary, fontSize: 12 }}>
                      {d.status.toUpperCase()} ({d.progress}%)
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => removeDownload(d.id)}>
                    <Text style={{ color: tokens.error, fontWeight: '700' }}>Remove</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {tab === 'settings' && (
          <View style={{ gap: 14, paddingBottom: 24 }}>
            <TouchableOpacity style={[styles.pill, { backgroundColor: tokens.primary }]} onPress={pickAndroidDownloadFolder}>
              <Text style={{ color: tokens.onPrimary, fontWeight: '700' }}>
                Pick Android Download Folder (SAF)
              </Text>
            </TouchableOpacity>
            <Text style={{ color: tokens.onSurfaceVariant, fontSize: 12 }}>
              Current: {settings.downloads.baseFolder}
            </Text>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ color: tokens.onSurface, fontWeight: '700' }}>Pure Black (AMOLED)</Text>
              <Switch
                value={settings.pureBlackAmoled}
                onValueChange={(v) => updateSettings({ pureBlackAmoled: v })}
              />
            </View>

            <Text style={{ color: tokens.onSurface, fontWeight: '700' }}>Reader Mode (Manga)</Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {(['paged_ltr', 'paged_rtl', 'webtoon'] as ReaderMode[]).map((rm) => (
                <TouchableOpacity
                  key={rm}
                  style={[styles.pill, { backgroundColor: settings.reader.mode === rm ? tokens.primary : tokens.surfaceVariant }]}
                  onPress={() => updateReaderSettings({ mode: rm })}
                >
                  <Text style={{ color: settings.reader.mode === rm ? tokens.onPrimary : tokens.onSurface, fontSize: 12 }}>
                    {rm}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={{ color: tokens.onSurface, fontWeight: '700', marginTop: 6 }}>
              Mihon Themes ({THEME_LIST.length})
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {THEME_LIST.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={[
                    styles.pill,
                    { backgroundColor: settings.themeId === t.id ? tokens.primary : tokens.surfaceVariant },
                  ]}
                  onPress={() => updateSettings({ themeId: t.id })}
                >
                  <Text style={{ color: settings.themeId === t.id ? tokens.onPrimary : tokens.onSurface, fontSize: 12 }}>
                    {t.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Media Detail Modal */}
      <Modal visible={Boolean(selectedMedia)} animationType="slide" onRequestClose={() => setSelectedMedia(null)}>
        {selectedMedia && (
          <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background, padding: 16 }]}>
            <ScrollView contentContainerStyle={{ gap: 14 }}>
              <TouchableOpacity onPress={() => setSelectedMedia(null)}>
                <Text style={{ color: tokens.primary, fontWeight: '700' }}>← Back</Text>
              </TouchableOpacity>
              <View style={{ flexDirection: 'row', gap: 14 }}>
                <Image source={{ uri: selectedMedia.coverUrl }} style={{ width: 110, height: 165, borderRadius: 10 }} />
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={{ color: tokens.onSurface, fontSize: 20, fontWeight: '800' }}>{selectedMedia.title}</Text>
                  <Text style={{ color: tokens.primary, fontSize: 12, fontWeight: '700' }}>
                    {selectedMedia.mediaType.toUpperCase()} • {selectedMedia.status}
                  </Text>
                  <TouchableOpacity
                    style={[styles.pill, { backgroundColor: tokens.primaryContainer, alignSelf: 'flex-start' }]}
                    onPress={() => toggleLibraryItem(selectedMedia)}
                  >
                    <Text style={{ color: tokens.onPrimaryContainer, fontWeight: '700' }}>
                      {isInLibrary(selectedMedia.id) ? 'In Library ✓' : '+ Add to Library'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={{ color: tokens.onSurfaceVariant, fontSize: 13 }}>{selectedMedia.synopsis}</Text>

              {selectedMedia.episodes?.map((ep) => (
                <View key={ep.id} style={[styles.rowCard, { backgroundColor: tokens.surface, borderColor: tokens.outline, justifyContent: 'space-between' }]}>
                  <Text style={{ color: tokens.onSurface, flex: 1, fontWeight: '600' }}>{ep.title}</Text>
                  <TouchableOpacity
                    style={[styles.pill, { backgroundColor: tokens.surfaceVariant }]}
                    onPress={() => enqueueDownload(selectedMedia, ep.title, ep.streams[0]?.url)}
                  >
                    <Text style={{ color: tokens.onSurface, fontSize: 12 }}>Download</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pill, { backgroundColor: tokens.primary }]}
                    onPress={() => {
                      setSelectedMedia(null);
                      recordHistory(selectedMedia.id, selectedMedia.mediaType, selectedMedia.title, ep.title);
                      setPlayingEpisode({ item: selectedMedia, episode: ep });
                    }}
                  >
                    <Text style={{ color: tokens.onPrimary, fontWeight: '700', fontSize: 12 }}>Play</Text>
                  </TouchableOpacity>
                </View>
              ))}

              {selectedMedia.chapters?.map((ch) => (
                <View key={ch.id} style={[styles.rowCard, { backgroundColor: tokens.surface, borderColor: tokens.outline, justifyContent: 'space-between' }]}>
                  <Text style={{ color: tokens.onSurface, flex: 1, fontWeight: '600' }}>
                    Ch. {ch.number} — {ch.title}
                  </Text>
                  <TouchableOpacity
                    style={[styles.pill, { backgroundColor: tokens.surfaceVariant }]}
                    onPress={() => enqueueDownload(selectedMedia, `Ch ${ch.number}`, ch.pages[0])}
                  >
                    <Text style={{ color: tokens.onSurface, fontSize: 12 }}>Download</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pill, { backgroundColor: tokens.primary }]}
                    onPress={() => {
                      setSelectedMedia(null);
                      setPageIdx(0);
                      recordHistory(selectedMedia.id, 'manga', selectedMedia.title, `Ch. ${ch.number}`);
                      setReadingChapter({ item: selectedMedia, chapter: ch });
                    }}
                  >
                    <Text style={{ color: tokens.onPrimary, fontWeight: '700', fontSize: 12 }}>Read</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>

      {/* Video Player Modal (Movies & Anime) */}
      <Modal visible={Boolean(playingEpisode)} animationType="slide" onRequestClose={() => setPlayingEpisode(null)}>
        {playingEpisode && (
          <SafeAreaView style={[styles.safe, { backgroundColor: '#000', justifyContent: 'center', padding: 12 }]}>
            <TouchableOpacity onPress={() => setPlayingEpisode(null)} style={{ marginBottom: 12 }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>← Close Player</Text>
            </TouchableOpacity>
            <Text style={{ color: '#fff', fontWeight: '700', marginBottom: 8 }}>
              {playingEpisode.item.title} — {playingEpisode.episode.title}
            </Text>
            <Video
              source={{ uri: playingEpisode.episode.streams[0]?.url ?? '' }}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay
              style={{ width: '100%', height: 260, backgroundColor: '#000' }}
            />
          </SafeAreaView>
        )}
      </Modal>

      {/* Manga Reader Modal (Paged & Webtoon) */}
      <Modal visible={Boolean(readingChapter)} animationType="slide" onRequestClose={() => setReadingChapter(null)}>
        {readingChapter && (
          <SafeAreaView style={[styles.safe, { backgroundColor: '#0a0a0d', padding: 12 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <TouchableOpacity onPress={() => setReadingChapter(null)}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>← Close</Text>
              </TouchableOpacity>
              <Text style={{ color: '#fff', fontWeight: '700' }}>
                Ch. {readingChapter.chapter.number} ({settings.reader.mode})
              </Text>
            </View>

            {readingChapter.chapter.pages.length === 0 ? (
              <Text style={{ color: '#aaa', textAlign: 'center', marginTop: 40 }}>No pages available.</Text>
            ) : settings.reader.mode === 'webtoon' ? (
              <ScrollView>
                {readingChapter.chapter.pages.map((uri, i) => (
                  <Image key={i} source={{ uri }} style={{ width: '100%', height: 520, resizeMode: 'contain' }} />
                ))}
              </ScrollView>
            ) : (
              <View style={{ flex: 1, justifyContent: 'space-between' }}>
                <Image
                  source={{ uri: readingChapter.chapter.pages[pageIdx] }}
                  style={{ width: '100%', flex: 1, resizeMode: 'contain' }}
                />
                <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 12 }}>
                  <TouchableOpacity
                    onPress={() => setPageIdx((p) => Math.max(0, p - 1))}
                    style={[styles.pill, { backgroundColor: '#252832' }]}
                  >
                    <Text style={{ color: '#fff' }}>Prev</Text>
                  </TouchableOpacity>
                  <Text style={{ color: '#fff', alignSelf: 'center' }}>
                    {pageIdx + 1} / {readingChapter.chapter.pages.length}
                  </Text>
                  <TouchableOpacity
                    onPress={() =>
                      setPageIdx((p) => Math.min(readingChapter.chapter.pages.length - 1, p + 1))
                    }
                    style={[styles.pill, { backgroundColor: '#252832' }]}
                  >
                    <Text style={{ color: '#fff' }}>Next</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </SafeAreaView>
        )}
      </Modal>

      {/* Bottom Tab Bar */}
      <View style={[styles.tabBar, { backgroundColor: tokens.surface, borderTopColor: tokens.outline }]}>
        {(['home', 'search', 'library', 'extensions', 'downloads', 'settings'] as MobileTab[]).map((t) => (
          <TouchableOpacity key={t} onPress={() => setTab(t)} style={{ paddingVertical: 8, paddingHorizontal: 4 }}>
            <Text style={{ color: tab === t ? tokens.primary : tokens.onSurfaceVariant, fontWeight: '700', fontSize: 10 }}>
              {t.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1 },
  modeBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  modeDropdown: { margin: 10, padding: 8, borderRadius: 10, borderWidth: 1, gap: 6 },
  modeOption: { padding: 10 },
  input: { padding: 10, borderRadius: 10, borderWidth: 1 },
  pill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  box: { padding: 12, borderRadius: 12, borderWidth: 1, gap: 10 },
  heroCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  heroImg: { width: '100%', height: 170 },
  rowCard: { flexDirection: 'row', padding: 10, borderRadius: 12, borderWidth: 1, gap: 10, alignItems: 'center' },
  thumb: { width: 62, height: 92, borderRadius: 8 },
  tabBar: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, paddingVertical: 6 },
});
