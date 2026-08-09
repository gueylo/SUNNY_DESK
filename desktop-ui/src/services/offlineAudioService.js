export async function saveTrack(track, blob) {
  if (window.electronAPI && window.electronAPI.saveAudio) {
    const arrayBuffer = await blob.arrayBuffer();
    return window.electronAPI.saveAudio(track, arrayBuffer);
  }
  return false;
}

export async function getTrackAudio(trackId) {
  if (window.electronAPI && window.electronAPI.getAudio) {
    const buffer = await window.electronAPI.getAudio(trackId);
    if (buffer) {
      return new Blob([buffer], { type: 'audio/mpeg' });
    }
  }
  return null;
}

export async function isDownloaded(trackId) {
  const blob = await getTrackAudio(trackId);
  return !!blob;
}

export async function deleteTrack(trackId) {
  if (window.electronAPI && window.electronAPI.deleteAudio) {
    return window.electronAPI.deleteAudio(trackId);
  }
  return false;
}

export async function getDownloadedTracks() {
  if (window.electronAPI && window.electronAPI.getDownloadedTracks) {
    return window.electronAPI.getDownloadedTracks();
  }
  return [];
}
