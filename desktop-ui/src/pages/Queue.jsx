import React from 'react';
import { usePlayer } from '../context/PlayerContext';
import TopCharts from '../components/TopCharts';

export default function Queue() {
  const { queue, currentIndex, playTrack } = usePlayer();

  const upNext = queue.slice(currentIndex + 1);
  const history = queue.slice(0, currentIndex);
  const nowPlaying = queue[currentIndex];

  return (
    <div style={{ padding: '40px', flex: 1, overflowY: 'auto' }}>
      <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '30px' }}>Queue</h2>
      
      {nowPlaying && (
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '15px', color: 'var(--accent-primary)' }}>Now Playing</h3>
          <TopCharts tracks={[nowPlaying]} onPlay={() => {}} />
        </div>
      )}

      {upNext.length > 0 && (
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '15px' }}>Up Next</h3>
          <TopCharts tracks={upNext} onPlay={(track) => playTrack(track, queue)} />
        </div>
      )}
      
      {history.length > 0 && (
        <div>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '15px', color: 'var(--text-secondary)' }}>Previously Played</h3>
          {/* History displays in reverse chronological order */}
          <TopCharts tracks={[...history].reverse()} onPlay={(track) => playTrack(track, queue)} />
        </div>
      )}

      {queue.length === 0 && (
        <p style={{ color: 'var(--text-secondary)' }}>Your queue is empty.</p>
      )}
    </div>
  );
}
