import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getCachedGenres } from '../services/musicMetadataService';
import '../components/Genres.css';

const CARD_COLORS = [
  '#E13300', '#1E3264', '#E8115B', '#8C1932', 
  '#006450', '#8400E7', '#BA5D07', '#7358FF', 
  '#503750', '#AF2896', '#148A08', '#477D95', 
  '#5179A1', '#8D67AB', '#E91429', '#0D73EC'
];

export default function Genres() {
  const [genres, setGenres] = useState([]);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q')?.toLowerCase() || '';

  useEffect(() => {
    getCachedGenres()
      .then(data => setGenres(data))
      .catch(console.error);
  }, []);

  const filteredGenres = genres.filter(g => g.name.toLowerCase().includes(query));

  return (
    <div className="genres-page">
      <h2 className="genres-title">Browse all</h2>
      
      <div className="genres-grid">
        {filteredGenres.map((genre, index) => {
          const bgColor = CARD_COLORS[index % CARD_COLORS.length];
          return (
            <div 
              key={genre.id}
              className="genre-card"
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
