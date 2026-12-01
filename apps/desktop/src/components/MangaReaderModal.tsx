import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useAppStore, type Chapter, type MediaItem, type ReaderMode } from '@unified/core';

interface Props {
  item: MediaItem;
  chapter: Chapter;
  onClose: () => void;
}

export const MangaReaderModal: React.FC<Props> = ({ item, chapter, onClose }) => {
  const { settings, updateReaderSettings, recordHistory } = useAppStore();
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => {
    setPageIdx(0);
    recordHistory(item.id, 'manga', item.title, `Ch. ${chapter.number}: ${chapter.title}`);
  }, [item.id, item.title, chapter.id, chapter.number, chapter.title, recordHistory]);

  const mode = settings.reader.mode;
  const pages = chapter.pages;
  const total = pages.length;

  const next = () => setPageIdx((p) => Math.min(Math.max(0, total - 1), p + 1));
  const prev = () => setPageIdx((p) => Math.max(0, p - 1));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        style={{ width: 'min(1040px, 96vw)', height: '92vh', display: 'flex', flexDirection: 'column', gap: 12 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 700 }}>{item.title} — Ch. {chapter.number}</h3>
            <div style={{ fontSize: 12, opacity: 0.72 }}>{chapter.title}</div>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <select
              className="input"
              style={{ width: 'auto', padding: '6px 10px', fontSize: 12 }}
              value={mode}
              onChange={(e) => updateReaderSettings({ mode: e.target.value as ReaderMode })}
            >
              <option value="paged_ltr">Paged (LTR)</option>
              <option value="paged_rtl">Paged (RTL)</option>
              <option value="webtoon">Webtoon (Long-strip)</option>
            </select>
            <button type="button" className="btn-secondary" onClick={onClose}>
              <X size={16} /> Close
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#0a0a0d', borderRadius: 12, padding: 12 }}>
          {total === 0 ? (
            <div style={{ padding: 36, color: '#aaa', fontSize: 14 }}>No pages available for this chapter.</div>
          ) : mode === 'webtoon' ? (
            pages.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`Page ${i + 1}`}
                style={{ width: `${Math.round(520 * settings.reader.zoomScale)}px`, maxWidth: '100%', display: 'block' }}
              />
            ))
          ) : (
            <img
              src={pages[pageIdx]}
              alt={`Page ${pageIdx + 1}`}
              style={{ maxHeight: '72vh', maxWidth: '100%', objectFit: 'contain', transform: `scale(${settings.reader.zoomScale})` }}
            />
          )}
        </div>

        {mode !== 'webtoon' && total > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
            <button type="button" className="btn-secondary" onClick={mode === 'paged_rtl' ? next : prev}>
              <ChevronLeft size={16} /> Prev
            </button>
            <span style={{ fontSize: 13, fontWeight: 600 }}>
              Page {pageIdx + 1} / {total}
            </span>
            <button type="button" className="btn-secondary" onClick={mode === 'paged_rtl' ? prev : next}>
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
