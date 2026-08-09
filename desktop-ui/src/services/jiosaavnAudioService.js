import CryptoJS from 'crypto-js';
import { getBestMatch } from '../utils/searchAccuracy';

const DES_KEY = CryptoJS.enc.Utf8.parse('38346591');

export const extractJioSaavnAudioUrl = async (track) => {
    try {
        if (!track || !track.title) return null;

        const query = encodeURIComponent(`${track.title} ${track.artist || ''}`);
        const searchUrl = `https://www.jiosaavn.com/api.php?p=1&q=${query}&_format=json&_marker=0&api_version=4&ctx=web6dot0&n=5&__call=search.getResults`;
        
        const res = await fetch(searchUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
            }
        });

        if (!res.ok) {
            console.log("[JioSaavn] Search request failed", res.status);
            return null;
        }

        const data = await res.json();
        const results = data?.results;

        if (!results || results.length === 0) {
            console.log(`[JioSaavn] No results found for: ${track.title}`);
            return null;
        }

        // Filter for results that actually have a media URL
        const validResults = results.filter(r => r?.more_info?.encrypted_media_url);

        const bestTrack = getBestMatch(
            track,
            validResults,
            (r) => {
                const artists = r?.more_info?.artistMap?.primary_artists?.map(a => a.name).join(' ') || '';
                return `${r.title} ${artists}`;
            },
            (r) => parseInt(r?.more_info?.duration || "0", 10)
        );

        if (!bestTrack) {
            console.log(`[JioSaavn] No encrypted_media_url found for: ${track.title}`);
            return null;
        }

        const encryptedUrl = bestTrack.more_info.encrypted_media_url;

        // Decrypt the URL
        const decrypted = CryptoJS.DES.decrypt(
            { ciphertext: CryptoJS.enc.Base64.parse(encryptedUrl) },
            DES_KEY,
            { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.Pkcs7 }
        );

        let url = decrypted.toString(CryptoJS.enc.Utf8);
        
        if (!url) {
            console.log(`[JioSaavn] Failed to decrypt URL for: ${track.title}`);
            return null;
        }

        // Upgrade to 320kbps if possible
        url = url.replace('_96.mp4', '_320.mp4');
        url = url.replace('_160.mp4', '_320.mp4');

        console.log(`[JioSaavn] Extracted 320kbps stream for ${track.title}`);
        return url;

    } catch (e) {
        console.warn('[JioSaavn] Extraction failed:', e.message);
        return null;
    }
};
