import { apiFetch } from './apiFetch';
import { getBestMatch } from '../utils/searchAccuracy';

export const resolveListenFreeAudio = async (track) => {
    try {
        if (!track || !track.title) return null;

        const query = encodeURIComponent(`${track.title} ${track.artist || ''}`);
        const searchUrl = `https://backend.listenfree.in/api/search/songs?query=${query}`;
        
        const res = await apiFetch(searchUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
            }
        });

        if (!res.ok) {
            console.log("[ListenFree] Search request failed", res.status);
            return null;
        }

        const json = await res.json();
        const results = json?.data?.results;

        if (!results || results.length === 0) {
            console.log(`[ListenFree] No results found for: ${track.title}`);
            return null;
        }

        // Filter for results that actually have a downloadUrl array
        const validResults = results.filter(r => r?.downloadUrl && r.downloadUrl.length > 0);

        const bestTrack = getBestMatch(
            track,
            validResults,
            (r) => {
                const artists = r?.artists?.primary?.map(a => a.name).join(' ') || '';
                return `${r.name || r.title} ${artists}`;
            },
            (r) => parseInt(r?.duration || "0", 10)
        );

        if (!bestTrack) {
            console.log(`[ListenFree] No accurate match found for: ${track.title}`);
            return null;
        }

        // Find the best quality (320kbps preferred)
        let bestQualityUrl = null;
        const qualities = bestTrack.downloadUrl;
        
        const preferred = qualities.find(q => q.quality === "320kbps");
        if (preferred) {
            bestQualityUrl = preferred.url;
        } else {
            // fallback to the last item which is usually the highest quality in the sorted list
            bestQualityUrl = qualities[qualities.length - 1].url;
        }

        if (!bestQualityUrl) {
            console.log(`[ListenFree] Failed to extract stream URL for: ${track.title}`);
            return null;
        }

        console.log(`[ListenFree] Extracted stream for ${track.title}`);
        return bestQualityUrl;

    } catch (e) {
        console.warn('[ListenFree] Extraction failed:', e.message);
        return null;
    }
};
