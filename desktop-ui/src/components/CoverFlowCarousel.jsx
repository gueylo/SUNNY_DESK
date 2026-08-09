import React, { useState } from 'react';
import { FaPlay } from 'react-icons/fa';
import './CoverFlowCarousel.css';

export default function CoverFlowCarousel({ items, onPlay }) {
  const [activeIndex, setActiveIndex] = useState(Math.floor((items?.length || 0) / 2));

  if (!items || items.length === 0) return null;

  const handleCardClick = (index, item) => {
    if (index === activeIndex) {
      if (onPlay) onPlay(item);
    } else {
      setActiveIndex(index);
    }
  };

  const getTransform = (offset) => {
    if (offset === 0) return 'translateX(0px) scale(1) perspective(1000px) rotateY(0deg)';
    const abs = Math.abs(offset);
    const sign = Math.sign(offset);
    
    // Smooth overlap calculation
    const tx = 150 + (abs - 1) * 110; 
    
    // Add a slight 3D rotation based on side
    const rotateY = sign * -15; // cards face slightly inwards
    
    return `translateX(${sign * tx}px) scale(${1 - abs * 0.15}) perspective(1000px) rotateY(${rotateY}deg)`;
  };

  return (
    <div className="coverflow-container">
      <div className="coverflow-track">
        {items.map((item, index) => {
          const offset = index - activeIndex;
          const absOffset = Math.abs(offset);
          const isActive = offset === 0;

          const zIndex = 100 - absOffset;
          const opacity = isActive ? 1 : 1 - (absOffset * 0.35);

          // We hide cards that are too far away to keep it clean
          if (absOffset > 3) return null;

          return (
            <div
              key={item.id || index}
              className={`coverflow-item ${isActive ? 'active' : ''}`}
              style={{
                transform: getTransform(offset),
                zIndex,
                opacity,
              }}
              onClick={() => handleCardClick(index, item)}
            >
              <img src={item.imageUrl || item.picture_medium || 'https://via.placeholder.com/300'} alt={item.title} className="coverflow-img" />
              
              {isActive && <div className="coverflow-gradient-overlay" />}

              {isActive && (
                <div className="coverflow-content">
                  <div className="coverflow-info">
                    <h3 className="coverflow-title">{item.title}</h3>
                    <p className="coverflow-subtitle">
                      {item.artist?.name || item.artist || item.creator || 'Various Artists'}
                    </p>
                  </div>
                  <button 
                    className="coverflow-play-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onPlay) onPlay(item);
                    }}
                  >
                    <FaPlay style={{ marginLeft: '3px' }} size={14} color="#fff" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
