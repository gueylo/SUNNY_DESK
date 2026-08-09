import React, { useState, useEffect } from 'react';

export default function Genres() {
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    fetch('https://api.deezer.com/genre')
      .then(res => res.json())
      .then(data => {
        if (data && data.data) {
          // Filter out "All" if it exists, keep the rest
          setGenres(data.data.filter(g => g.id !== 0));
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div style={{ padding: '40px', flex: 1, overflowY: 'auto' }}>
      <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '30px' }}>Genres</h2>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', 
        gap: '20px' 
      }}>
        {genres.map(genre => (
          <div 
            key={genre.id}
            style={{
              height: '180px',
              borderRadius: '12px',
              overflow: 'hidden',
              position: 'relative',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
              backgroundColor: 'var(--surface-color)'
            }}
          >
            <img 
              src={genre.picture_medium || genre.picture} 
              alt={genre.name} 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div style={{
              position: 'absolute',
              bottom: 0, left: 0, right: 0,
              padding: '20px 15px 15px 15px',
              background: 'linear-gradient(transparent, rgba(0,0,0,0.9))',
              fontSize: '18px',
              fontWeight: '700',
              color: '#fff'
            }}>
              {genre.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
