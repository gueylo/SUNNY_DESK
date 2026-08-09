import React from 'react';
import { usePlayer } from '../context/PlayerContext';
import TopCharts from '../components/TopCharts';

export default function Library() {
  const { recentlyPlayedTracks, playTrack } = usePlayer();

  return (
    <div style={{ padding: '0 40px 40px 40px', flex: 1 }}>
      <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '20px' }}>Recent History</h2>
      {recentlyPlayedTracks && recentlyPlayedTracks.length > 0 ? (
        <TopCharts tracks={recentlyPlayedTracks} onPlay={(track) => playTrack(track, recentlyPlayedTracks)} />
      ) : (
        <p style={{ color: 'var(--text-secondary)' }}>No recently played tracks found.</p>
      )}
    </div>
  );
}
