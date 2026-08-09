const DB_NAME = 'SunnyPlusOfflineAudio';
const DB_VERSION = 1;
const STORE_NAME = 'audioTracks';

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
      console.error('IndexedDB error:', event.target.error);
      reject(event.target.error);
    };

    request.onsuccess = (event) => {
      resolve(event.target.result);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

export async function saveTrack(track, blob) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    const record = {
      id: track.id,
      trackData: track,
      audioBlob: blob,
      downloadedAt: Date.now()
    };

    const request = store.put(record);
    request.onsuccess = () => resolve(true);
    request.onerror = (e) => reject(e.target.error);
  });
}

export async function getTrackAudio(trackId) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(trackId);

    request.onsuccess = (event) => {
      const record = event.target.result;
      resolve(record ? record.audioBlob : null);
    };
    request.onerror = (e) => reject(e.target.error);
  });
}

export async function isDownloaded(trackId) {
  const blob = await getTrackAudio(trackId);
  return !!blob;
}

export async function deleteTrack(trackId) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(trackId);

    request.onsuccess = () => resolve(true);
    request.onerror = (e) => reject(e.target.error);
  });
}

export async function getDownloadedTracks() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = (event) => {
      const records = event.target.result || [];
      // Don't return the giant blobs if we just want metadata
      const tracks = records.map(r => ({
        ...r.trackData,
        downloadedAt: r.downloadedAt
      }));
      resolve(tracks);
    };
    request.onerror = (e) => reject(e.target.error);
  });
}
