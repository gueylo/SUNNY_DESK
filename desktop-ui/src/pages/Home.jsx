import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopArtists from '../components/TopArtists';
import HorizontalTrackList from '../components/HorizontalTrackList';
import HeroCarousel from '../components/HeroCarousel';
import { usePlayer } from '../context/PlayerContext';
import { getTopArtists, searchDeezer, getTopAlbums, getArtistTopTracks, getPlaylistsForArtists, getUserLocation, searchMusicByLocation, searchPlaylistsByLocation } from '../services/musicMetadataService';

export default function Home() {
  const [topArtistsData, setTopArtistsData] = useState(() => JSON.parse(localStorage.getItem('home_topArtists') || '[]'));
  const [recentMixtapes, setRecentMixtapes] = useState(() => JSON.parse(localStorage.getItem('home_recentMixtapes') || '[]'));
  const [artistSpotlight, setArtistSpotlight] = useState(() => JSON.parse(localStorage.getItem('home_artistSpotlight') || '[]'));
  const [artistPlaylists, setArtistPlaylists] = useState(() => JSON.parse(localStorage.getItem('home_artistPlaylists') || '[]'));
  const [followedPlaylists, setFollowedPlaylists] = useState(() => JSON.parse(localStorage.getItem('home_followedPlaylists') || '[]'));
  const [localCountry, setLocalCountry] = useState(() => localStorage.getItem('home_localCountry') || '');
  const [localTrendingTracks, setLocalTrendingTracks] = useState(() => JSON.parse(localStorage.getItem('home_localTrendingTracks') || '[]'));
  const [localTrendingPlaylists, setLocalTrendingPlaylists] = useState(() => JSON.parse(localStorage.getItem('home_localTrendingPlaylists') || '[]'));
  
  const [spotlightIndex, setSpotlightIndex] = useState(() => parseInt(localStorage.getItem('home_spotlightIndex') || '0', 10));

  const { playTrack, followedArtists } = usePlayer();
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch initial data in the background and update cache
    getTopArtists().then(artists => {
      const top10 = artists.slice(0, 10);
      setTopArtistsData(top10);
      localStorage.setItem('home_topArtists', JSON.stringify(top10));
      
      const sources = (followedArtists && followedArtists.length > 0) ? followedArtists.slice(0, 5) : top10.slice(0, 5);
      
      Promise.all(sources.map(async (artist) => {
        try {
          const res = await fetch(`https://api.deezer.com/artist/${artist.id}`);
          const data = await res.json();
          return {
            id: artist.id,
            title: `This is ${artist.title || artist.name}`,
            artist: artist.title || artist.name,
            creator: 'SUNNY+',
            type: 'artist_mix',
            imageUrl: data.picture_xl || data.picture_big || data.picture || artist.imageUrl
          };
        } catch(e) {
          return {
            id: artist.id,
            title: `This is ${artist.title || artist.name}`,
            artist: artist.title || artist.name,
            creator: 'SUNNY+',
            type: 'artist_mix',
            imageUrl: artist.imageUrl
          };
        }
      })).then(virtualPlaylists => {
        setArtistPlaylists(virtualPlaylists);
        localStorage.setItem('home_artistPlaylists', JSON.stringify(virtualPlaylists));
      });
      
      // Fetch Artist Spotlight initially if no cache
      if (top10.length > 0) {
        const cachedSpotlight = localStorage.getItem('home_artistSpotlight');
        if (!cachedSpotlight || cachedSpotlight === '[]') {
          getArtistTopTracks(top10[0].id).then(tracks => {
            const tList = tracks.slice(0, 10);
            setArtistSpotlight(tList);
            localStorage.setItem('home_artistSpotlight', JSON.stringify(tList));
            localStorage.setItem('home_spotlightIndex', '0');
            localStorage.setItem('home_spotlightLastRotation', Date.now().toString());
          });
        }
      }

      // Fetch Playlists from followed artists
      if (followedArtists && followedArtists.length > 0) {
        getPlaylistsForArtists(followedArtists).then(playlists => {
          setFollowedPlaylists(playlists);
          localStorage.setItem('home_followedPlaylists', JSON.stringify(playlists));
        });
      }
    });

    getTopAlbums().then(albums => {
      const aList = albums.slice(0, 10);
      setRecentMixtapes(aList);
      localStorage.setItem('home_recentMixtapes', JSON.stringify(aList));
    });

    // Fetch Location-based trending
    getUserLocation().then(country => {
      if (country && country !== 'Global') {
        setLocalCountry(country);
        localStorage.setItem('home_localCountry', country);
        
        searchMusicByLocation(country).then(tracks => {
          const limited = tracks.slice(0, 10);
          setLocalTrendingTracks(limited);
          localStorage.setItem('home_localTrendingTracks', JSON.stringify(limited));
        });
        
        searchPlaylistsByLocation(country).then(playlists => {
          const limited = playlists.slice(0, 10);
          setLocalTrendingPlaylists(limited);
          localStorage.setItem('home_localTrendingPlaylists', JSON.stringify(limited));
        });
      }
    });
  }, [followedArtists]); // Update when followed artists changes so banner updates

  // Rotate Artist Spotlight every 33 minutes
  useEffect(() => {
    if (topArtistsData.length === 0) return;
    
    const checkRotation = () => {
      const lastRotation = parseInt(localStorage.getItem('home_spotlightLastRotation') || '0', 10);
      const now = Date.now();
      const THIRTY_THREE_MINS = 33 * 60 * 1000;
      
      if (now - lastRotation >= THIRTY_THREE_MINS) {
        setSpotlightIndex(prev => {
          const nextIdx = (prev + 1) % topArtistsData.length;
          const nextArtist = topArtistsData[nextIdx];
          if (nextArtist) {
            getArtistTopTracks(nextArtist.id).then(tracks => {
              const tList = tracks.slice(0, 10);
              setArtistSpotlight(tList);
              localStorage.setItem('home_artistSpotlight', JSON.stringify(tList));
              localStorage.setItem('home_spotlightIndex', nextIdx.toString());
              localStorage.setItem('home_spotlightLastRotation', now.toString());
            });
          }
          return nextIdx;
        });
      }
    };

    checkRotation(); // Check on mount
    const interval = setInterval(checkRotation, 60000); // Check every minute if rotation is needed

    return () => clearInterval(interval);
  }, [topArtistsData]);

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

      {/* Location-based rows */}
      {localTrendingPlaylists.length > 0 && (
        <HorizontalTrackList 
          title={`Trending Playlists in ${localCountry}`} 
          items={localTrendingPlaylists} 
          isAlbum={true}
          onPlay={(item) => navigate(`/album/${item.id}`)} 
        />
      )}
      
      {localTrendingTracks.length > 0 && (
        <HorizontalTrackList 
          title={`Trending Songs in ${localCountry}`} 
          items={localTrendingTracks} 
          onPlay={playTrack} 
        />
      )}

      {/* 3. Followed Artist Playlists */}
      {followedPlaylists && followedPlaylists.length > 0 && (
        <HorizontalTrackList 
          title="Playlists From Artists You Follow" 
          items={followedPlaylists} 
          isAlbum={true}
          onPlay={(item) => navigate(`/album/${item.id}`)} 
          seeAllLink="/artists"
        />
      )}

      {/* 4. Artist Spotlight */}
      <HorizontalTrackList 
        title={topArtistsData.length > 0 && topArtistsData[spotlightIndex] ? `Artist Spotlight: ${topArtistsData[spotlightIndex].title}` : 'Artist Spotlight'} 
        items={artistSpotlight} 
        onPlay={playTrack} 
        seeAllLink={topArtistsData.length > 0 && topArtistsData[spotlightIndex] ? `/artist/${topArtistsData[spotlightIndex].id}` : '/artists'}
      />

    </div>
  );
}
