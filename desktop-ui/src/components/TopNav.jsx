import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './TopNav.css';
import { FiSearch, FiSettings, FiChevronLeft } from 'react-icons/fi';

export default function TopNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setQuery(params.get('q') || '');
  }, [location]);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      const q = query.trim();
      if (!q) {
        navigate(location.pathname);
      } else {
        if (location.pathname === '/') {
          navigate(`/search?q=${encodeURIComponent(q)}`);
        } else {
          navigate(`${location.pathname}?q=${encodeURIComponent(q)}`);
        }
      }
    }
  };

  return (
    <div className="topnav">
      <div className="nav-left" style={{ position: 'absolute', left: '40px' }}>
        {location.pathname !== '/' && (
          <button 
            className="back-btn" 
            onClick={() => navigate(-1)}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-color)', borderRadius: '50%', width: '40px', height: '40px', transition: 'background 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.background = 'var(--surface-color-hover)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'var(--surface-color)'}
          >
            <FiChevronLeft size={24} color="#fff" />
          </button>
        )}
      </div>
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
