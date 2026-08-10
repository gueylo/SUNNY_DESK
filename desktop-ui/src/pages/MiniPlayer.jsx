import React, { useEffect, useState } from 'react';
import { FiPlay, FiPause, FiSkipForward, FiSkipBack } from 'react-icons/fi';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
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

    let unlistenStateUpdate;
    listen('sync-state-to-mini', (event) => {
      setPlayerState(event.payload.state);
    }).then(unlisten => unlistenStateUpdate = unlisten);

    return () => {
      if (unlistenStateUpdate) unlistenStateUpdate();
    }
  }, []);

  const sendCommand = (cmd) => {
    invoke('player_command_from_mini', { command: cmd }).catch(console.error);
  };

  const { currentTrack, isPlaying } = playerState;

  if (!currentTrack) {
    return (
      <div className="mini-player-container">
        <div className="mini-island">
          <img 
            src="/logo.png" 
            alt="cover" 
            className="mini-art"
          />
          <div className="mini-info">
            <div className="mini-title">SUNNY+</div>
            <div className="mini-artist">Ready to Play</div>
          </div>
          <div className="mini-controls">
            <button className="mini-btn play-btn" style={{ opacity: 0.5, cursor: 'default' }}>
              <FiPlay size={14} fill="currentColor" style={{ marginLeft: 2 }} />
            </button>
          </div>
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
