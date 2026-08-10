import { invoke } from '@tauri-apps/api/core';

export async function saveTrack(track, blob) {
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const audioData = new Uint8Array(arrayBuffer); // Passes efficiently over Tauri v2 IPC
    return await invoke('save_audio', { track, audioData });
  } catch (e) {
    console.error(e);
    return false;
  }
}

export async function getTrackAudio(trackId) {
  try {
    const bytes = await invoke('get_audio', { trackId });
    if (bytes && bytes.length > 0) {
      return new Blob([new Uint8Array(bytes)], { type: 'audio/mpeg' });
    }
  } catch (e) {
    console.error(e);
  }
  return null;
}

export async function isDownloaded(trackId) {
  const blob = await getTrackAudio(trackId);
  return !!blob;
}

export async function deleteTrack(trackId) {
  return await invoke('delete_audio', { trackId }).catch(() => false);
}

export async function getDownloadedTracks() {
  return await invoke('get_downloaded_tracks').catch(() => []);
}
