import React from 'react';
import { BookOpen, Check, Download, Play, Plus, X } from 'lucide-react';
import { useAppStore, type Chapter, type Episode, type MediaItem } from '@unified/core';

interface Props {
  item: MediaItem;
  onClose: () => void;
  onPlayEpisode: (item: MediaItem, episode: Episode) => void;
  onReadChapter: (item: MediaItem, chapter: Chapter) => void;
}

export const MediaDetailModal: React.FC<Props> = ({
  item,
  onClose,
  onPlayEpisode,
  onReadChapter,
}) => {
  const { isInLibrary, toggleLibraryItem, enqueueDownload } = useAppStore();
  const inLib = isInLibrary(item.id);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <div style={{ display: 'flex', gap: 20 }}>
            <img
              src={item.coverUrl}
              alt={item.title}
              style={{ width: 145, height: 218, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--outline)' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="pill active" style={{ textTransform: 'uppercase', fontSize: 10 }}>{item.mediaType}</span>
                <span className="pill" style={{ fontSize: 11 }}>{item.status}</span>
                {item.year && <span style={{ fontSize: 12, opacity: 0.7 }}>{item.year}</span>}
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 800 }}>{item.title}</h2>
              {item.authorOrDirector && <div style={{ fontSize: 13, opacity: 0.8 }}>{item.authorOrDirector}</div>}
              <p style={{ fontSize: 13, lineHeight: 1.5, opacity: 0.88, maxWidth: 620 }}>{item.synopsis}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {item.genres.map((g) => (
                  <span key={g} className="pill" style={{ fontSize: 11 }}>{g}</span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn-secondary" onClick={() => toggleLibraryItem(item)}>
                  {inLib ? <Check size={15} /> : <Plus size={15} />}
                  {inLib ? 'In Library' : 'Add to Library'}
                </button>
                {item.episodes?.[0] && (
                  <button type="button" className="btn-primary" onClick={() => onPlayEpisode(item, item.episodes![0])}>
                    <Play size={15} /> Watch {item.mediaType === 'movie' ? 'Movie' : 'Ep 1'}
                  </button>
                )}
                {item.chapters?.[0] && (
                  <button type="button" className="btn-primary" onClick={() => onReadChapter(item, item.chapters![0])}>
                    <BookOpen size={15} /> Start Reading
                  </button>
                )}
              </div>
            </div>
          </div>

          <button type="button" className="btn-secondary" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--outline)', margin: '20px 0' }} />

        {item.episodes && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>
              {item.mediaType === 'movie' ? 'Streams' : `Episodes (${item.episodes.length})`}
            </h3>
            {item.episodes.map((ep) => (
              <div
                key={ep.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'var(--surface-var)',
                  border: '1px solid var(--outline)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>
                    {item.mediaType === 'movie' ? ep.title : `Episode ${ep.number}: ${ep.title}`}
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>
                    {ep.streams.map((s) => s.quality).join(' / ')} {ep.durationMinutes ? `• ${ep.durationMinutes} min` : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => enqueueDownload(item, ep.title, ep.streams[0]?.url)}
                  >
                    <Download size={14} /> Download
                  </button>
                  <button type="button" className="btn-primary" onClick={() => onPlayEpisode(item, ep)}>
                    <Play size={14} /> Play
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {item.chapters && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Chapters ({item.chapters.length})</h3>
            {item.chapters.map((ch) => (
              <div
                key={ch.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'var(--surface-var)',
                  border: '1px solid var(--outline)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>
                    Ch. {ch.number} — {ch.title}
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>
                    {ch.scanlator ?? 'Unknown'} • {ch.pages.length} pages
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn-secondary" onClick={() => enqueueDownload(item, `Ch ${ch.number}`)}>
                    <Download size={14} /> Download
                  </button>
                  <button type="button" className="btn-primary" onClick={() => onReadChapter(item, ch)}>
                    <BookOpen size={14} /> Read
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
