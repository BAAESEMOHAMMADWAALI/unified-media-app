import React, { useEffect, useMemo, useState } from 'react';
import { Play, Plus, Check } from 'lucide-react';
import { isSafeHttpUrl, UnifiedPluginRunner, useAppStore, type MediaItem } from '@unified/core';

interface Props {
  onSelectMedia: (item: MediaItem) => void;
}

export const HomeView: React.FC<Props> = ({ onSelectMedia }) => {
  const { settings, extensions, isInLibrary, toggleLibraryItem } = useAppStore();
  const [featured, setFeatured] = useState<MediaItem | null>(null);
  const [sections, setSections] = useState<Array<{ title: string; items: MediaItem[] }>>([]);
  const runner = useMemo(() => new UnifiedPluginRunner(), []);

  useEffect(() => {
    let cancelled = false;
    runner
      .getHomeForMode(extensions, settings.activeMode)
      .then((data) => {
        if (!cancelled) {
          setFeatured(data.featured);
          setSections(data.sections);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFeatured(null);
          setSections([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [extensions, settings.activeMode, runner]);

  const heroImage = featured && isSafeHttpUrl(featured.backdropUrl ?? featured.coverUrl)
    ? (featured.backdropUrl ?? featured.coverUrl)
    : undefined;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {featured && (
        <div
          style={{
            position: 'relative',
            borderRadius: 16,
            overflow: 'hidden',
            border: '1px solid var(--outline)',
            minHeight: 240,
            background: heroImage
              ? `linear-gradient(90deg, var(--surface) 35%, rgba(0,0,0,0.35)), url("${heroImage}") center/cover`
              : 'var(--surface-var)',
            padding: 28,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            gap: 10,
          }}
        >
          <span className="pill active" style={{ alignSelf: 'flex-start', textTransform: 'uppercase', fontSize: 10 }}>
            Featured {featured.mediaType}
          </span>
          <h2 style={{ fontSize: 28, fontWeight: 800 }}>{featured.title}</h2>
          <p style={{ maxWidth: 620, fontSize: 13, opacity: 0.88, lineHeight: 1.5 }}>{featured.synopsis}</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn-primary" onClick={() => onSelectMedia(featured)}>
              <Play size={15} /> {featured.mediaType === 'manga' ? 'Read Now' : 'Watch Now'}
            </button>
            <button type="button" className="btn-secondary" onClick={() => toggleLibraryItem(featured)}>
              {isInLibrary(featured.id) ? <Check size={15} /> : <Plus size={15} />}
              {isInLibrary(featured.id) ? 'In Library' : 'Add to Library'}
            </button>
          </div>
        </div>
      )}

      {sections.map((sec, idx) => (
        <section key={`${sec.title}-${idx}`} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ fontSize: 17, fontWeight: 700 }}>{sec.title}</h3>
          <div className="carousel-row">
            {sec.items.map((item) => (
              <div key={item.id} className="media-card" onClick={() => onSelectMedia(item)}>
                <div className="media-poster">
                  <img src={item.coverUrl} alt={item.title} />
                  {isInLibrary(item.id) && <span className="badge-library">In Library</span>}
                </div>
                <div style={{ padding: '8px 10px' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.7 }}>{item.genres.slice(0, 2).join(' • ')}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
