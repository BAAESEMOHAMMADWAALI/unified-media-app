import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore, type MediaItem } from '@unified/core';

interface Props {
  onSelectMedia: (item: MediaItem) => void;
}

export const LibraryView: React.FC<Props> = ({ onSelectMedia }) => {
  const { settings, library, categories, addCategory } = useAppStore();
  const [newCat, setNewCat] = useState('');
  const modeCategories = categories.filter((c) => c.mediaType === settings.activeMode);
  const [selectedCat, setSelectedCat] = useState<string>('all');

  useEffect(() => {
    setSelectedCat('all');
  }, [settings.activeMode]);

  const items = library
    .filter((entry) => entry.mediaType === settings.activeMode)
    .filter((entry) => selectedCat === 'all' || entry.categoryIds.includes(selectedCat));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" className={`pill ${selectedCat === 'all' ? 'active' : ''}`} onClick={() => setSelectedCat('all')}>
          All
        </button>
        {modeCategories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`pill ${selectedCat === c.id ? 'active' : ''}`}
            onClick={() => setSelectedCat(c.id)}
          >
            {c.name}
          </button>
        ))}

        <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
          <input
            className="input"
            style={{ width: 170, padding: '6px 10px', fontSize: 12 }}
            placeholder="New category..."
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              if (newCat.trim()) {
                addCategory(newCat.trim(), settings.activeMode);
                setNewCat('');
              }
            }}
          >
            <Plus size={14} /> Add
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div style={{ padding: 36, textAlign: 'center', border: '1px dashed var(--outline)', borderRadius: 14, opacity: 0.78 }}>
          Your {settings.activeMode} library is empty. Add titles from Home or Search!
        </div>
      ) : (
        <div className="card-grid">
          {items.map(({ item, unreadOrUnwatchedCount }) => (
            <div key={item.id} className="media-card" style={{ width: 'auto' }} onClick={() => onSelectMedia(item)}>
              <div className="media-poster">
                <img src={item.coverUrl} alt={item.title} />
                <span className="badge-overlay">{unreadOrUnwatchedCount}</span>
              </div>
              <div style={{ padding: '8px 10px' }}>
                <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.title}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
