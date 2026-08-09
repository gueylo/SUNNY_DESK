# SUNNY+ Mobile Sync Guide

This guide outlines how to build the mobile app side of the "Mobile Connect" feature. The SUNNY+ Desktop app hosts a local WebSocket server that listens for incoming mobile connections to synchronize state and receive playback commands.

## Overview
- **Protocol**: WebSockets (`ws://`)
- **Port**: `45000`
- **Authentication**: 5-digit PIN (displayed in the Desktop app UI)

When the user wants to connect their phone, they will look at their desktop screen, which displays a **Local IP Address** and a **5-Digit PIN**. 

The mobile app must connect to `ws://[LOCAL_IP_ADDRESS]:45000` and immediately send an authentication message.

---

## 1. Connecting and Authenticating

When connecting, the mobile app should open a WebSocket connection. Once open, it **must** send the authentication payload first. If the PIN is incorrect, the server will drop the connection.

### Example (React Native / JS)
```javascript
const desktopIp = "192.168.1.150"; // User inputs this or selects it from auto-discovery
const pin = "12345";               // User inputs this 5-digit PIN

const ws = new WebSocket(`ws://${desktopIp}:45000`);

ws.onopen = () => {
  // 1. Send the Authentication Payload
  ws.send(JSON.stringify({
    type: 'authenticate',
    pin: pin
  }));
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  if (data.type === 'authenticated') {
    if (data.success) {
      console.log("Successfully paired with Desktop!");
    } else {
      console.error("Pairing failed:", data.error);
    }
  }
};
```

---

## 2. Receiving State from the Desktop

Once authenticated, the desktop app will proactively push state updates whenever the track changes, or when play/pause is toggled.

### Payload Structure
```json
{
  "type": "state_update",
  "state": {
    "currentTrack": {
      "id": "dz_track_1234",
      "title": "Song Title",
      "artist": "Artist Name",
      "imageUrl": "https://..."
    },
    "isPlaying": true,
    "currentTime": 14.5,
    "duration": 180,
    "queue": [...],
    "currentIndex": 3
  }
}
```

### Handling Updates on Mobile
```javascript
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  if (data.type === 'state_update') {
    const { currentTrack, isPlaying, currentTime, duration, queue } = data.state;
    // Update your mobile app's Redux state or React Context here
    updateMobileUI(currentTrack, isPlaying, currentTime, duration);
  }
};
```

---

## 3. Sending Commands to the Desktop

To control the desktop app from the mobile device, send a JSON message with `type: 'command'`, followed by the `command` name, and an optional `payload`.

### Supported Commands

**Play / Pause Toggle:**
```json
{
  "type": "command",
  "command": "togglePlay"
}
```

**Next Track:**
```json
{
  "type": "command",
  "command": "next"
}
```

**Previous Track:**
```json
{
  "type": "command",
  "command": "prev"
}
```

**Seek to a specific time (in seconds):**
```json
{
  "type": "command",
  "command": "seekTo",
  "payload": {
    "seconds": 45
  }
}
```

**Play a specific track from a queue:**
```json
{
  "type": "command",
  "command": "playTrack",
  "payload": {
    "track": { "id": "...", "title": "..." },
    "queue": [ { "id": "..." }, { "id": "..." } ]
  }
}
```

### Example (React Native / JS)
```javascript
// Function to skip song
const skipSongOnDesktop = () => {
  ws.send(JSON.stringify({
    type: 'command',
    command: 'next'
  }));
};

// Function to play/pause
const togglePlayOnDesktop = () => {
  ws.send(JSON.stringify({
    type: 'command',
    command: 'togglePlay'
  }));
};
```

---

## Advanced Tip: Auto-Discovery (mDNS/UDP)
Currently, the user must type the IP address displayed on the Desktop into their phone. 
If you want to skip typing the IP Address in the future, you can implement UDP Broadcasting or mDNS (Bonjour) in both the Electron backend and the Mobile App. The mobile app would silently scan the local Wi-Fi for port `45000`, automatically find the desktop IP, and *only* ask the user for the 5-digit PIN!
