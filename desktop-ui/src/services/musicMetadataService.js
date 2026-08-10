import { apiFetch } from './apiFetch';
export const searchDeezer = async (query) => {
  try {
    const response = await apiFetch(`https://api.deezer.com/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) {
      throw new Error(`Deezer API error: ${response.status}`);
    }
    const data = await response.json();
    
    if (data && data.data && data.data.length > 0) {
      return data.data.map(track => ({
        id: `dz_${track.id}`,
        title: track.title ? (typeof track.title === 'string' ? track.title.replace(/deezer/ig, 'SUNNY+') : track.title) : track.title,
        artist: track.artist.name ? (typeof track.artist.name === 'string' ? track.artist.name.replace(/deezer/ig, 'SUNNY+') : track.artist.name) : track.artist.name,
        album: track.album.title ? (typeof track.album.title === 'string' ? track.album.title.replace(/deezer/ig, 'SUNNY+') : track.album.title) : track.album.title,
        duration: track.duration, // in seconds
        previewUrl: track.preview,
        imageUrl: track.album?.cover_xl || track.album?.cover_big || track.album?.cover || 'https://via.placeholder.com/150',
        provider: 'deezer',
        type: 'track',
        originalData: track
      }));
    }
    return [];
  } catch (error) {
    console.warn('Warning: Error searching Deezer:', error);
    return [];
  }
};

export const searchITunes = async (query) => {
  try {
    const response = await apiFetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=25`);
    if (!response.ok) {
      throw new Error(`iTunes API error: ${response.status}`);
    }
    const data = await response.json();
    
    if (data && data.results && data.results.length > 0) {
      return data.results.map(track => {
        // iTunes image is often 100x100. We can hack it to get a larger one by replacing '100x100bb.jpg' with '600x600bb.jpg'
        let imageUrl = track.artworkUrl100;
        if (imageUrl) {
          imageUrl = imageUrl.replace('100x100bb.jpg', '600x600bb.jpg');
        }

        return {
          id: `it_${track.trackId}`,
          title: track.trackName,
          artist: track.artistName,
          album: track.collectionName,
          duration: Math.floor((track.trackTimeMillis || 0) / 1000), // convert ms to seconds
          imageUrl: imageUrl || 'https://via.placeholder.com/150',
          provider: 'itunes',
          type: 'track',
          originalData: track
        };
      });
    }
    return [];
  } catch (error) {
    console.warn('Warning: Error searching iTunes:', error);
    return [];
  }
};

export const searchMusic = async (query, provider = 'all') => {
  let results = [];
  
  if (provider === 'deezer' || provider === 'all') {
    const deezerResults = await searchDeezer(query);
    results = [...results, ...deezerResults];
  }
  
  if (provider === 'itunes' || provider === 'all') {
    const itunesResults = await searchITunes(query);
    results = [...results, ...itunesResults];
  }
  
  // Sort results if combining, or just return as is
  // A simple sort could be alternating them or just returning one after the other.
  // For now, we return Deezer first then iTunes.
  return results;
};

export const searchMusicByLocation = async (locationString) => {
  if (!locationString) return [];
  
  let query = `Top Hits ${locationString}`;
  
  // Custom logic for Rwanda/Kigali to ensure local Rwandan music is fetched
  const locLower = locationString.toLowerCase();
  if (locLower.includes('kigali') || locLower.includes('rwanda')) {
    query = 'Rwandan hits';
  }
  
  return await searchMusic(query, 'all');
};

export const getUserLocation = async () => {
  return new Promise((resolve) => {
    // Try device location first
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const res = await apiFetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            if (res.ok) {
              const data = await res.json();
              if (data.address && data.address.country) {
                return resolve(data.address.country);
              }
            }
            throw new Error("Reverse geocoding failed");
          } catch (e) {
            console.warn("Device location reverse geocoding failed, falling back to IP", e);
            fallbackToIp();
          }
        },
        (error) => {
          console.warn("Device location denied or unavailable, falling back to IP", error);
          fallbackToIp();
        },
        { timeout: 5000, maximumAge: 60000 }
      );
    } else {
      fallbackToIp();
    }

    async function fallbackToIp() {
      try {
        const response = await apiFetch('http://ip-api.com/json/');
        if (!response.ok) throw new Error('Failed to get IP location');
        const data = await response.json();
        resolve(data.country || 'Global');
      } catch(e) {
        console.warn('Geolocation fallback failed:', e);
        resolve('Global');
      }
    }
  });
};

export const searchPlaylistsByLocation = async (locationString) => {
  if (!locationString || locationString === 'Global') return [];
  try {
    let query = `Top Hits ${locationString}`;
    const locLower = locationString.toLowerCase();
    if (locLower.includes('kigali') || locLower.includes('rwanda')) {
      query = 'Rwandan hits';
    }

    const response = await apiFetch(`https://api.deezer.com/search/playlist?q=${encodeURIComponent(query)}&limit=10`);
    if (!response.ok) throw new Error('Failed to search local playlists');
    const data = await response.json();

    if (data && data.data) {
      return data.data.map(pl => ({
        id: `dz_artist_playlist_${pl.id}`,
        title: pl.title ? pl.title.replace(/deezer/ig, 'SUNNY+') : pl.title,
        artist: pl.user ? pl.user.name.replace(/deezer/ig, 'SUNNY+') : 'SUNNY+',
        creator: pl.user ? pl.user.name.replace(/deezer/ig, 'SUNNY+') : 'SUNNY+',
        type: 'playlist',
        imageUrl: pl.picture_xl || pl.picture_big || pl.picture || 'https://via.placeholder.com/250'
      }));
    }
    return [];
  } catch(e) {
    console.warn("Failed to get local playlists:", e);
    return [];
  }
};

export const getTopArtists = async () => {
  try {
    const response = await apiFetch('https://api.deezer.com/chart/0/artists?limit=100');
    if (!response.ok) throw new Error('Failed to fetch top artists');
    const data = await response.json();
    if (data && data.data) {
      return data.data.map(artist => ({
        id: `artist_${artist.id}`,
        title: artist.name ? (typeof artist.name === 'string' ? artist.name.replace(/deezer/ig, 'SUNNY+') : artist.name) : artist.name,
        type: 'artist',
        imageUrl: artist.picture_xl || artist.picture_big || artist.picture || 'https://via.placeholder.com/150',
      }));
    }
    return [];
  } catch (error) {
    console.warn("Failed to get top artists");
    return [];
  }
};

export const getTopAlbums = async () => {
  try {
    const response = await apiFetch('https://api.deezer.com/chart/0/albums?limit=100');
    if (!response.ok) throw new Error('Failed to fetch top albums');
    const data = await response.json();
    if (data && data.data) {
      return data.data.map(album => ({
        id: `album_${album.id}`,
        title: album.title ? (typeof album.title === 'string' ? album.title.replace(/deezer/ig, 'SUNNY+') : album.title) : album.title,
        artist: album.artist.name ? (typeof album.artist.name === 'string' ? album.artist.name.replace(/deezer/ig, 'SUNNY+') : album.artist.name) : album.artist.name,
        type: 'album',
        imageUrl: album.cover_xl || album.cover_big || album.cover || 'https://via.placeholder.com/150',
      }));
    }
    return [];
  } catch (error) {
    console.warn("Failed to get top albums");
    return [];
  }
};

export const searchAlbums = async (query) => {
  try {
    const response = await apiFetch(`https://api.deezer.com/search/album?q=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error('Failed to search albums');
    const data = await response.json();
    if (data && data.data) {
      return data.data.map(album => ({
        id: `album_${album.id}`,
        title: album.title ? (typeof album.title === 'string' ? album.title.replace(/deezer/ig, 'SUNNY+') : album.title) : album.title,
        artist: album.artist && album.artist.name ? album.artist.name.replace(/deezer/ig, 'SUNNY+') : 'Various Artists',
        type: 'album',
        imageUrl: album.cover_xl || album.cover_big || album.cover || 'https://via.placeholder.com/150',
      }));
    }
    return [];
  } catch (error) {
    console.warn("Failed to search albums:", error);
    return [];
  }
};

export const searchArtists = async (query) => {
  try {
    const response = await apiFetch(`https://api.deezer.com/search/artist?q=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error('Failed to search artists');
    const data = await response.json();
    if (data && data.data) {
      return data.data.map(artist => ({
        id: `artist_${artist.id}`,
        title: artist.name ? (typeof artist.name === 'string' ? artist.name.replace(/deezer/ig, 'SUNNY+') : artist.name) : artist.name,
        name: artist.name ? (typeof artist.name === 'string' ? artist.name.replace(/deezer/ig, 'SUNNY+') : artist.name) : artist.name,
        type: 'artist',
        imageUrl: artist.picture_xl || artist.picture_big || artist.picture || 'https://via.placeholder.com/150',
      }));
    }
    return [];
  } catch (error) {
    console.warn("Failed to search artists:", error);
    return [];
  }
};

export const getArtistDetails = async (artistId) => {
  try {
    const id = artistId.replace('artist_', '');
    const response = await apiFetch(`https://api.deezer.com/artist/${id}`);
    if (!response.ok) throw new Error('Failed to fetch artist details');
    const data = await response.json();
    return {
      id: `artist_${data.id}`,
      name: data.name,
      imageUrl: data.picture_xl || data.picture_big || data.picture || 'https://via.placeholder.com/600',
      fans: data.nb_fan,
      albums: data.nb_album
    };
  } catch (error) {
    console.warn("Failed to get artist details:", error);
    return null;
  }
};

export const getArtistTopTracks = async (artistId) => {
  try {
    const id = artistId.replace('artist_', '');
    const response = await apiFetch(`https://api.deezer.com/artist/${id}/top?limit=50`);
    if (!response.ok) throw new Error('Failed to fetch artist tracks');
    const data = await response.json();
    
    if (data && data.data && data.data.length > 0) {
      return data.data.map(track => ({
        id: `dz_${track.id}`,
        title: track.title ? (typeof track.title === 'string' ? track.title.replace(/deezer/ig, 'SUNNY+') : track.title) : track.title,
        artist: track.artist.name ? (typeof track.artist.name === 'string' ? track.artist.name.replace(/deezer/ig, 'SUNNY+') : track.artist.name) : track.artist.name,
        album: track.album.title ? (typeof track.album.title === 'string' ? track.album.title.replace(/deezer/ig, 'SUNNY+') : track.album.title) : track.album.title,
        duration: track.duration,
        previewUrl: track.preview,
        imageUrl: track.album?.cover_xl || track.album?.cover_big || track.album?.cover || 'https://via.placeholder.com/150',
        provider: 'deezer',
        type: 'track',
        originalData: track
      }));
    }
    return [];
  } catch (error) {
    console.warn("Failed to get artist top tracks:", error);
    return [];
  }
};

export const getAlbumDetails = async (albumId) => {
  try {
    const id = albumId.replace('album_', '');
    const response = await apiFetch(`https://api.deezer.com/album/${id}`);
    if (!response.ok) throw new Error('Failed to fetch album details');
    const data = await response.json();
    
    let tracks = [];
    if (data.tracks && data.tracks.data) {
      tracks = data.tracks.data.map(track => ({
        id: `dz_${track.id}`,
        title: track.title ? (typeof track.title === 'string' ? track.title.replace(/deezer/ig, 'SUNNY+') : track.title) : track.title,
        artist: track.artist ? track.artist.name : (data.artist ? data.artist.name : 'Unknown Artist'),
        album: data.title,
        duration: track.duration,
        previewUrl: track.preview,
        imageUrl: data.cover_xl || data.cover_big || data.cover || 'https://via.placeholder.com/150',
        provider: 'deezer',
        type: 'track',
        originalData: track
      }));
    }

    return {
      id: `album_${data.id}`,
      title: data.title ? (typeof data.title === 'string' ? data.title.replace(/deezer/ig, 'SUNNY+') : data.title) : data.title,
      artist: data.artist?.name || 'Unknown Artist',
      imageUrl: data.cover_xl || data.cover_big || data.cover || 'https://via.placeholder.com/600',
      tracks: tracks
    };
  } catch (error) {
    console.warn("Failed to get album details:", error);
    return null;
  }
};

export const getArtistAlbums = async (artistId) => {
  try {
    const id = artistId.replace('artist_', '');
    const response = await apiFetch(`https://api.deezer.com/artist/${id}/albums?limit=50`);
    if (!response.ok) throw new Error('Failed to fetch artist albums');
    const data = await response.json();
    
    if (data && data.data && data.data.length > 0) {
      return data.data.map(album => ({
        id: `album_${album.id}`,
        title: album.title ? (typeof album.title === 'string' ? album.title.replace(/deezer/ig, 'SUNNY+') : album.title) : album.title,
        artist: album.artist ? album.artist.name : 'Unknown Artist',
        type: 'album',
        imageUrl: album.cover_xl || album.cover_big || album.cover || 'https://via.placeholder.com/150',
      }));
    }
    return [];
  } catch (error) {
    console.warn("Failed to get artist albums:", error);
    return [];
  }
};

export const getPlaylistDetails = async (playlistId) => {
  try {
    const id = playlistId.replace('dz_artist_playlist_', '').replace('playlist_', '');
    const response = await apiFetch(`https://api.deezer.com/playlist/${id}`);
    if (!response.ok) throw new Error('Failed to fetch playlist details');
    const data = await response.json();
    
    let tracks = [];
    if (data.tracks && data.tracks.data) {
      tracks = data.tracks.data.map(track => ({
        id: `dz_${track.id}`,
        title: track.title ? (typeof track.title === 'string' ? track.title.replace(/deezer/ig, 'SUNNY+') : track.title) : track.title,
        artist: track.artist ? track.artist.name : (data.artist ? data.artist.name : 'Unknown Artist'),
        album: track.album ? track.album.title : data.title,
        duration: track.duration,
        previewUrl: track.preview,
        imageUrl: track.album?.cover_xl || track.album?.cover_big || track.album?.cover || data.picture_xl || data.picture_big || data.picture || 'https://via.placeholder.com/150',
        provider: 'deezer',
        type: 'track',
        originalData: track
      }));
    }

    return {
      id: `playlist_${data.id}`,
      title: data.title ? (typeof data.title === 'string' ? data.title.replace(/deezer/ig, 'SUNNY+') : data.title) : data.title,
      artist: data.creator?.name || 'Unknown Creator',
      imageUrl: data.picture_xl || data.picture_big || data.picture || 'https://via.placeholder.com/600',
      tracks: tracks
    };
  } catch (error) {
    console.warn("Failed to get playlist details:", error);
    return null;
  }
};

export const getPlaylistsForArtists = async (artists) => {
  try {
    if (!artists || artists.length === 0) return [];
    const promises = artists.slice(0, 3).map(artist => 
      apiFetch(`https://api.deezer.com/search/playlist?q=${encodeURIComponent(artist.title || artist.name)}&limit=4`).then(r => r.json()).catch(() => null)
    );
    const results = await Promise.all(promises);
    
    let allPlaylists = [];
    results.forEach(data => {
      if (data && data.data) {
        allPlaylists.push(...data.data);
      }
    });
    
    allPlaylists = allPlaylists.sort(() => 0.5 - Math.random());
    
    return allPlaylists.map(pl => ({
      id: `dz_artist_playlist_${pl.id}`,
      title: pl.title ? pl.title.replace(/deezer/ig, 'SUNNY+') : pl.title,
      artist: pl.user ? pl.user.name.replace(/deezer/ig, 'SUNNY+') : 'SUNNY+',
      creator: pl.user ? pl.user.name.replace(/deezer/ig, 'SUNNY+') : 'SUNNY+',
      type: 'playlist',
      imageUrl: pl.picture_xl || pl.picture_big || pl.picture || 'https://via.placeholder.com/250'
    }));
  } catch(e) {
    console.warn("Failed to get playlists for artists:", e);
    return [];
  }
};

export const getPlaylistsByGenre = async (genreName) => {
  try {
    const response = await apiFetch(`https://api.deezer.com/search/playlist?q=${encodeURIComponent(genreName)}&limit=30`);
    if (!response.ok) throw new Error('Failed to fetch genre playlists');
    const data = await response.json();
    
    if (data && data.data) {
      return data.data.map(pl => ({
        id: `dz_artist_playlist_${pl.id}`,
        title: pl.title ? pl.title.replace(/deezer/ig, 'SUNNY+') : pl.title,
        artist: pl.user ? pl.user.name.replace(/deezer/ig, 'SUNNY+') : 'SUNNY+',
        creator: pl.user ? pl.user.name.replace(/deezer/ig, 'SUNNY+') : 'SUNNY+',
        type: 'playlist',
        imageUrl: pl.picture_xl || pl.picture_big || pl.picture || 'https://via.placeholder.com/250'
      }));
    }
    return [];
  } catch(e) {
    console.warn("Failed to get playlists for genre:", e);
    return [];
  }
};

export const getSimilarTracks = async (track) => {
  try {
    let artistId = track.originalData?.artist?.id;
    if (!artistId) {
      const response = await apiFetch(`https://api.deezer.com/search/artist?q=${encodeURIComponent(track.artist)}`);
      const data = await response.json();
      if (data && data.data && data.data.length > 0) {
        artistId = data.data[0].id;
      }
    }

    if (artistId) {
      const response = await apiFetch(`https://api.deezer.com/artist/${artistId}/radio`);
      if (response.ok) {
        const data = await response.json();
        if (data && data.data) {
          return data.data.map(t => ({
             id: `dz_${t.id}`,
             title: t.title,
             artist: t.artist.name,
             album: t.album.title,
             duration: t.duration,
             previewUrl: t.preview,
             imageUrl: t.album?.cover_xl || t.album?.cover_big || t.album?.cover || 'https://via.placeholder.com/150',
             provider: 'deezer',
             type: 'track',
             originalData: t
          }));
        }
      }
    }
    return [];
  } catch (error) {
    console.warn("Failed to get similar tracks:", error);
    return [];
  }
};

const CACHE_KEY = 'deezer_genres';
const CACHE_TIME_KEY = 'deezer_genres_time';
const HOURS_25 = 25 * 60 * 60 * 1000;

export const getCachedGenres = async () => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    const cachedTime = localStorage.getItem(CACHE_TIME_KEY);
    
    if (cached && cachedTime && (Date.now() - parseInt(cachedTime, 10) < HOURS_25)) {
      return JSON.parse(cached);
    }
    
    const response = await apiFetch('https://api.deezer.com/genre');
    if (!response.ok) throw new Error('Failed to fetch genres');
    const data = await response.json();
    
    if (data && data.data) {
      const genres = data.data.filter(g => g.id !== 0);
      localStorage.setItem(CACHE_KEY, JSON.stringify(genres));
      localStorage.setItem(CACHE_TIME_KEY, Date.now().toString());
      return genres;
    }
    return [];
  } catch (error) {
    console.warn("Failed to get cached genres:", error);
    // If fetch fails, try to return expired cache if it exists
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) return JSON.parse(cached);
    return [];
  }
};

