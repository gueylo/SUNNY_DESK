import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext';
import TopCharts from '../components/TopCharts';

export default function Library() {
  const { recentlyPlayedTracks, playTrack } = usePlayer();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q')?.toLowerCase() || '';

  const filteredTracks = recentlyPlayedTracks.filter(t => 
    t.title.toLowerCase().includes(query) || 
    t.artist.toLowerCase().includes(query)
  );

  return (
    <div style={{ padding: '0 40px 40px 40px', flex: 1 }}>
      <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '20px' }}>Recent History</h2>
      {filteredTracks.length > 0 ? (
        <TopCharts tracks={filteredTracks} onPlay={(track) => playTrack(track, filteredTracks)} />
      ) : (
        <p style={{ color: 'var(--text-secondary)' }}>
          {query ? `No recent tracks match "${query}"` : 'No recently played tracks found.'}
        </p>
      )}
    </div>
  );
}
