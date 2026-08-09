import React, { useRef, useState } from 'react';
import './Player.css';
import { FiRepeat, FiSkipBack, FiPlay, FiPause, FiSkipForward, FiShuffle, FiHeart, FiMic, FiList, FiVolume2, FiDownload, FiCheckCircle } from 'react-icons/fi';
import { usePlayer } from '../context/PlayerContext';
import { useNavigate } from 'react-router-dom';

export default function Player() {
  const navigate = useNavigate();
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
    toggleLikeTrack,
    volume,
    setVolume,
    downloadTrack,
    removeDownload,
    downloadedTrackIds
  } = usePlayer();

  const [isDownloading, setIsDownloading] = useState(false);
  const isDownloaded = currentTrack && downloadedTrackIds.has(currentTrack.id);

  const handleDownloadClick = async () => {
    if (!currentTrack) return;
    if (isDownloaded) {
      await removeDownload(currentTrack.id);
    } else {
      setIsDownloading(true);
      await downloadTrack(currentTrack);
      setIsDownloading(false);
    }
  };

  const isLiked = currentTrack && likedTracks.some(t => t.id === currentTrack.id);

  const displayTrack = currentTrack || {
    title: 'Ready to Play',
    artist: 'SUNNY+',
    imageUrl: 'https://via.placeholder.com/56'
  };

  const handleTimelineClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    seekTo(percent * duration);
  };

  const handleVolumeClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    let percent = (e.clientX - rect.left) / rect.width;
    if (percent < 0) percent = 0;
    if (percent > 1) percent = 1;
    setVolume(percent);
  };

  return (
    <div className="player-container">
      {/* LEFT: Track Info */}
      <div className="player-left">
        <div className="player-artwork-wrapper">
          <img src={displayTrack.imageUrl || displayTrack.artwork || 'https://via.placeholder.com/56'} alt="Now Playing" className="player-artwork" />
        </div>
        <div className="player-info">
          <div className="player-song-title">{displayTrack.title}</div>
          <div className="player-song-artist">{displayTrack.artist}</div>
        </div>
        <button className="player-like-btn" onClick={() => toggleLikeTrack(displayTrack)} style={{ color: isLiked ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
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
          <button className="control-btn" onClick={toggleRepeat} style={{ color: repeatMode !== 'off' ? 'var(--accent-primary)' : 'inherit', display: 'flex', alignItems: 'center', gap: '2px' }}>
            <FiRepeat size={16} />
            {repeatMode === 'one' && <span style={{ fontSize: '10px', fontWeight: 'bold' }}>1</span>}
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
        <button className="right-btn" onClick={() => navigate('/lyrics')}><FiMic size={16} /></button>
        <button className="right-btn" onClick={() => navigate('/queue')}><FiList size={16} /></button>
        <button className="right-btn"><FiVolume2 size={16} /></button>
        <div className="volume-bar" onClick={handleVolumeClick}>
          <div className="volume-progress" style={{ width: `${volume * 100}%` }}></div>
        </div>
        <button 
          className="right-btn" 
          onClick={handleDownloadClick}
          disabled={isDownloading}
          style={{ color: isDownloaded ? 'var(--accent-primary)' : 'inherit', opacity: isDownloading ? 0.5 : 1 }}
        >
          {isDownloaded ? <FiCheckCircle size={16} /> : <FiDownload size={16} />}
        </button>
      </div>
    </div>
  );
}
