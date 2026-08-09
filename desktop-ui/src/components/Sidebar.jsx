import React from 'react';
import './Sidebar.css';
import { FiHome, FiCompass, FiClock, FiHeart, FiFolder, FiPlusSquare, FiSpeaker, FiMusic } from 'react-icons/fi';
import { BiAlbum, BiUser } from 'react-icons/bi';
import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  return (
    <div className="sidebar">
      <div className="logo">
        <span className="logo-text">SUNNY+</span>
      </div>

      <div className="menu-section">
        <div className="menu-title">MENU</div>
        <div className="menu-items">
          <NavLink to="/" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"} end>
            <FiCompass size={18} />
            <span>Explore</span>
          </NavLink>
          <NavLink to="/genres" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
            <FiMusic size={18} />
            <span>Genres</span>
          </NavLink>
          <NavLink to="/artists" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
            <BiUser size={18} />
            <span>Artists</span>
          </NavLink>
        </div>
      </div>

      <div className="menu-section">
        <div className="menu-title">LIBRARY</div>
        <div className="menu-items">
          <NavLink to="/recent" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
            <FiClock size={18} />
            <span>Recent</span>
          </NavLink>
          <NavLink to="/library-albums" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
            <BiAlbum size={18} />
            <span>Albums</span>
          </NavLink>
          <NavLink to="/favorites" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
            <FiHeart size={18} />
            <span>Favourites</span>
          </NavLink>
        </div>
      </div>

      <div className="device-widget">
        <div className="device-icon">
          <FiSpeaker size={20} color="#1a1a1a" />
        </div>
        <div className="device-info">
          <span className="device-name">Desktop Audio</span>
          <span className="device-status">Playing on Device</span>
        </div>
      </div>
    </div>
  );
}
