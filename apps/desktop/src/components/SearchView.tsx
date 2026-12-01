import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search as SearchIcon } from 'lucide-react';
import {
  executeGroupedSearch,
  UnifiedPluginRunner,
  useAppStore,
  type MediaItem,
  type SearchResultGroup,
  type SearchScope,
} from '@unified/core';

interface Props {
  onSelectMedia: (item: MediaItem) => void;
}

const MODE_LABELS = {
  movie: 'Movies Only',
  anime: 'Anime Only',
  manga: 'Manga Only',
};

export const SearchView: React.FC<Props> = ({ onSelectMedia }) => {
  const { settings, extensions, isInLibrary, updateSettings } = useAppStore();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('current');
  const [groups, setGroups] = useState<SearchResultGroup[]>([]);
  const [loading, setLoading] = useState(false);

  const runner = useMemo(() => new UnifiedPluginRunner(), []);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!query.trim()) {
        setGroups([]);
        return;
      }
      setLoading(true);
      const res = await executeGroupedSearch({
        query,
        activeMode: settings.activeMode,
        scope,
        extensions,
        onlyWithResults: settings.onlyShowSearchResultsWithMatches,
        hideNsfw: settings.security.hideNsfwExtensions,
        runner,
      });
      if (!cancelled) {
        setGroups(res);
        setLoading(false);
      }
    };
    const timer = setTimeout(run, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, scope, settings.activeMode, settings.onlyShowSearchResultsWithMatches, settings.security.hideNsfwExtensions, extensions, runner]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 320px' }}>
          <SearchIcon
            size={16}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', opacity: 0.65 }}
          />
          <input
            className="input"
            style={{ paddingLeft: 38 }}
            placeholder={`Search ${scope === 'all' ? 'Movies, Anime & Manga' : MODE_LABELS[settings.activeMode]} (try "Attack on Titan", "One Piece", "Dune")...`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <button
          type="button"
          className={`pill ${scope === 'current' ? 'active' : ''}`}
          onClick={() => setScope('current')}
        >
          {MODE_LABELS[settings.activeMode]}
        </button>

        <button
          type="button"
          className={`pill ${scope === 'all' ? 'active' : ''}`}
          onClick={() => setScope('all')}
        >
          All 3 (Movies + Anime + Manga)
        </button>

        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={settings.onlyShowSearchResultsWithMatches}
            onChange={(e) => updateSettings({ onlyShowSearchResultsWithMatches: e.target.checked })}
          />
          Hide empty sources
        </label>
      </div>

      {!query.trim() && (
        <div style={{ padding: 36, textAlign: 'center', border: '1px dashed var(--outline)', borderRadius: 14, opacity: 0.8 }}>
          <p style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Mihon-Style Source-Grouped Search</p>
          <p style={{ fontSize: 13 }}>
            Currently scoped to <strong>{scope === 'all' ? 'All 3 Media Types' : MODE_LABELS[settings.activeMode]}</strong>.
            Try searching <em>"Attack on Titan"</em> or <em>"One Piece"</em> and toggle between modes!
          </p>
        </div>
      )}

      {loading && <div style={{ fontSize: 13, opacity: 0.7 }}>Querying enabled extensions...</div>}

      {!loading && query.trim() && groups.length === 0 && (
        <div style={{ padding: 28, textAlign: 'center', opacity: 0.75 }}>
          No matches found in {scope === 'all' ? 'any enabled extension' : MODE_LABELS[settings.activeMode]}.
        </div>
      )}

      {groups.map((group) => (
        <section key={group.sourceId} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>{group.sourceName}</h3>
              <span className="pill" style={{ padding: '2px 8px', fontSize: 11 }}>{group.sourceLang}</span>
              <span
                className="pill active"
                style={{ padding: '2px 8px', fontSize: 10, textTransform: 'uppercase' }}
              >
                {group.mediaType}
              </span>
            </div>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, opacity: 0.75 }}>
              {group.items.length} result{group.items.length === 1 ? '' : 's'} <ArrowRight size={14} />
            </span>
          </div>

          {group.items.length === 0 ? (
            <div style={{ fontSize: 12, opacity: 0.6, padding: '8px 0' }}>
              {group.error ? `Error: ${group.error}` : 'No results from this source.'}
            </div>
          ) : (
            <div className="carousel-row">
              {group.items.map((item) => (
                <div key={item.id} className="media-card" onClick={() => onSelectMedia(item)}>
                  <div className="media-poster">
                    <img src={item.coverUrl} alt={item.title} />
                    {scope === 'all' && <span className="badge-overlay">{item.mediaType.toUpperCase()}</span>}
                    {isInLibrary(item.id) && <span className="badge-library">In Library</span>}
                  </div>
                  <div style={{ padding: '8px 10px' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: 11, opacity: 0.68, marginTop: 2 }}>
                      {item.year ?? item.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
};
