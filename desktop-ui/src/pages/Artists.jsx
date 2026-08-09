import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTopArtists } from '../services/musicMetadataService';

export default function Artists() {
  const [artists, setArtists] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getTopArtists().then(setArtists);
  }, []);

  return (
    <div style={{ padding: '40px', flex: 1, overflowY: 'auto' }}>
      <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '30px' }}>Top Artists</h2>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', 
        gap: '30px' 
      }}>
        {artists.map((artist, i) => (
          <div 
            key={`${artist.id}-${i}`}
            onClick={() => navigate(`/artist/${artist.id}`)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'none'}
          >
            <div style={{
              width: '160px', height: '160px',
              borderRadius: '50%',
              overflow: 'hidden',
              marginBottom: '15px',
              boxShadow: '0 10px 20px rgba(0,0,0,0.3)',
              backgroundColor: 'var(--surface-color)'
            }}>
              <img 
                src={artist.imageUrl} 
                alt={artist.name || artist.title} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div style={{ fontSize: '15px', fontWeight: '700', textAlign: 'center' }}>
              {artist.name || artist.title}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
