import React from 'react';
import './Genres.css';

const genres = [
  { id: 1, name: 'Dance\nBeat', color: '#4d80a1' },
  { id: 2, name: 'Electro\nPop', color: '#a18b6e' },
  { id: 3, name: 'Alternative\nIndie', color: '#b55a40' },
  { id: 4, name: 'Hip\nHop', color: '#388e8e' },
  { id: 5, name: 'Classical\nPeriod', color: '#a1728e' },
  { id: 6, name: 'Hip Hop\nRap', color: '#6a5a9c' },
];

export default function Genres() {
  return (
    <div className="genres-container">
      <div className="section-header">
        <div className="section-title">Genres</div>
        <div className="see-all">See all</div>
      </div>
      
      <div className="genres-grid">
        {genres.map((genre) => (
          <div className="genre-card" key={genre.id} style={{ backgroundColor: genre.color }}>
            <span style={{ whiteSpace: 'pre-line' }}>{genre.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
