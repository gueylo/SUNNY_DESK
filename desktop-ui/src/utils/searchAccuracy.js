// Calculate Levenshtein distance between two strings
export const levenshteinDistance = (a, b) => {
    if (!a || !b) return 0;
    const matrix = [];
    const str1 = a.toLowerCase().replace(/[^a-z0-9\s]/g, '');
    const str2 = b.toLowerCase().replace(/[^a-z0-9\s]/g, '');

    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
                );
            }
        }
    }
    return matrix[str2.length][str1.length];
};

// Calculate a similarity score between 0 and 1
export const getSimilarityScore = (target, testStr) => {
    if (!target || !testStr) return 0;
    const maxLen = Math.max(target.length, testStr.length);
    if (maxLen === 0) return 1;
    const distance = levenshteinDistance(target, testStr);
    return 1 - (distance / maxLen);
};

// Parse YouTube duration string like "3:45" or "1:05:22" to seconds
export const parseDurationToSeconds = (durationStr) => {
    if (!durationStr) return null;
    const parts = durationStr.split(':').map(p => parseInt(p, 10));
    if (parts.some(isNaN)) return null;
    
    if (parts.length === 2) {
        return parts[0] * 60 + parts[1];
    } else if (parts.length === 3) {
        return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    return null;
};

// Evaluate the best match from an array of search results
export const getBestMatch = (targetTrack, results, getResultTitle, getResultDurationSeconds) => {
    let bestMatch = null;
    let highestScore = -100; // Start lower to allow negative scores to filter out complete garbage
    
    // Clean target title for better matching (remove text in parentheses for the base comparison)
    const cleanTargetTitle = targetTrack.title.replace(/\(.*?\)/g, '').replace(/\[.*?\]/g, '').trim().toLowerCase();
    const targetTitleStr = `${targetTrack.title} ${targetTrack.artist || ''}`.toLowerCase();
    
    const targetDuration = typeof targetTrack.duration === 'string' && targetTrack.duration.includes(':')
        ? parseDurationToSeconds(targetTrack.duration)
        : parseInt(targetTrack.duration, 10);
    
    for (const result of results) {
        const resultTitle = getResultTitle(result);
        const resultDuration = getResultDurationSeconds(result);
        
        if (!resultTitle) continue;
        const resultTitleLower = resultTitle.toLowerCase();
        
        let score = 0;
        
        // 1. Text Similarity Score (Weight: 60%)
        const sim = getSimilarityScore(targetTitleStr, resultTitleLower);
        score += sim * 60;
        
        // Bonus for having the exact clean title
        if (resultTitleLower.includes(cleanTargetTitle)) {
            score += 20;
        }

        // Strongly enforce artist presence if available
        if (targetTrack.artist) {
            const artistLower = targetTrack.artist.toLowerCase();
            // Try to match the whole artist name, or at least the most prominent word
            if (resultTitleLower.includes(artistLower)) {
                score += 30;
            } else {
                // If it's a split artist like "Tyler, The Creator", try matching just "Tyler"
                const artistFirstWord = artistLower.split(/[,\s]+/)[0];
                if (artistFirstWord && artistFirstWord.length > 2 && resultTitleLower.includes(artistFirstWord)) {
                    score += 15;
                } else {
                    score -= 80; // Massive penalty to guarantee it fails the >= 50 check if the artist is completely wrong
                }
            }
        }
        
        // Anti-pattern penalties (covers, remixes, live, sped up)
        const isTargetRemix = targetTitleStr.includes('remix');
        const isResultRemix = resultTitleLower.includes('remix');
        if (isTargetRemix !== isResultRemix) score -= 40;
        
        const isTargetCover = targetTitleStr.includes('cover');
        const isResultCover = resultTitleLower.includes('cover');
        if (isTargetCover !== isResultCover) score -= 50; // Heavily penalize accidental covers
        
        const isTargetLive = targetTitleStr.includes('live');
        const isResultLive = resultTitleLower.includes('live');
        if (isTargetLive !== isResultLive) score -= 30;

        // Penalize 8d, slowed, sped up, instrumental if not requested
        if (resultTitleLower.includes('sped up') && !targetTitleStr.includes('sped up')) score -= 50;
        if (resultTitleLower.includes('slowed') && !targetTitleStr.includes('slowed')) score -= 50;
        if (resultTitleLower.includes('instrumental') && !targetTitleStr.includes('instrumental')) score -= 50;
        if (resultTitleLower.includes('karaoke') && !targetTitleStr.includes('karaoke')) score -= 50;
        if (resultTitleLower.includes('8d') && !targetTitleStr.includes('8d')) score -= 50;

        // 2. Duration Score (Weight: 40%)
        if (!isNaN(targetDuration) && targetDuration > 0 && resultDuration && !isNaN(resultDuration)) {
            const diffSeconds = Math.abs(targetDuration - resultDuration);
            if (diffSeconds <= 5) {
                score += 40; // Perfect match
            } else if (diffSeconds <= 15) {
                score += 25; // Close match
            } else if (diffSeconds <= 30) {
                score += 10; // Acceptable match (e.g. music video intro)
            } else {
                score -= Math.min(diffSeconds, 80); // Severe penalty for completely wrong duration
            }
        }
        
        if (score > highestScore) {
            highestScore = score;
            bestMatch = result;
        }
    }
    
    // Only return the best match if its score is reasonably high (e.g. > 50) to prevent random unrelated songs from playing
    return highestScore >= 50 ? bestMatch : null;
};
