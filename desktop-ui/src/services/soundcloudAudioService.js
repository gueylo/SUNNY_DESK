import { getBestMatch } from '../utils/searchAccuracy';

let cachedClientId = null;

export const getSoundCloudClientId = async () => {
  if (cachedClientId) return cachedClientId;
  try {
    const res = await fetch('https://soundcloud.com', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
      }
    });
    const text = await res.text();
    const scriptMatches = text.match(/<script crossorigin src="(https:\/\/a-v2\.sndcdn\.com\/assets\/[a-zA-Z0-9-]+\.js)"><\/script>/g);
    
    if (scriptMatches) {
      for (const match of scriptMatches) {
        const urlMatch = match.match(/src="(.*?)"/);
        if (!urlMatch) continue;
        const url = urlMatch[1];
        const scriptRes = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
          }
        });
        const scriptText = await scriptRes.text();
        const idMatch = scriptText.match(/client_id\s*:\s*"([a-zA-Z0-9]{32})"/);
        if (idMatch) {
          cachedClientId = idMatch[1];
          return cachedClientId;
        }
      }
    }
  } catch(e) {
    console.log("[SoundCloud] Error fetching client ID:", e);
  }
  return null;
};

export const resolveSoundCloudAudio = async (track) => {
  try {
    if (!track || !track.title) return null;
    
    const clientId = await getSoundCloudClientId();
    if (!clientId) {
      console.log("[SoundCloud] Failed to get client ID from Supabase");
      return null;
    }

    const query = encodeURIComponent(`${track.title} ${track.artist || ''}`);
    const searchUrl = `https://api-v2.soundcloud.com/search/tracks?q=${query}&client_id=${clientId}&limit=10`;
    
    const res = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
      }
    });
    if (!res.ok) {
      console.log("[SoundCloud] Search request failed", res.status);
      return null;
    }
    const data = await res.json();
    
    if (data.collection && data.collection.length > 0) {
      const resultTrack = getBestMatch(
          track,
          data.collection,
          (t) => t.title,
          (t) => Math.floor(t.duration / 1000)
      );
      
      if (!resultTrack) {
          console.log(`[SoundCloud] No accurate match found for: ${track.title}`);
          return null;
      }
      
      console.log(`[SoundCloud] Found match: ${resultTrack.title} for ${track.title}`);
      
      const transcodings = resultTrack.media?.transcodings || [];
      
      let streamMedia = transcodings.find(t => t.format.protocol === 'progressive');
      if (!streamMedia) {
        streamMedia = transcodings.find(t => !t.url.includes('encrypted') && !t.format.protocol.includes('encrypted'));
      }
      if (!streamMedia) {
        streamMedia = transcodings[0];
      }
      if (!streamMedia) {
        console.log("[SoundCloud] No transcodings found for track");
        return null;
      }
      
      const streamRes = await fetch(streamMedia.url + `?client_id=${clientId}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
        }
      });
      if (!streamRes.ok) {
        console.log("[SoundCloud] Failed to fetch stream URL", streamRes.status);
        return null;
      }
      
      const streamData = await streamRes.json();
      return streamData.url;
    }
    
    console.log(`[SoundCloud] No results found for: ${track.title}`);
    return null;
  } catch (error) {
    console.log("[SoundCloud] Error resolving audio:", error);
    return null;
  }
};
