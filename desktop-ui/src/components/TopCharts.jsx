import React from 'react';
import './TopCharts.css';
import { FiPlay, FiPlus } from 'react-icons/fi';
import { usePlayer } from '../context/PlayerContext';

export default function TopCharts({ tracks = [], onPlay }) {
  const { currentTrack, playNext } = usePlayer();
  if (!tracks.length) return null;

  return (
    <div className="charts-container">
      <div className="section-header">
        <div className="section-title">Top Charts</div>
        <div className="see-all">See all</div>
      </div>
      
      <div className="chart-list">
        {tracks.map((track, index) => (
          <div className="chart-item" key={track.id} onClick={() => onPlay(track)}>
            <div className="chart-index">0{index + 1}</div>
            <img src={track.imageUrl} alt={track.title} className="chart-img" />
            <div className="chart-info">
              <div className="chart-title" style={{ color: currentTrack?.id === track.id ? 'var(--accent-primary)' : 'inherit' }}>{track.title}</div>
              <div className="chart-artist">{track.artist}</div>
            </div>
            <div className="chart-time">{Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}</div>
            <div className="chart-actions">
              <button className="action-btn" onClick={(e) => { e.stopPropagation(); onPlay(track); }}>
                <FiPlay size={10} style={{ marginLeft: 2 }} />
              </button>
              <button className="action-btn" onClick={(e) => { e.stopPropagation(); playNext(track); }}>
                <FiPlus size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
