import React, { useState } from 'react';
import { BookOpen, ChevronDown, Film, Tv } from 'lucide-react';
import type { MediaType } from '@unified/core';

interface Props {
  activeMode: MediaType;
  onSelectMode: (mode: MediaType) => void;
}

const MODES: Array<{ id: MediaType; label: string; subtitle: string; icon: React.ReactNode }> = [
  { id: 'movie', label: 'Movies', subtitle: 'Vega Cinema & Streams', icon: <Film size={16} /> },
  { id: 'anime', label: 'Anime', subtitle: 'Episodes & Sub/Dub', icon: <Tv size={16} /> },
  { id: 'manga', label: 'Manga', subtitle: 'Mihon Reader & Library', icon: <BookOpen size={16} /> },
];

export const TopModeSwitcher: React.FC<Props> = ({ activeMode, onSelectMode }) => {
  const [open, setOpen] = useState(false);
  const current = MODES.find((m) => m.id === activeMode) ?? MODES[0];

  return (
    <div className="mode-switcher">
      <button
        type="button"
        className="mode-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-label="Switch media mode"
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {current.icon}
          <span>{current.label}</span>
        </span>
        <ChevronDown size={16} />
      </button>

      {open && (
        <div className="mode-dropdown">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`mode-option ${m.id === activeMode ? 'active' : ''}`}
              onClick={() => {
                onSelectMode(m.id);
                setOpen(false);
              }}
            >
              {m.icon}
              <div>
                <div>{m.label}</div>
                <div style={{ fontSize: 11, opacity: 0.78 }}>{m.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
