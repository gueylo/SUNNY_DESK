import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getTopArtists, searchArtists } from '../services/musicMetadataService';
import { usePlayer } from '../context/PlayerContext';

export default function Artists() {
  const [artists, setArtists] = useState([]);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  const { followedArtists, toggleFollowArtist } = usePlayer();

  useEffect(() => {
    if (query) {
      searchArtists(query).then(setArtists);
    } else {
      getTopArtists().then(setArtists);
    }
  }, [query]);

  return (
    <div style={{ padding: '40px', flex: 1, overflowY: 'auto' }}>
      <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '30px' }}>Top Artists</h2>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', 
        gap: '30px' 
      }}>
        {artists.map((artist, i) => {
          const isFollowing = followedArtists.some(a => a.id === artist.id);
          return (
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
              <div style={{ fontSize: '15px', fontWeight: '700', textAlign: 'center', marginBottom: '8px' }}>
                {artist.name || artist.title}
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFollowArtist(artist);
                }}
                style={{
                  background: isFollowing ? 'transparent' : '#fff',
                  color: isFollowing ? '#fff' : '#000',
                  border: isFollowing ? '1px solid #fff' : 'none',
                  padding: '4px 16px',
                  borderRadius: '16px',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background 0.2s, color 0.2s'
                }}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
