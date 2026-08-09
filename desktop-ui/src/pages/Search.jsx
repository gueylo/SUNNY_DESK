import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchDeezer } from '../services/musicMetadataService';
import TopCharts from '../components/TopCharts';
import { usePlayer } from '../context/PlayerContext';

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { playTrack } = usePlayer();

  useEffect(() => {
    if (query) {
      setIsLoading(true);
      searchDeezer(query).then(tracks => {
        setResults(tracks);
        setIsLoading(false);
      });
    } else {
      setResults([]);
    }
  }, [query]);

  return (
    <div style={{ padding: '0 40px 40px 40px', flex: 1 }}>
      <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '20px' }}>
        {query ? `Search results for "${query}"` : 'Search for music'}
      </h2>
      
      {isLoading ? (
        <div>Loading results...</div>
      ) : results.length > 0 ? (
        <TopCharts tracks={results} onPlay={(track) => playTrack(track, results)} />
      ) : (
        query && <div>No results found for "{query}".</div>
      )}
    </div>
  );
}
