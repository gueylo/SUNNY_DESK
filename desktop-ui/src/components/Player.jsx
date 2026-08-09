import React, { useRef } from 'react';
import './Player.css';
import { FiRepeat, FiSkipBack, FiPlay, FiPause, FiSkipForward, FiShuffle, FiHeart, FiMic, FiList, FiVolume2, FiMaximize2 } from 'react-icons/fi';
import { usePlayer } from '../context/PlayerContext';

export default function Player() {
  const { 
    currentTrack, 
    isPlaying, 
    currentTime, 
    duration, 
    togglePlay, 
    nextTrack, 
    prevTrack,
    seekTo,
    isShuffle,
    toggleShuffle,
    repeatMode,
    toggleRepeat,
    likedTracks,
    toggleLikeTrack
  } = usePlayer();

  const isLiked = currentTrack && likedTracks.some(t => t.id === currentTrack.id);

  if (!currentTrack) {
    return (
      <div className="player-container" style={{ justifyContent: 'center', color: '#b3b3b3', fontSize: '14px' }}>
        Select a track to play
      </div>
    );
  }

  const handleTimelineClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    seekTo(percent * duration);
  };

  return (
    <div className="player-container">
      {/* LEFT: Track Info */}
      <div className="player-left">
        <div className="player-artwork-wrapper">
          <img src={currentTrack.imageUrl || currentTrack.artwork || 'https://via.placeholder.com/56'} alt="Now Playing" className="player-artwork" />
        </div>
        <div className="player-info">
          <div className="player-song-title">{currentTrack.title}</div>
          <div className="player-song-artist">{currentTrack.artist}</div>
        </div>
        <button className="player-like-btn" onClick={() => toggleLikeTrack(currentTrack)} style={{ color: isLiked ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
          <FiHeart fill={isLiked ? 'currentColor' : 'none'} size={16} />
        </button>
      </div>

      {/* CENTER: Controls & Timeline */}
      <div className="player-center">
        <div className="player-controls">
          <button className="control-btn" onClick={toggleShuffle} style={{ color: isShuffle ? 'var(--accent-primary)' : 'inherit' }}>
            <FiShuffle size={16} />
          </button>
          <button className="control-btn" onClick={prevTrack}>
            <FiSkipBack size={20} fill="currentColor" />
          </button>
          <button className="control-btn play-btn" onClick={togglePlay}>
            {isPlaying ? (
              <FiPause size={16} fill="currentColor" />
            ) : (
              <FiPlay size={16} fill="currentColor" style={{ marginLeft: 2 }} />
            )}
          </button>
          <button className="control-btn" onClick={nextTrack}>
            <FiSkipForward size={20} fill="currentColor" />
          </button>
          <button className="control-btn" onClick={toggleRepeat} style={{ color: repeatMode !== 'off' ? 'var(--accent-primary)' : 'inherit', position: 'relative' }}>
            <FiRepeat size={16} />
            {repeatMode === 'one' && <span style={{ position: 'absolute', fontSize: '8px', top: -6 }}>1</span>}
          </button>
        </div>
        
        <div className="player-timeline">
          <span className="time-text">{Math.floor(currentTime / 60)}:{(Math.floor(currentTime) % 60).toString().padStart(2, '0')}</span>
          <div className="timeline-bar" onClick={handleTimelineClick}>
            <div className="timeline-progress" style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}></div>
          </div>
          <span className="time-text">{Math.floor(duration / 60)}:{(Math.floor(duration) % 60).toString().padStart(2, '0')}</span>
        </div>
      </div>

      {/* RIGHT: Extras */}
      <div className="player-right">
        <button className="right-btn"><FiMic size={16} /></button>
        <button className="right-btn"><FiList size={16} /></button>
        <button className="right-btn"><FiVolume2 size={16} /></button>
        <div className="volume-bar">
          <div className="volume-progress"></div>
        </div>
        <button className="right-btn"><FiMaximize2 size={16} /></button>
      </div>
    </div>
  );
}
