import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCachedGenres } from '../services/musicMetadataService';
import './Genres.css';

const CARD_COLORS = [
  '#4d80a1', '#a18b6e', '#b55a40', '#388e8e', '#a1728e', '#6a5a9c',
  '#E13300', '#1E3264', '#E8115B', '#8C1932', 
  '#006450', '#8400E7', '#BA5D07', '#7358FF'
];

export default function Genres() {
  const [genres, setGenres] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getCachedGenres().then(data => {
      // Show up to 6 genres on the home screen widget
      setGenres(data.slice(0, 6));
    });
  }, []);

  return (
    <div className="genres-container">
      <div className="section-header">
        <div className="section-title">Genres</div>
        <div className="see-all" onClick={() => navigate('/genres')} style={{ cursor: 'pointer' }}>See all</div>
      </div>
      
      <div className="genres-grid">
        {genres.map((genre, index) => {
          const bgColor = CARD_COLORS[index % CARD_COLORS.length];
          return (
            <div 
              className="genre-card" 
              key={genre.id} 
              style={{ backgroundColor: bgColor }}
              onClick={() => navigate(`/genre/${encodeURIComponent(genre.name)}`)}
            >
              <div className="genre-card-title">{genre.name}</div>
              <img 
                src={genre.picture_medium || genre.picture} 
                alt={genre.name} 
                className="genre-card-img"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
