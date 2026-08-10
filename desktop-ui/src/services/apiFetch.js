import { isTauri } from '@tauri-apps/api/core';

export const apiFetch = async (url, options) => {
  if (isTauri()) {
    const { fetch: tauriFetch } = await import('@tauri-apps/plugin-http');
    return tauriFetch(url, options);
  } else {
    // If running in browser (Vite dev server), proxy requests to bypass CORS
    if (typeof url === 'string') {
      if (url.startsWith('https://api.deezer.com')) {
        url = url.replace('https://api.deezer.com', '/api/deezer');
      } else if (url.startsWith('https://backend.listenfree.in')) {
        url = url.replace('https://backend.listenfree.in', '/api/listenfree');
      }
    }
    return window.fetch(url, options);
  }
};
