import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPlaylistsByGenre } from '../services/musicMetadataService';
import './GenreProfile.css';

export default function GenreProfile() {
  const { name } = useParams();
  const [playlists, setPlaylists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (name) {
      setIsLoading(true);
      getPlaylistsByGenre(name).then(results => {
        setPlaylists(results);
        setIsLoading(false);
      });
    }
  }, [name]);

  return (
    <div className="genre-profile-page">
      <h2 className="genre-profile-title">{name} Playlists</h2>
      
      {isLoading ? (
        <div style={{ color: '#fff' }}>Loading playlists...</div>
      ) : (
        <div className="genre-profile-grid">
          {playlists.map((playlist) => (
            <div 
              key={playlist.id} 
              className="genre-playlist-card"
              onClick={() => navigate(`/album/${playlist.id}`)}
            >
              <div className="genre-playlist-img-wrapper">
                <img src={playlist.imageUrl} alt={playlist.title} className="genre-playlist-img" />
              </div>
              <div className="genre-playlist-title">{playlist.title}</div>
              <div className="genre-playlist-creator">By {playlist.creator}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
