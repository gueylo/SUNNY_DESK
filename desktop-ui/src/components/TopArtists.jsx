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
        <div className="see-all" onClick={() => navigate('/artists')} style={{ cursor: 'pointer' }}>See all</div>
      </div>
      
      <div className="artists-row">
        {artists.map((artist) => (
          <div 
            className="artist-card" 
            key={artist.id}
            onClick={() => navigate(`/artist/${artist.id}`)}
          >
            <div className="artist-img-wrapper">
              <img src={artist.imageUrl} alt={artist.name || artist.title} className="artist-img" />
            </div>
            <div className="artist-name">{artist.name || artist.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
