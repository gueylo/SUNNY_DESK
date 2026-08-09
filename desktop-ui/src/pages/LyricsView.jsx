import React, { useEffect, useState, useRef } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { fetchLyrics } from '../services/lyricsService';
import { MdGraphicEq } from 'react-icons/md';
import './LyricsView.css';

export default function LyricsView() {
  const { currentTrack, currentTime, seekTo } = usePlayer();
  const [lyricsData, setLyricsData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSynced, setIsSynced] = useState(true);
  const scrollRef = useRef(null);
  const lineRefs = useRef([]);

  useEffect(() => {
    if (!currentTrack) {
      setLyricsData(null);
      return;
    }

    setIsLoading(true);
    setLyricsData(null);
    fetchLyrics(currentTrack.title, currentTrack.artist).then(data => {
      setLyricsData(data);
      setIsLoading(false);
    });
  }, [currentTrack]);

  // Find active line index based on current time
  let activeIndex = -1;
  if (lyricsData?.syncedLyrics) {
    for (let i = 0; i < lyricsData.syncedLyrics.length; i++) {
      // Add a slight 300ms offset to make it feel more responsive to the vocals
      if (currentTime + 0.3 >= lyricsData.syncedLyrics[i].time) {
        activeIndex = i;
      } else {
        break;
      }
    }
  }

  useEffect(() => {
    if (isSynced && activeIndex !== -1 && lineRefs.current[activeIndex] && scrollRef.current) {
      const activeElement = lineRefs.current[activeIndex];
      const scrollContainer = scrollRef.current;
      
      const scrollPos = activeElement.offsetTop - (scrollContainer.clientHeight / 2) + (activeElement.clientHeight / 2);
      
      scrollContainer.scrollTo({
        top: scrollPos,
        behavior: 'smooth'
      });
    }
  }, [activeIndex, isSynced]);

  const handleWheel = (e) => {
    // Only unsync if user actually scrolled significantly
    if (Math.abs(e.deltaY) > 10) {
      setIsSynced(false);
    }
  };

  const handleSyncClick = () => {
    setIsSynced(true);
  };

  const handleLineClick = (time) => {
    seekTo(time);
    setIsSynced(true);
  };

  if (!currentTrack) {
    return (
      <div className="lyrics-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <h2 style={{ color: 'rgba(255,255,255,0.3)' }}>Play a song to see lyrics</h2>
      </div>
    );
  }

  return (
    <div className="lyrics-container">
      {/* Dynamic Background */}
      {currentTrack && (
        <div className="lyrics-bg-wrapper">
          <img src={currentTrack.imageUrl || currentTrack.artwork} alt="bg" className="lyrics-bg-img" />
          <div className="lyrics-bg-overlay"></div>
        </div>
      )}

      {isLoading ? (
        <div style={{ position: 'relative', zIndex: 1, padding: '80px', color: 'rgba(255,255,255,0.3)', fontSize: '32px', fontWeight: '800' }}>
          Loading lyrics...
        </div>
      ) : !lyricsData ? (
        <div style={{ position: 'relative', zIndex: 1, padding: '80px', color: 'rgba(255,255,255,0.3)', fontSize: '32px', fontWeight: '800' }}>
          No lyrics found for this track.
        </div>
      ) : lyricsData.syncedLyrics ? (
        <div 
          className="lyrics-scroll-area" 
          ref={scrollRef}
          onWheel={handleWheel}
          onTouchMove={() => setIsSynced(false)}
        >
          {/* Pad the top so the first line can be perfectly centered */}
          <div style={{ height: '50vh', flexShrink: 0 }}></div>
          
          {lyricsData.syncedLyrics.map((line, index) => {
            const isActive = index === activeIndex;
            return (
              <div 
                key={index}
                ref={el => lineRefs.current[index] = el}
                className={`lyric-line ${isActive ? 'active' : ''}`}
                onClick={() => handleLineClick(line.time)}
              >
                {line.text}
              </div>
            );
          })}
          
          {/* Pad the bottom so the last line can be centered */}
          <div style={{ height: '50vh', flexShrink: 0 }}></div>
        </div>
      ) : (
        <div className="lyrics-scroll-area">
          <div className="lyrics-plain-text">
            {lyricsData.plainLyrics}
          </div>
        </div>
      )}

      {lyricsData?.syncedLyrics && (
        <button 
          className={`lyrics-sync-btn ${isSynced ? 'synced' : ''}`} 
          onClick={handleSyncClick}
        >
          <MdGraphicEq size={16} /> Sync
        </button>
      )}
    </div>
  );
}
