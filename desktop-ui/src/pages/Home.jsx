import React, { useState, useEffect } from 'react';
import TopArtists from '../components/TopArtists';
import HorizontalTrackList from '../components/HorizontalTrackList';
import HeroCarousel from '../components/HeroCarousel';
import { usePlayer } from '../context/PlayerContext';
import { getTopArtists, searchDeezer, getTopAlbums, getArtistTopTracks, getPlaylistsForArtists } from '../services/musicMetadataService';

export default function Home() {
  const [topArtistsData, setTopArtistsData] = useState([]);
  const [recentMixtapes, setRecentMixtapes] = useState([]);
  const [artistSpotlight, setArtistSpotlight] = useState([]);
  const [artistPlaylists, setArtistPlaylists] = useState([]);
  
  const { playTrack, recentlyPlayedTracks, followedArtists } = usePlayer();

  useEffect(() => {
    // 1. Artists
    getTopArtists().then(artists => {
      setTopArtistsData(artists.slice(0, 10));
      
      if (followedArtists && followedArtists.length > 0) {
        getPlaylistsForArtists(followedArtists).then(playlists => {
          setArtistPlaylists(playlists.slice(0, 10));
        });
      } else {
        setArtistPlaylists([]);
      }
      
      // Fetch Artist Spotlight (using the first top artist's tracks)
      if (artists.length > 0) {
        getArtistTopTracks(artists[0].id).then(tracks => {
          setArtistSpotlight(tracks.slice(0, 10));
        });
      }
    });

    // 2. Recent Mixtapes / Albums
    getTopAlbums().then(albums => {
      setRecentMixtapes(albums.slice(0, 10));
    });
  }, []);

  return (
    <div style={{ padding: '0 40px 40px 40px', flex: 1, overflowY: 'auto' }}>
      {/* Hero Carousel - Playlists from Artists You Follow */}
      <HeroCarousel 
        items={artistPlaylists} 
        onPlay={(playlist) => {
          if (playTrack) playTrack(playlist);
        }} 
      />

      {/* 2. Artists */}
      <TopArtists artists={topArtistsData} />

      {/* 4. Artist Spotlight */}
      <HorizontalTrackList 
        title={topArtistsData.length > 0 ? `Artist Spotlight: ${topArtistsData[0].title}` : 'Artist Spotlight'} 
        items={artistSpotlight} 
        onPlay={playTrack} 
      />

    </div>
  );
}
