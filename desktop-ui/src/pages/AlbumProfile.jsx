import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getAlbumDetails, getPlaylistDetails } from '../services/musicMetadataService';
import { usePlayer } from '../context/PlayerContext';
import { FaPlay, FaPause, FaRandom, FaEllipsisH, FaHeart, FaArrowCircleDown, FaSearch, FaRegClock } from 'react-icons/fa';
import './AlbumProfile.css';

export default function AlbumProfile() {
  const { id } = useParams();
  const [album, setAlbum] = useState(null);
  const { 
    playTrack, currentTrack, isPlaying, togglePlay, isShuffle, toggleShuffle,
    likedAlbums, toggleLikeAlbum, downloadTrack, downloadedTrackIds
  } = usePlayer();
  
  const [isDownloading, setIsDownloading] = useState(false);

  const isCurrentAlbumPlaying = currentTrack && album && album.tracks.some(t => t.id === currentTrack.id);
  
  const isLiked = album && likedAlbums.some(a => a.id === album.id);
  const isFullyDownloaded = album && album.tracks.length > 0 && album.tracks.every(t => downloadedTrackIds.has(t.id));

  const handleDownloadAll = async () => {
    setIsDownloading(true);
    for (const track of album.tracks) {
      if (!downloadedTrackIds.has(track.id)) {
        await downloadTrack(track);
      }
    }
    setIsDownloading(false);
  };

  useEffect(() => {
    if (id) {
      if (id.includes('playlist')) {
        getPlaylistDetails(id).then(setAlbum);
      } else {
        getAlbumDetails(id).then(setAlbum);
      }
    }
  }, [id]);

  if (!album) {
    return <div style={{ padding: '40px', color: '#fff' }}>Loading album...</div>;
  }

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const totalDurationSeconds = album.tracks.reduce((acc, curr) => acc + (curr.duration || 0), 0);
  const totalDurationFormatted = `${Math.floor(totalDurationSeconds / 3600) > 0 ? Math.floor(totalDurationSeconds / 3600) + ' hr ' : ''}${Math.floor((totalDurationSeconds % 3600) / 60)} min`;

  return (
    <div className="album-profile-container">
      <div className="album-header">
        <div className="album-cover-shadow">
          <img src={album.imageUrl} alt={album.title} className="album-cover-img" />
        </div>
        
        <div className="album-header-content">
          <div className="album-type">Album</div>
          <h1 className="album-title">{album.title}</h1>
          <div className="album-meta">
            <span>{album.artist}</span>
            <span className="album-meta-secondary">• {album.tracks.length} songs, {totalDurationFormatted}</span>
          </div>
        </div>
      </div>

      <div className="album-action-bar">
        <div 
          className="album-play-btn" 
          onClick={() => {
            if (isCurrentAlbumPlaying) {
              togglePlay();
            } else if (album.tracks.length > 0) {
              playTrack(album.tracks[0], album.tracks);
            }
          }}
        >
          {isCurrentAlbumPlaying && isPlaying ? (
            <FaPause color="#000" size={20} />
          ) : (
            <FaPlay color="#000" size={20} style={{ marginLeft: '4px' }} />
          )}
        </div>
        
        <FaHeart 
          className="album-action-icon" 
          size={28} 
          style={{ color: isLiked ? 'var(--accent-primary)' : '#fff', cursor: 'pointer' }}
          onClick={() => toggleLikeAlbum(album)}
        />
        <FaArrowCircleDown 
          className="album-action-icon" 
          size={28} 
          style={{ 
            color: isFullyDownloaded ? 'var(--accent-primary)' : '#fff', 
            opacity: isDownloading ? 0.5 : 1, 
            cursor: isDownloading ? 'not-allowed' : 'pointer' 
          }}
          onClick={!isDownloading && !isFullyDownloaded ? handleDownloadAll : undefined}
        />
        
        <FaRandom 
          className="album-action-icon" 
          size={24} 
          onClick={toggleShuffle}
          style={{ color: isShuffle ? 'var(--accent-primary)' : '#fff' }}
        />
        <FaEllipsisH className="album-action-icon" size={24} />
        
        <div style={{ flex: 1 }} />
        <FaSearch className="album-action-icon" size={18} />
        <div className="album-meta-secondary" style={{ fontSize: '14px', cursor: 'pointer' }}>Custom order</div>
      </div>

      <div className="album-track-list-container">
        <div className="album-track-header-row">
          <div>#</div>
          <div>Title</div>
          <div>Album</div>
          <div>Date added</div>
          <div><FaRegClock size={16} /></div>
        </div>

        {album.tracks.map((track, index) => (
          <div 
            className="album-track-row" 
            key={track.id}
            onClick={() => playTrack(track, album.tracks)}
          >
            <div className="album-track-num">{index + 1}</div>
            
            <div className="album-track-info">
              {/* Only show track image if we want to treat it like a playlist where songs can come from different albums. Since it's an album, we can skip it, but to mimic the screenshot exactly which has images for each track, we'll show it. */}
              <img src={track.imageUrl || album.imageUrl} alt={track.title} className="album-track-info-img" />
              <div className="album-track-title-block">
                <div className="album-track-title" style={{ color: currentTrack?.id === track.id ? 'var(--accent-primary)' : '#fff' }}>
                  {track.title}
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span className="album-track-explicit">E</span>
                  <span className="album-track-artist">{track.artist}</span>
                </div>
              </div>
            </div>
            
            <div className="album-track-album">{track.album}</div>
            <div className="album-track-date">Just now</div>
            <div className="album-track-duration">{formatDuration(track.duration)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
