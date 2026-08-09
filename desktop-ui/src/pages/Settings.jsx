import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { FaCoffee, FaInfoCircle, FaDownload, FaSlidersH } from 'react-icons/fa';

export default function Settings() {
  const { accentColor, changeAccent, availableAccents } = useTheme();

  const [dynamicIsland, setDynamicIsland] = useState(() => {
    const saved = localStorage.getItem('settings_dynamicIsland');
    return saved !== null ? saved === 'true' : false;
  });

  useEffect(() => {
    // Send initial config on mount
    if (window.electronAPI && window.electronAPI.updateAdvancedControls) {
      window.electronAPI.updateAdvancedControls({
        dynamicIsland
      });
    }
  }, []);

  const toggleDynamicIsland = () => {
    const next = !dynamicIsland;
    setDynamicIsland(next);
    localStorage.setItem('settings_dynamicIsland', next);
    if (window.electronAPI && window.electronAPI.updateAdvancedControls) {
      window.electronAPI.updateAdvancedControls({ dynamicIsland: next });
    }
  };

  return (
    <div style={{ padding: '40px', flex: 1, overflowY: 'auto' }}>
      <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '40px' }}>Settings</h2>
      
      <div style={{ marginBottom: '50px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px', color: 'var(--accent-primary)' }}>Themes</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>Choose an accent color for the app interface.</p>
        
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {Object.keys(availableAccents).map((key) => {
            const hex = availableAccents[key];
            const isSelected = accentColor === key;
            
            return (
              <div 
                key={key}
                onClick={() => changeAccent(key)}
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  backgroundColor: hex,
                  cursor: 'pointer',
                  border: isSelected ? '4px solid #ffffff' : '4px solid transparent',
                  boxShadow: isSelected ? `0 0 15px ${hex}` : 'none',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {isSelected && (
                  <div style={{ width: '10px', height: '10px', backgroundColor: '#fff', borderRadius: '50%' }} />
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ marginBottom: '50px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FaSlidersH /> Advanced Controllers
        </h3>
        <div style={{ backgroundColor: '#181818', padding: '20px', borderRadius: '12px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ color: '#fff', marginBottom: '4px', fontSize: '16px', fontWeight: '600' }}>Dynamic Island</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Show a floating mini-player at the top-center of your screen when the app is minimized.</p>
            </div>
            <div 
              onClick={toggleDynamicIsland}
              style={{ width: '48px', height: '24px', backgroundColor: dynamicIsland ? 'var(--accent-primary)' : '#444', borderRadius: '12px', position: 'relative', cursor: 'pointer', transition: '0.2s' }}
            >
              <div style={{ position: 'absolute', top: '2px', left: dynamicIsland ? '26px' : '2px', width: '20px', height: '20px', backgroundColor: '#fff', borderRadius: '50%', transition: '0.2s' }} />
            </div>
          </div>

        </div>
      </div>
      <div style={{ marginBottom: '50px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FaInfoCircle /> About SUNNY+
        </h3>
        <div style={{ backgroundColor: '#181818', padding: '20px', borderRadius: '12px' }}>
          <p style={{ color: '#fff', marginBottom: '10px', fontSize: '16px', fontWeight: '600' }}>SUNNY+ Version 1.0.0</p>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
            SUNNY+ is an ultra-modern, lightning-fast desktop music streaming client. Enjoy your favorite tunes, synced lyrics, and beautiful dynamic interfaces crafted just for you.
          </p>
        </div>
      </div>

      <div style={{ marginBottom: '50px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FaCoffee color="var(--accent-primary)" /> Buy me a coffee
        </h3>
        <div style={{ backgroundColor: '#181818', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ color: '#fff', marginBottom: '8px', fontSize: '16px', fontWeight: '600' }}>We know you love SUNNY+!</p>
            <p style={{ color: 'var(--text-secondary)' }}>Consider supporting the development and server costs.</p>
          </div>
          <button style={{ backgroundColor: 'var(--accent-primary)', color: '#000', border: 'none', padding: '12px 24px', borderRadius: '24px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
            <FaCoffee /> Support Project
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '50px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FaDownload /> Updates
        </h3>
        <div style={{ backgroundColor: '#181818', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ color: '#fff', marginBottom: '8px', fontSize: '16px', fontWeight: '600' }}>Check for Updates</p>
            <p style={{ color: 'var(--text-secondary)' }}>Make sure you're running the latest version of SUNNY+.</p>
          </div>
          <button style={{ backgroundColor: 'transparent', color: '#fff', border: '1px solid #fff', padding: '12px 24px', borderRadius: '24px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#fff'; e.currentTarget.style.color = '#000'; }} onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#fff'; }}>
            Update Now
          </button>
        </div>
      </div>
    </div>
  );
}
