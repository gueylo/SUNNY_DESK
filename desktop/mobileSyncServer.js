const WebSocket = require('ws');
const http = require('http');
const os = require('os');
const EventEmitter = require('events');

class MobileSyncServer extends EventEmitter {
  constructor() {
    super();
    this.port = 45000;
    this.pin = Math.floor(10000 + Math.random() * 90000).toString(); // 5 digit PIN
    this.localIp = this.getLocalIp();
    this.server = null;
    this.wss = null;
    this.clients = new Set();
  }

  getLocalIp() {
    const interfaces = os.networkInterfaces();
    for (const devName in interfaces) {
      const iface = interfaces[devName];
      for (let i = 0; i < iface.length; i++) {
        const alias = iface[i];
        if (alias.family === 'IPv4' && alias.address !== '127.0.0.1' && !alias.internal) {
          return alias.address;
        }
      }
    }
    return '127.0.0.1';
  }

  start() {
    if (this.server) return; // already started

    this.server = http.createServer((req, res) => {
      res.writeHead(200);
      res.end('SUNNY+ Mobile Sync Server\n');
    });

    this.wss = new WebSocket.Server({ server: this.server });

    this.wss.on('connection', (ws) => {
      ws.isAuthenticated = false;

      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);

          // 1. Authentication
          if (data.type === 'authenticate') {
            if (data.pin === this.pin) {
              ws.isAuthenticated = true;
              this.clients.add(ws);
              ws.send(JSON.stringify({ type: 'authenticated', success: true }));
              console.log('Mobile device connected and authenticated.');
            } else {
              ws.send(JSON.stringify({ type: 'authenticated', success: false, error: 'Invalid PIN' }));
              ws.close();
            }
            return;
          }

          // Must be authenticated for any other commands
          if (!ws.isAuthenticated) {
            ws.send(JSON.stringify({ type: 'error', message: 'Not authenticated' }));
            return;
          }

          // 2. Command brokering
          if (data.type === 'command') {
            // Re-emit command to main.js so it can go to the UI
            this.emit('mobile-command', data.command, data.payload);
          }
        } catch (e) {
          console.error('WebSocket message parsing error:', e);
        }
      });

      ws.on('close', () => {
        this.clients.delete(ws);
      });
    });

    this.server.on('error', (e) => {
      if (e.code === 'EADDRINUSE') {
        console.warn(`Port ${this.port} in use, trying ${this.port + 1}...`);
        this.port++;
        this.server.listen(this.port, '0.0.0.0');
      } else {
        console.error('Mobile sync server error:', e);
      }
    });

    this.server.listen(this.port, '0.0.0.0', () => {
      console.log(`Mobile sync server running on ${this.localIp}:${this.port} with PIN ${this.pin}`);
    });
  }

  getSyncInfo() {
    return {
      ip: this.localIp,
      port: this.port,
      pin: this.pin
    };
  }

  broadcastState(state) {
    const payload = JSON.stringify({
      type: 'state_update',
      state
    });
    
    for (const client of this.clients) {
      if (client.readyState === WebSocket.OPEN && client.isAuthenticated) {
        client.send(payload);
      }
    }
  }
}

const instance = new MobileSyncServer();
module.exports = instance;
