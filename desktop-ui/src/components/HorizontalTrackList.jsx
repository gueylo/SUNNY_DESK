import React from 'react';
import './HorizontalTrackList.css';

export default function HorizontalTrackList({ title, items = [], onPlay, isAlbum = false }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="horizontal-list-container">
      <div className="horizontal-list-header">
        <div className="horizontal-list-title">{title}</div>
        <div className="horizontal-list-see-all">See all</div>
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
            <div className="horizontal-track-title">{item.title}</div>
            <div className="horizontal-track-subtitle">{item.artist || item.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
