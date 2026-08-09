import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { searchDeezer, searchArtists, searchAlbums } from '../services/musicMetadataService';
import TopCharts from '../components/TopCharts';
import { usePlayer } from '../context/PlayerContext';

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  
  const [trackResults, setTrackResults] = useState([]);
  const [artistResults, setArtistResults] = useState([]);
  const [albumResults, setAlbumResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { playTrack } = usePlayer();
  const navigate = useNavigate();

  useEffect(() => {
    if (query) {
      setIsLoading(true);
      Promise.all([
        searchDeezer(query),
        searchArtists(query),
        searchAlbums(query)
      ]).then(([tracks, artists, albums]) => {
        setTrackResults(tracks);
        setArtistResults(artists.slice(0, 6));
        setAlbumResults(albums.slice(0, 6));
        setIsLoading(false);
      });
    } else {
      setTrackResults([]);
      setArtistResults([]);
      setAlbumResults([]);
    }
  }, [query]);

  return (
    <div style={{ padding: '0 40px 40px 40px', flex: 1, overflowY: 'auto' }}>
      <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '30px' }}>
        {query ? `Search results for "${query}"` : 'Search for music'}
      </h2>
      
      {isLoading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Loading results...</div>
      ) : (
        <>
          {/* Artists Section */}
          {artistResults.length > 0 && (
            <div style={{ marginBottom: '40px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px' }}>Artists</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '24px' }}>
                {artistResults.map((artist, i) => (
                  <div 
                    key={artist.id} 
                    onClick={() => navigate(`/artist/${artist.id}`)}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}
                  >
                    <img 
                      src={artist.imageUrl} 
                      alt={artist.name || artist.title} 
                      style={{ width: '140px', height: '140px', borderRadius: '50%', objectFit: 'cover', marginBottom: '10px' }} 
                    />
                    <div style={{ fontWeight: '600', fontSize: '14px', textAlign: 'center' }}>{artist.name || artist.title}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Albums Section */}
          {albumResults.length > 0 && (
            <div style={{ marginBottom: '40px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px' }}>Albums</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '24px' }}>
                {albumResults.map((album, i) => (
                  <div 
                    key={album.id} 
                    onClick={() => navigate(`/album/${album.id}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <img 
                      src={album.imageUrl} 
                      alt={album.title} 
                      style={{ width: '140px', height: '140px', borderRadius: '8px', objectFit: 'cover', marginBottom: '10px' }} 
                    />
                    <div style={{ fontWeight: '600', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{album.title}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{album.artist}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tracks Section */}
          {trackResults.length > 0 && (
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px' }}>Tracks</h3>
              <TopCharts tracks={trackResults} onPlay={(track) => playTrack(track, trackResults)} />
            </div>
          )}

          {!query && <div style={{ color: 'var(--text-secondary)' }}>Type something above to search.</div>}
          {query && trackResults.length === 0 && artistResults.length === 0 && albumResults.length === 0 && (
            <div style={{ color: 'var(--text-secondary)' }}>No results found for "{query}".</div>
          )}
        </>
      )}
    </div>
  );
}
