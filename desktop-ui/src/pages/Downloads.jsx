import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext';
import TopCharts from '../components/TopCharts';

export default function Downloads() {
  const { playTrack } = usePlayer();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q')?.toLowerCase() || '';

  // Currently we don't have a downloadedTracks list in PlayerContext,
  // so we simulate an empty list for now until the download feature is built.
  const downloadedTracks = [];

  const filteredTracks = downloadedTracks.filter(t => 
    t.title.toLowerCase().includes(query) || 
    t.artist.toLowerCase().includes(query)
  );

  return (
    <div style={{ padding: '0 40px 40px 40px', flex: 1 }}>
      <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '20px' }}>Downloads</h2>
      {filteredTracks.length > 0 ? (
        <TopCharts tracks={filteredTracks} onPlay={(track) => playTrack(track, filteredTracks)} />
      ) : (
        <div style={{ color: 'var(--text-secondary)' }}>
          {query ? `No downloads match "${query}"` : 'You haven\'t downloaded any tracks yet.'}
        </div>
      )}
    </div>
  );
}
