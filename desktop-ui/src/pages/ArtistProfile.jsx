import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getArtistDetails, getArtistTopTracks, getArtistAlbums } from '../services/musicMetadataService';
import { usePlayer } from '../context/PlayerContext';
import { MdVerified } from 'react-icons/md';
import { FaPlay, FaPause, FaRandom, FaEllipsisH } from 'react-icons/fa';
import './ArtistProfile.css';

export default function ArtistProfile() {
  const { id } = useParams();
  const [artist, setArtist] = useState(null);
  const [topTracks, setTopTracks] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [activeTab, setActiveTab] = useState('songs');
  const { playTrack, followedArtists, toggleFollowArtist, currentTrack, isPlaying, togglePlay } = usePlayer();
  const navigate = useNavigate();

  const isFollowing = artist && followedArtists.some(a => a.id === artist.id);
  const isCurrentArtistPlaying = currentTrack && artist && (currentTrack.artist === artist.name || currentTrack.originalData?.artist?.id?.toString() === artist.id.replace('artist_', ''));

  useEffect(() => {
    if (id) {
      getArtistDetails(id).then(setArtist);
      getArtistTopTracks(id).then(setTopTracks);
      getArtistAlbums(id).then(setAlbums);
    }
  }, [id]);

  if (!artist) {
    return <div style={{ padding: '40px', color: '#fff' }}>Loading artist...</div>;
  }

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const formatPlays = (fans) => {
    if (!fans) return '1,234,567';
    return fans.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  return (
    <div className="artist-profile-container">
      <div className="artist-header">
        <div 
          className="artist-header-bg" 
          style={{ backgroundImage: `url(${artist.imageUrl})` }}
        />
        <div className="artist-header-overlay" />
        
        <div className="artist-header-content">
          <div className="artist-verified">
            <MdVerified className="artist-verified-icon" size={24} />
            <span>Verified Artist</span>
          </div>
          <h1 className="artist-name-large">{artist.name}</h1>
          <div className="artist-listeners">{formatPlays(artist.fans)} monthly listeners</div>
        </div>
      </div>

      <div className="artist-action-bar">
        <div 
          className="artist-play-btn" 
          onClick={() => {
            if (isCurrentArtistPlaying) {
              togglePlay();
            } else if (topTracks.length > 0) {
              playTrack(topTracks[0], topTracks);
            }
          }}
        >
          {isCurrentArtistPlaying && isPlaying ? (
            <FaPause color="#000" size={20} />
          ) : (
            <FaPlay color="#000" size={20} style={{ marginLeft: '4px' }} />
          )}
        </div>
        
        <FaRandom 
          className="artist-action-icon" 
          size={24} 
          onClick={() => {
            if (topTracks.length > 0) {
              const shuffled = [...topTracks].sort(() => 0.5 - Math.random());
              playTrack(shuffled[0], shuffled);
            }
          }}
        />
        
        <div 
          className="artist-follow-btn" 
          onClick={() => artist && toggleFollowArtist(artist)}
          style={{ borderColor: isFollowing ? 'var(--accent-primary)' : '#878787', color: isFollowing ? 'var(--accent-primary)' : '#fff' }}
        >
          {isFollowing ? 'Following' : 'Follow'}
        </div>
        
        <FaEllipsisH className="artist-action-icon" size={24} />
      </div>

      <div className="artist-popular-section">
        <div style={{ display: 'flex', gap: '30px', marginBottom: '30px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div 
            onClick={() => setActiveTab('songs')}
            style={{ 
              paddingBottom: '15px', 
              cursor: 'pointer', 
              fontWeight: '700', 
              fontSize: '18px',
              color: activeTab === 'songs' ? '#fff' : '#b3b3b3',
              borderBottom: activeTab === 'songs' ? '3px solid var(--accent-primary)' : '3px solid transparent'
            }}
          >
            Popular Tracks
          </div>
          <div 
            onClick={() => setActiveTab('albums')}
            style={{ 
              paddingBottom: '15px', 
              cursor: 'pointer', 
              fontWeight: '700', 
              fontSize: '18px',
              color: activeTab === 'albums' ? '#fff' : '#b3b3b3',
              borderBottom: activeTab === 'albums' ? '3px solid var(--accent-primary)' : '3px solid transparent'
            }}
          >
            Albums & Singles
          </div>
        </div>

        {activeTab === 'songs' && (
          <div className="artist-track-list">
            {topTracks.map((track, index) => (
              <div 
                className="artist-track-row" 
                key={track.id}
                onClick={() => playTrack(track, topTracks)}
              >
                <div className="artist-track-num">{index + 1}</div>
                <div className="artist-track-info">
                  <img src={track.imageUrl} alt={track.title} className="artist-track-img" />
                  <div className="artist-track-title-block">
                    <div className="artist-track-title" style={{ color: currentTrack?.id === track.id ? 'var(--accent-primary)' : '#fff' }}>
                      {track.title}
                    </div>
                    <div className="artist-track-explicit">E</div>
                  </div>
                </div>
                <div className="artist-track-plays">
                  {formatPlays((track.id.split('').reduce((a,b)=>a+b.charCodeAt(0),0) * 1234567) % 100000000 + 10000000)}
                </div>
                <div className="artist-track-duration">
                  {formatDuration(track.duration)}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'albums' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '30px' }}>
            {albums.map((album) => (
              <div 
                key={album.id} 
                onClick={() => navigate(`/album/${album.id}`)}
                style={{ display: 'flex', flexDirection: 'column', cursor: 'pointer', transition: 'transform 0.2s' }} 
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'} 
                onMouseLeave={e => e.currentTarget.style.transform = 'none'}
              >
                <img 
                  src={album.imageUrl} 
                  alt={album.title} 
                  style={{ width: '100%', aspectRatio: '1', borderRadius: '8px', objectFit: 'cover', marginBottom: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }} 
                />
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#fff', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {album.title}
                </div>
                <div style={{ fontSize: '14px', color: '#b3b3b3' }}>
                  {new Date().getFullYear() - Math.floor(Math.random() * 5)} • Album
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
