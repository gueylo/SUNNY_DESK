import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BiUserPlus } from 'react-icons/bi';
import { FaSearch } from 'react-icons/fa';
import { usePlayer } from '../context/PlayerContext';
import './FollowingSidebar.css';

export default function FollowingSidebar() {
  const navigate = useNavigate();
  const { followedArtists: artists } = usePlayer();

  return (
    <div className="following-sidebar">
      <div className="following-header-actions">
        <div className="following-pill">Artists</div>
      </div>
      
      <div className="following-search-icon">
        <FaSearch size={18} />
      </div>
      
      <div className="following-list">
        {artists.length === 0 ? (
          <div className="following-empty">No artists followed yet.</div>
        ) : (
          artists.map(artist => (
            <div 
              key={artist.id} 
              className="following-item"
              onClick={() => navigate(`/artist/${artist.id}`)}
            >
              <img src={artist.imageUrl} alt={artist.title} className="following-avatar" />
              <div className="following-info">
                <div className="following-name">{artist.title}</div>
                <div className="following-status">Artist</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
