import { apiFetch } from '../services/apiFetch';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { getSimilarTracks } from '../services/musicMetadataService';
import { resolveListenFreeAudio } from '../services/listenfreeAudioService';
import { extractJioSaavnAudioUrl } from '../services/jiosaavnAudioService';
import { resolveSoundCloudAudio } from '../services/soundcloudAudioService';
import { saveTrack, getTrackAudio, getDownloadedTracks, deleteTrack } from '../services/offlineAudioService';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off' | 'all' | 'one'
  
  const [likedTracks, setLikedTracks] = useState([]);
  const [likedAlbums, setLikedAlbums] = useState([]);
  const [recentlyPlayedTracks, setRecentlyPlayedTracks] = useState([]);
  const [followedArtists, setFollowedArtists] = useState([]);
  const [downloadedTrackIds, setDownloadedTrackIds] = useState(new Set());
  const [downloadedTracks, setDownloadedTracks] = useState([]);
  
  const [volume, setVolumeState] = useState(1);

  const setVolume = (val) => {
    setVolumeState(val);
    invoke('store_set', { key: 'playerVolume', value: val.toString() }).catch(console.error);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  };

  // Use refs to avoid closure stale state in audio events
  const audioRef = useRef(new Audio());
  const queueRef = useRef([]);
  const currentIndexRef = useRef(0);
  const currentTrackRef = useRef(null);
  const repeatModeRef = useRef('off');
  const isShuffleRef = useRef(false);

  useEffect(() => {
    queueRef.current = queue;
    currentIndexRef.current = currentIndex;
    currentTrackRef.current = currentTrack;
    repeatModeRef.current = repeatMode;
    isShuffleRef.current = isShuffle;
    
    if (currentTrack) {
      invoke('store_set', { key: 'playerState', value: JSON.stringify({
        currentTrack,
        queue,
        currentIndex
      })}).catch(console.error);

      // Update Native OS Taskbar / Tray Media Controls
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: currentTrack.title,
          artist: currentTrack.artist || 'Unknown Artist',
          album: currentTrack.album || 'Unknown Album',
          artwork: [
            { src: currentTrack.imageUrl, sizes: '512x512', type: 'image/jpeg' }
          ]
        });
      }
    }

    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    }

    // Broadcast state to Mini Window via backend
    invoke('player_state_update', { state: {
      currentTrack,
      isPlaying,
      currentTime,
      duration
    }}).catch(console.error);

    invoke('sync_state_to_mobile', { state: {
      currentTrack,
      isPlaying,
      currentTime,
      duration,
      queue,
      currentIndex
    }}).catch(console.error);
  }, [queue, currentIndex, currentTrack, repeatMode, isShuffle, isPlaying, currentTime, duration]);

  const commandHandlers = useRef({});
  // We'll populate this just before we return so it has latest functions.

  useEffect(() => {
    let unlistenPlayerCommand;
    let unlistenMobileCommand;

    listen('player-command', (event) => {
      const command = event.payload;
      if (command === 'togglePlay' && commandHandlers.current.togglePlay) commandHandlers.current.togglePlay();
      if (command === 'next' && commandHandlers.current.nextTrack) commandHandlers.current.nextTrack();
      if (command === 'prev' && commandHandlers.current.prevTrack) commandHandlers.current.prevTrack();
    }).then(unlisten => unlistenPlayerCommand = unlisten);

    listen('on-mobile-command', (event) => {
      const { command, payload } = event.payload;
      if (command === 'togglePlay' && commandHandlers.current.togglePlay) commandHandlers.current.togglePlay();
      if (command === 'next' && commandHandlers.current.nextTrack) commandHandlers.current.nextTrack();
      if (command === 'prev' && commandHandlers.current.prevTrack) commandHandlers.current.prevTrack();
      if (command === 'playTrack' && commandHandlers.current.playTrack) commandHandlers.current.playTrack(payload.track, payload.queue);
      if (command === 'seekTo' && commandHandlers.current.seekTo) commandHandlers.current.seekTo(payload.seconds);
    }).then(unlisten => unlistenMobileCommand = unlisten);

    // Set up Native OS Taskbar / Tray Action Handlers
    if ('mediaSession' in navigator) {
      navigator.mediaSession.setActionHandler('play', () => commandHandlers.current.togglePlay && commandHandlers.current.togglePlay());
      navigator.mediaSession.setActionHandler('pause', () => commandHandlers.current.togglePlay && commandHandlers.current.togglePlay());
      navigator.mediaSession.setActionHandler('previoustrack', () => commandHandlers.current.prevTrack && commandHandlers.current.prevTrack());
      navigator.mediaSession.setActionHandler('nexttrack', () => commandHandlers.current.nextTrack && commandHandlers.current.nextTrack());
    }

    // Load persistent local storage data from backend
    const loadSettings = async () => {
      try {
        const vol = await invoke('store_get', { key: 'playerVolume' });
        if (vol !== null) {
          setVolumeState(parseFloat(vol));
          if (audioRef.current) audioRef.current.volume = parseFloat(vol);
        }

        const storedLiked = await invoke('store_get', { key: 'likedTracks' });
        if (storedLiked) setLikedTracks(JSON.parse(storedLiked));
        
        const storedLikedAlbums = await invoke('store_get', { key: 'likedAlbums' });
        if (storedLikedAlbums) setLikedAlbums(JSON.parse(storedLikedAlbums));
        
        const storedRecent = await invoke('store_get', { key: 'recentlyPlayedTracks' });
        if (storedRecent) setRecentlyPlayedTracks(JSON.parse(storedRecent));

        const storedArtists = await invoke('store_get', { key: 'followedArtists' });
        if (storedArtists) setFollowedArtists(JSON.parse(storedArtists));

        const storedPlayer = await invoke('store_get', { key: 'playerState' });
        if (storedPlayer) {
          const state = JSON.parse(storedPlayer);
          if (state.currentTrack) setCurrentTrack(state.currentTrack);
          if (state.queue) setQueue(state.queue);
          if (state.currentIndex !== undefined) setCurrentIndex(state.currentIndex);
        }
      } catch(e) {}
    };
    loadSettings();

      getDownloadedTracks().then(tracks => {
        setDownloadedTrackIds(new Set(tracks.map(t => t.id)));
        setDownloadedTracks(tracks);
      });


    const audio = audioRef.current;
    audio.volume = volume;
    
    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration || 0);
    };
    
    const onEnded = () => {
      handleNextTrack(true);
    };

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onWaiting = () => setIsLoadingAudio(true);
    const onCanPlay = () => setIsLoadingAudio(false);
    const onError = () => {
      console.warn("Audio error:", audio.error);
      setIsLoadingAudio(false);
      handleNextTrack(true); // skip to next on error
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('error', onError);
      audio.pause();
      if (unlistenPlayerCommand) unlistenPlayerCommand();
      if (unlistenMobileCommand) unlistenMobileCommand();
    };
  }, []);

  const loadAndPlay = async (track) => {
    if (!track) return;
    
    setIsLoadingAudio(true);
    
    // Add to recently played
    setRecentlyPlayedTracks(prev => {
      const filtered = prev.filter(t => t.id !== track.id);
      const next = [track, ...filtered].slice(0, 20);
      invoke('store_set', { key: 'recentlyPlayedTracks', value: JSON.stringify(next) }).catch(console.error);
      return next;
    });

    try {
      let url = null;
      
      const offlineBlob = await getTrackAudio(track.id);
      if (offlineBlob) {
        url = URL.createObjectURL(offlineBlob);
      } else {
        // 1. ListenFree Extraction
        if (!url) url = await resolveListenFreeAudio(track);
        // 2. JioSaavn Extraction
        if (!url) url = await extractJioSaavnAudioUrl(track);
        // 3. SoundCloud Extraction
        if (!url) url = await resolveSoundCloudAudio(track);

        // 4. Final fallback to preview
        if (!url && track.previewUrl) {
          url = track.previewUrl;
        }
      }

      if (url) {
        audioRef.current.src = url;
        audioRef.current.play().catch(e => console.warn('Play interrupted', e));
      } else {
        console.warn('No playable URL found for', track.title);
        handleNextTrack(true);
      }
    } catch(e) {
      console.warn('Failed to resolve/play audio:', e);
      handleNextTrack(true);
    } finally {
      setIsLoadingAudio(false);
    }
  };

  const playTrack = (track, newQueue = null) => {
    setCurrentTrack(track);
    
    if (newQueue) {
      setQueue(newQueue);
      const idx = newQueue.findIndex(t => t.id === track.id);
      setCurrentIndex(idx !== -1 ? idx : 0);
    } else {
      const idx = queueRef.current.findIndex(t => t.id === track.id);
      if (idx !== -1) {
        setCurrentIndex(idx);
      } else {
        setQueue([track]);
        setCurrentIndex(0);
      }
    }
    
    loadAndPlay(track);
  };

  const playNext = (track) => {
    if (!currentTrackRef.current) {
      playTrack(track);
      return;
    }
    const q = queueRef.current;
    const currentIdx = currentIndexRef.current;
    
    // Insert after current index
    const newQueue = [
      ...q.slice(0, currentIdx + 1),
      track,
      ...q.slice(currentIdx + 1)
    ];
    setQueue(newQueue);
    queueRef.current = newQueue;
  };

  const handleNextTrack = async (isAutoAdvance = false) => {
    const q = queueRef.current;
    if (q.length === 0) return;

    if (repeatModeRef.current === 'one') {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      return;
    }

    if (isShuffleRef.current) {
      const nextIdx = Math.floor(Math.random() * q.length);
      playIndex(nextIdx);
      return;
    }

    if (currentIndexRef.current + 1 >= q.length) {
      if (repeatModeRef.current === 'all') {
        playIndex(0);
      } else if (!isAutoAdvance) {
        playIndex(0);
        setTimeout(() => audioRef.current.pause(), 100);
      } else {
        // ENDLESS PLAY: Automatically fetch and append similar tracks
        const similar = await getSimilarTracks(currentTrackRef.current);
        if (similar && similar.length > 0) {
          const existingIds = new Set(q.map(t => t.id));
          const newTracks = similar.filter(t => !existingIds.has(t.id));
          
          if (newTracks.length > 0) {
            const updatedQueue = [...q, ...newTracks];
            setQueue(updatedQueue);
            queueRef.current = updatedQueue; // immediate update for playIndex
            playIndex(currentIndexRef.current + 1);
          } else {
            // Fallback if no unique tracks found
            playIndex(0);
            setTimeout(() => audioRef.current.pause(), 100);
          }
        } else {
          // Fallback if network fails
          playIndex(0);
          setTimeout(() => audioRef.current.pause(), 100);
        }
      }
      return;
    }

    playIndex(currentIndexRef.current + 1);
  };

  const playIndex = (idx) => {
    const next = queueRef.current[idx];
    if (next) {
      setCurrentIndex(idx);
      setCurrentTrack(next);
      loadAndPlay(next);
    }
  };

  const nextTrack = () => handleNextTrack(false);
  
  const prevTrack = () => {
    const q = queueRef.current;
    if (q.length === 0) return;

    if (audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    
    const prevIdx = (currentIndexRef.current - 1 + q.length) % q.length;
    playIndex(prevIdx);
  };

  const togglePlay = () => {
    if (!audioRef.current.src && currentTrackRef.current) {
      loadAndPlay(currentTrackRef.current);
      return;
    }

    if (audioRef.current.paused) {
      audioRef.current.play().catch(e => console.warn(e));
    } else {
      audioRef.current.pause();
    }
  };

  const seekTo = (seconds) => {
    if (audioRef.current) {
      audioRef.current.currentTime = seconds;
    }
  };

  const toggleLikeTrack = (track) => {
    setLikedTracks(prev => {
      const isLiked = prev.some(t => t.id === track.id);
      const next = isLiked ? prev.filter(t => t.id !== track.id) : [track, ...prev];
      invoke('store_set', { key: 'likedTracks', value: JSON.stringify(next) }).catch(console.error);
      return next;
    });
  };

  const toggleFollowArtist = (artistObj) => {
    setFollowedArtists(prev => {
      const isFollowing = prev.some(a => a.id === artistObj.id);
      const next = isFollowing 
        ? prev.filter(a => a.id !== artistObj.id)
        : [{ id: artistObj.id, title: artistObj.name || artistObj.title, imageUrl: artistObj.imageUrl }, ...prev];
      invoke('store_set', { key: 'followedArtists', value: JSON.stringify(next) }).catch(console.error);
      return next;
    });
  };

  const toggleLikeAlbum = (albumObj) => {
    setLikedAlbums(prev => {
      const isLiked = prev.some(a => a.id === albumObj.id);
      const next = isLiked ? prev.filter(a => a.id !== albumObj.id) : [albumObj, ...prev];
      invoke('store_set', { key: 'likedAlbums', value: JSON.stringify(next) }).catch(console.error);
      return next;
    });
  };

  const toggleShuffle = () => setIsShuffle(s => !s);
  const toggleRepeat = () => setRepeatMode(r => r === 'off' ? 'all' : r === 'all' ? 'one' : 'off');

  const downloadTrack = async (track) => {
    if (!track) return false;
    try {
      let url = null;
      if (!url) url = await resolveListenFreeAudio(track);
      if (!url) url = await extractJioSaavnAudioUrl(track);
      if (!url) url = await resolveSoundCloudAudio(track);
      if (!url && track.previewUrl) url = track.previewUrl;
      
      if (!url) throw new Error("No URL to download");
      
      const response = await apiFetch(url);
      if (!response.ok) throw new Error("Failed to fetch audio data");
      
      const blob = await response.blob();
      await saveTrack(track, blob);
      
      setDownloadedTrackIds(prev => new Set(prev).add(track.id));
      setDownloadedTracks(prev => {
        if (prev.some(t => t.id === track.id)) return prev;
        return [{ ...track, downloadedAt: Date.now() }, ...prev];
      });
      return true;
    } catch(e) {
      console.warn("Download failed", e);
      return false;
    }
  };

  const removeDownload = async (trackId) => {
    await deleteTrack(trackId);
    setDownloadedTrackIds(prev => {
      const next = new Set(prev);
      next.delete(trackId);
      return next;
    });
    setDownloadedTracks(prev => prev.filter(t => t.id !== trackId));
  };

  commandHandlers.current = {
    togglePlay,
    nextTrack: () => handleNextTrack(false),
    prevTrack,
    playTrack,
    seekTo
  };

  return (
    <PlayerContext.Provider value={{
      currentTrack,
      isPlaying,
      isLoadingAudio,
      currentTime,
      duration,
      queue,
      currentIndex,
      playTrack,
      playNext,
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
      likedAlbums,
      toggleLikeAlbum,
      recentlyPlayedTracks,
      followedArtists,
      toggleFollowArtist,
      volume,
      setVolume,
      downloadedTrackIds,
      downloadedTracks,
      downloadTrack,
      removeDownload
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
