import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BiUserPlus } from 'react-icons/bi';
import { FaSearch } from 'react-icons/fa';
import { usePlayer } from '../context/PlayerContext';
import './FollowingSidebar.css';

export default function FollowingSidebar() {
  const navigate = useNavigate();
  const { followedArtists } = usePlayer();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isSearchActive, setIsSearchActive] = React.useState(false);

  const filteredArtists = followedArtists.filter(artist => 
    artist.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="following-sidebar">
      <div className="following-header-actions">
        <div className="following-pill">Artists</div>
      </div>
      
      <div className="following-search-container" style={{ display: 'flex', alignItems: 'center', padding: '0 15px', marginBottom: '15px' }}>
        <div 
          className="following-search-icon" 
          onClick={() => setIsSearchActive(!isSearchActive)}
          style={{ cursor: 'pointer', marginRight: isSearchActive ? '10px' : '0' }}
        >
          <FaSearch size={18} />
        </div>
        {isSearchActive && (
          <input 
            type="text" 
            placeholder="Search artists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ 
              flex: 1, 
              background: 'transparent', 
              border: 'none', 
              color: 'var(--text-primary)', 
              outline: 'none',
              fontSize: '14px'
            }}
            autoFocus
          />
        )}
      </div>
      
      <div className="following-list">
        {filteredArtists.length === 0 ? (
          <div className="following-empty">
            {searchQuery ? 'No artists match your search.' : 'No artists followed yet.'}
          </div>
        ) : (
          filteredArtists.map(artist => (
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
