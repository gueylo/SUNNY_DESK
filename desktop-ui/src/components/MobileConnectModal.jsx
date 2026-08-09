import React, { useState, useEffect } from 'react';
import { FiX, FiSmartphone, FiWifi } from 'react-icons/fi';
import './MobileConnectModal.css';

export default function MobileConnectModal({ onClose }) {
  const [syncInfo, setSyncInfo] = useState({ ip: '...', port: '...', pin: '...' });

  useEffect(() => {
    if (window.electronAPI && window.electronAPI.getMobileSyncInfo) {
      window.electronAPI.getMobileSyncInfo().then(info => {
        if (info) setSyncInfo(info);
      });
    }
  }, []);

  return (
    <div className="mobile-connect-overlay">
      <div className="mobile-connect-modal">
        <button className="close-btn" onClick={onClose}><FiX size={24} /></button>
        
        <div className="modal-header">
          <FiSmartphone size={32} color="var(--accent-primary)" style={{ marginBottom: '10px' }} />
          <h2>Mobile Connect</h2>
          <p>Control SUNNY+ from your phone. Share playlists, skip songs, and play desktop audio right from your mobile device.</p>
        </div>
        
        <div className="modal-content">
          <div className="network-warning">
            <FiWifi size={20} />
            <span>Make sure both devices are connected to the same Wi-Fi network.</span>
          </div>

          <div className="info-card">
            <h3>Your PIN Code</h3>
            <div className="pin-display">
              {syncInfo.pin.split('').map((digit, i) => (
                <span key={i} className="pin-digit">{digit}</span>
              ))}
            </div>
          </div>

          <div className="info-card secondary">
            <h3>Desktop IP Address</h3>
            <p className="ip-display">{syncInfo.ip}:{syncInfo.port}</p>
          </div>
          
          <p className="instruction-text">
            Open the SUNNY+ Mobile app, tap "Connect to Desktop", and enter the 5-digit PIN above.
          </p>
        </div>
      </div>
    </div>
  );
}
