import React, { useState } from 'react';
import './Sidebar.css';
import { FiHome, FiCompass, FiClock, FiHeart, FiFolder, FiPlusSquare, FiSpeaker, FiMusic, FiSmartphone } from 'react-icons/fi';
import { BiAlbum, BiUser } from 'react-icons/bi';
import { NavLink } from 'react-router-dom';
import MobileConnectModal from './MobileConnectModal';

export default function Sidebar() {
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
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
          <NavLink to="/downloads" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
            <FiFolder size={18} />
            <span>Downloads</span>
          </NavLink>
          <NavLink to="/favorites" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
            <FiHeart size={18} />
            <span>Favourites</span>
          </NavLink>
        </div>
      </div>

      <div className="device-widget" style={{ cursor: 'pointer' }} onClick={() => setIsMobileModalOpen(true)}>
        <div className="device-icon">
          <FiSmartphone size={20} color="var(--accent-primary)" />
        </div>
        <div className="device-info">
          <span className="device-name">Mobile Connect</span>
          <span className="device-status">Link your device</span>
        </div>
      </div>

      {isMobileModalOpen && (
        <MobileConnectModal onClose={() => setIsMobileModalOpen(false)} />
      )}
    </div>
  );
}
