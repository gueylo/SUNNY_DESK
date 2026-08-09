import React from 'react';
import './Hero.css';
import { FiHeart } from 'react-icons/fi';

export default function Hero({ track }) {
  if (!track) return <div className="hero">Loading...</div>;

  return (
    <div className="hero" style={{ backgroundImage: `linear-gradient(to right, rgba(18, 18, 22, 1) 0%, rgba(18, 18, 22, 0.7) 40%, rgba(18, 18, 22, 0) 100%), url('${track.imageUrl}')` }}>
      <div className="hero-subtitle">Trending New Hits</div>
      <div className="hero-title">{track.title}</div>
      <div className="hero-artist-info">
        <span className="hero-artist">{track.artist}</span>
        <span className="hero-plays">{(Math.random() * 100).toFixed(1)}Million Plays</span>
      </div>
      
      <div className="hero-actions">
        <button className="btn-primary">Listen Now</button>
        <button className="btn-icon">
          <FiHeart size={18} />
        </button>
      </div>
    </div>
  );
}
