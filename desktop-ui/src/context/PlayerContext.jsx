import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { resolveListenFreeAudio } from '../services/listenfreeAudioService';
import { extractJioSaavnAudioUrl } from '../services/jiosaavnAudioService';
import { resolveSoundCloudAudio } from '../services/soundcloudAudioService';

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
  const [recentlyPlayedTracks, setRecentlyPlayedTracks] = useState([]);
  const [followedArtists, setFollowedArtists] = useState([]);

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
  }, [queue, currentIndex, currentTrack, repeatMode, isShuffle]);

  useEffect(() => {
    // Load local storage data
    try {
      const storedLiked = localStorage.getItem('likedTracks');
      if (storedLiked) setLikedTracks(JSON.parse(storedLiked));
      
      const storedRecent = localStorage.getItem('recentlyPlayedTracks');
      if (storedRecent) setRecentlyPlayedTracks(JSON.parse(storedRecent));

      const storedArtists = localStorage.getItem('followedArtists');
      if (storedArtists) setFollowedArtists(JSON.parse(storedArtists));
    } catch(e) {}

    const audio = audioRef.current;
    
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
    };
  }, []);

  const loadAndPlay = async (track) => {
    if (!track) return;
    
    setIsLoadingAudio(true);
    
    // Add to recently played
    setRecentlyPlayedTracks(prev => {
      const filtered = prev.filter(t => t.id !== track.id);
      const next = [track, ...filtered].slice(0, 20);
      localStorage.setItem('recentlyPlayedTracks', JSON.stringify(next));
      return next;
    });

    try {
      let url = null;
      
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

  const handleNextTrack = (isAutoAdvance = false) => {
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
    if (audioRef.current.paused) {
      audioRef.current.play();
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
      localStorage.setItem('likedTracks', JSON.stringify(next));
      return next;
    });
  };

  const toggleFollowArtist = (artistObj) => {
    setFollowedArtists(prev => {
      const isFollowing = prev.some(a => a.id === artistObj.id);
      const next = isFollowing 
        ? prev.filter(a => a.id !== artistObj.id)
        : [{ id: artistObj.id, title: artistObj.name || artistObj.title, imageUrl: artistObj.imageUrl }, ...prev];
      localStorage.setItem('followedArtists', JSON.stringify(next));
      return next;
    });
  };

  const toggleShuffle = () => setIsShuffle(s => !s);
  const toggleRepeat = () => setRepeatMode(r => r === 'off' ? 'all' : r === 'all' ? 'one' : 'off');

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
      recentlyPlayedTracks,
      followedArtists,
      toggleFollowArtist
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
