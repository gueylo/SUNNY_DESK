import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './HeroCarousel.css';
import { FiHeart, FiChevronUp, FiChevronDown } from 'react-icons/fi';

export default function HeroCarousel({ items, onPlay }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!items || items.length === 0) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 300000); // 5 minutes
    return () => clearInterval(interval);
  }, [items]);

  if (!items || items.length === 0) return null;

  const currentItem = items[activeIndex];

  const handleNext = () => setActiveIndex((prev) => (prev + 1) % items.length);
  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + items.length) % items.length);

  const handleHeroClick = () => {
    if (currentItem && currentItem.id) {
      navigate(`/album/${currentItem.id}`);
    }
  };

  return (
    <div className="hero-carousel-container" onClick={handleHeroClick} style={{ cursor: 'pointer' }}>
      <div 
        className="hero-carousel-bg" 
        style={{ backgroundImage: `url('${currentItem.imageUrl}')` }}
      />
      <div className="hero-carousel-overlay" />
      
      <div className="hero-carousel-content">
        <div className="hero-carousel-subtitle">Playlists From Artists You Follow</div>
        <div className="hero-carousel-title">{currentItem.title}</div>
        <div className="hero-carousel-artist-info">
          <span className="hero-carousel-artist">{currentItem.artist || currentItem.creator}</span>
          <span className="hero-carousel-plays">{(Math.random() * 100).toFixed(1)}Million Plays</span>
        </div>
        
        <div className="hero-carousel-actions">
          <button 
            className="btn-primary" 
            onClick={(e) => {
              e.stopPropagation();
              onPlay(currentItem);
            }}
          >
            Listen Now
          </button>
          <button 
            className="btn-icon"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <FiHeart size={18} />
          </button>
        </div>
      </div>

      <div className="hero-carousel-nav" onClick={e => e.stopPropagation()}>
        <button onClick={(e) => { e.stopPropagation(); handlePrev(); }} className="nav-arrow"><FiChevronUp size={20}/></button>
        <div className="nav-dots">
          {items.map((_, idx) => (
            <div 
              key={idx} 
              className={`nav-dot ${idx === activeIndex ? 'active' : ''}`}
              onClick={(e) => { e.stopPropagation(); setActiveIndex(idx); }}
            />
          ))}
        </div>
        <button onClick={(e) => { e.stopPropagation(); handleNext(); }} className="nav-arrow"><FiChevronDown size={20}/></button>
      </div>
    </div>
  );
}
