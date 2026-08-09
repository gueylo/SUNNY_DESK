import React, { useEffect, useState } from 'react';
import { FiPlay, FiPause, FiSkipForward, FiSkipBack } from 'react-icons/fi';
import './MiniPlayer.css';

export default function MiniPlayer() {
  const [playerState, setPlayerState] = useState({
    currentTrack: null,
    isPlaying: false
  });

  useEffect(() => {
    // We remove the default background from the root body to ensure transparency
    document.body.style.background = 'transparent';
    const appContainer = document.querySelector('.app-container');
    if (appContainer) {
      appContainer.style.background = 'transparent';
      appContainer.style.display = 'block'; // Disable flex layout for mini
    }

    if (window.electronAPI) {
      window.electronAPI.onStateUpdate((state) => {
        setPlayerState(state);
      });
    }
  }, []);

  const sendCommand = (cmd) => {
    if (window.electronAPI) {
      window.electronAPI.sendCommand(cmd);
    }
  };

  const { currentTrack, isPlaying } = playerState;

  if (!currentTrack) {
    return (
      <div className="mini-player-container">
        <div className="mini-island" style={{ justifyContent: 'center', fontWeight: '800' }}>
          SUNNY+
        </div>
      </div>
    );
  }

  return (
    <div className="mini-player-container">
      <div className="mini-island">
        <img 
          src={currentTrack.imageUrl || currentTrack.artwork} 
          alt="cover" 
          className={`mini-art ${isPlaying ? 'playing' : ''}`}
        />
        <div className="mini-info">
          <div className="mini-title">{currentTrack.title}</div>
          <div className="mini-artist">{currentTrack.artist}</div>
        </div>
        <div className="mini-controls">
          <button className="mini-btn" onClick={() => sendCommand('prev')}>
            <FiSkipBack size={14} fill="currentColor" />
          </button>
          <button className="mini-btn play-btn" onClick={() => sendCommand('togglePlay')}>
            {isPlaying ? (
              <FiPause size={14} fill="currentColor" />
            ) : (
              <FiPlay size={14} fill="currentColor" style={{ marginLeft: 2 }} />
            )}
          </button>
          <button className="mini-btn" onClick={() => sendCommand('next')}>
            <FiSkipForward size={14} fill="currentColor" />
          </button>
        </div>
      </div>
    </div>
  );
}
