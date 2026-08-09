import React from 'react';
import { useNavigate } from 'react-router-dom';
import './TopArtists.css';

export default function TopArtists({ artists = [] }) {
  const navigate = useNavigate();
  if (!artists.length) return null;

  return (
    <div className="top-artists-container">
      <div className="section-header">
        <div className="section-title">Top Artists</div>
        <div className="see-all">See all</div>
      </div>
      
      <div className="artists-row">
        {artists.map((artist) => (
          <div 
            className="artist-card" 
            key={artist.id}
            onClick={() => navigate(`/artist/${artist.id}`)}
          >
            <div className="artist-img-wrapper">
              <img src={artist.imageUrl} alt={artist.name} className="artist-img" />
            </div>
            <div className="artist-name">{artist.name}</div>
            <div className="artist-plays">{(Math.random() * 50).toFixed(1)}M Plays</div>
          </div>
        ))}
      </div>
    </div>
  );
}
