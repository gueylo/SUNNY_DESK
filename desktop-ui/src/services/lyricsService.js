export const fetchLyrics = async (trackTitle, artistName) => {
  if (!trackTitle || !artistName) return null;

  try {
    // Strip parenthetical text (e.g., "(feat. Drake)") from title to improve search match
    const cleanTitle = trackTitle.replace(/\([^)]*\)/g, '').trim();
    
    const response = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(cleanTitle + ' ' + artistName)}`);
    if (!response.ok) return null;
    const data = await response.json();
    
    if (!data || data.length === 0) return null;

    // Find the first result with synced lyrics
    const match = data.find(item => item.syncedLyrics);
    if (match) {
      return parseLrc(match.syncedLyrics);
    }
    
    // Fallback to plain lyrics
    const plainMatch = data.find(item => item.plainLyrics);
    if (plainMatch) {
      return { plainLyrics: plainMatch.plainLyrics };
    }
    
    return null;
  } catch (error) {
    console.warn("Failed to fetch lyrics:", error);
    return null;
  }
};

const parseLrc = (lrcString) => {
  const lines = lrcString.split('\n');
  const lyrics = [];
  // Supports [MM:SS.xx] or [MM:SS.xxx]
  const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/;
  
  lines.forEach(line => {
    const match = timeRegex.exec(line);
    if (match) {
      const minutes = parseInt(match[1], 10);
      const seconds = parseInt(match[2], 10);
      // Handle 2 or 3 digit milliseconds
      const milliseconds = match[3].length === 2 ? parseInt(match[3], 10) * 10 : parseInt(match[3], 10);
      const timeInSeconds = minutes * 60 + seconds + milliseconds / 1000;
      const text = line.replace(timeRegex, '').trim();
      
      lyrics.push({ time: timeInSeconds, text: text || '♪' });
    }
  });
  
  return { syncedLyrics: lyrics };
};
