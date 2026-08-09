import React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext';
import './HorizontalTrackList.css';

export default function HorizontalTrackList({ title, items = [], onPlay, isAlbum = false, seeAllLink }) {
  const navigate = useNavigate();
  const { currentTrack } = usePlayer();
  if (!items || items.length === 0) return null;

  return (
    <div className="horizontal-list-container">
      <div className="horizontal-list-header">
        <div className="horizontal-list-title">{title}</div>
        {seeAllLink && (
          <div className="horizontal-list-see-all" onClick={() => navigate(seeAllLink)} style={{ cursor: 'pointer' }}>
            See all
          </div>
        )}
      </div>
      
      <div className="horizontal-list-row">
        {items.map((item, index) => (
          <div 
            className="horizontal-track-card" 
            key={`${item.id}-${index}`}
            onClick={() => onPlay(item, items)}
          >
            <div className="horizontal-track-img-wrapper" style={{ borderRadius: isAlbum ? '12px' : '8px' }}>
              <img src={item.imageUrl} alt={item.title} className="horizontal-track-img" />
            </div>
            <div className="horizontal-track-title" style={{ color: currentTrack?.id === item.id ? 'var(--accent-primary)' : 'inherit' }}>{item.title}</div>
            <div className="horizontal-track-subtitle">{item.artist || item.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
