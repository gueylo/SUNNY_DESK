import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './TopNav.css';
import { FiSearch, FiSettings } from 'react-icons/fi';

export default function TopNav() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    if (e.key === 'Enter' && query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <div className="topnav">
      <div className="nav-right">
        <div className="search-bar">
          <FiSearch size={16} color="#8c8c9a" />
          <input 
            type="text" 
            className="search-input" 
            placeholder="Type here to search" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>
        
        <div className="nav-icons" onClick={() => navigate('/settings')} style={{ cursor: 'pointer' }}>
          <FiSettings size={20} color="#8c8c9a" />
        </div>
      </div>
    </div>
  );
}
