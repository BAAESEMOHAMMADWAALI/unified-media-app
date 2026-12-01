import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useAppStore, type Episode, type MediaItem } from '@unified/core';

interface Props {
  item: MediaItem;
  episode: Episode;
  onClose: () => void;
}

export const VideoPlayerModal: React.FC<Props> = ({ item, episode, onClose }) => {
  const { settings, recordHistory } = useAppStore();
  const [selectedStreamIdx, setSelectedStreamIdx] = useState(0);
  const [speed, setSpeed] = useState(settings.player.playbackSpeed);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const stream = episode.streams[selectedStreamIdx] ?? episode.streams[0];

  useEffect(() => {
    recordHistory(item.id, item.mediaType, item.title, episode.title);
  }, [item.id, item.mediaType, item.title, episode.title, recordHistory]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  }, [speed]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ width: 'min(1080px, 96vw)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>{item.title}</h3>
            <div style={{ fontSize: 12, opacity: 0.75 }}>{episode.title}</div>
          </div>
          <button type="button" className="btn-secondary" onClick={onClose}>
            <X size={16} /> Close
          </button>
        </div>

        <video
          ref={videoRef}
          src={stream?.url}
          controls
          autoPlay
          style={{ width: '100%', maxHeight: '64vh', borderRadius: 12, background: '#000' }}
        />

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 14, flexWrap: 'wrap' }}>
          <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            Quality:
            <select
              className="input"
              style={{ width: 'auto', padding: '6px 10px' }}
              value={selectedStreamIdx}
              onChange={(e) => setSelectedStreamIdx(Number(e.target.value))}
            >
              {episode.streams.map((s, i) => (
                <option key={s.id} value={i}>{s.label} ({s.quality})</option>
              ))}
            </select>
          </label>

          <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            Speed:
            <select
              className="input"
              style={{ width: 'auto', padding: '6px 10px' }}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              {[0.75, 1, 1.25, 1.5, 2].map((r) => (
                <option key={r} value={r}>{r}x</option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  );
};
