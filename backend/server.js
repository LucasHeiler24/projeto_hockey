/**
 * Hockey de Robôs — Servidor Multiplayer WebSocket
 * 3 × 3 robôs, regras RoboCore® (revisadas 15/01/2024)
 *
 * Este arquivo só cuida de transporte: HTTP para os arquivos estáticos e
 * WebSocket para as mensagens. As regras do jogo ficam em ./game.
 */
'use strict';

const http = require('http');
const fs   = require('fs');
const path = require('path');
const os   = require('os');
const { WebSocketServer } = require('ws');

const C = require('./game/constants');
const { RoomManager } = require('./game/RoomManager');

const PORT       = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, '../public');

const rooms = new RoomManager();
let nextClientId = 1;

// ─── Mensagens dos clientes ───────────────────────────────────────────────────
function send(client, obj) {
  if (client.ws.readyState === 1) client.ws.send(JSON.stringify(obj));
}

function leaveRoom(client) {
  if (client.room) client.room.removeClient(client);
}

function enterRoom(client, room) {
  leaveRoom(client);
  send(client, { type: 'room_joined', code: room.code });
  room.addClient(client);
}

function handleMessage(client, msg) {
  switch (msg.type) {
    case 'ping':
      send(client, { type: 'pong' });
      return;

    case 'create_room': {
      const room = rooms.create();
      if (!room) { send(client, { type: 'error', text: 'Limite de salas atingido. Tente mais tarde.' }); return; }
      enterRoom(client, room);
      return;
    }

    case 'join_room': {
      const room = rooms.get(msg.code);
      if (!room) { send(client, { type: 'error', text: 'Sala não encontrada.' }); return; }
      if (client.room === room) { send(client, { type: 'room_joined', code: room.code }); return; }
      enterRoom(client, room);
      return;
    }

    case 'leave_room':
      leaveRoom(client);
      send(client, { type: 'room_left' });
      return;

    default:
      if (!client.room) { send(client, { type: 'error', text: 'Entre em uma sala primeiro.' }); return; }
      client.room.handle(client, msg);
  }
}

// ─── Servidor HTTP ────────────────────────────────────────────────────────────
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'text/javascript',
  '.css':  'text/css',
  '.png':  'image/png',
  '.ico':  'image/x-icon',
  '.svg':  'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
};

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size, clients: wss.clients.size }));
    return;
  }
  // "/guia" e "/alunos" servem guia.html e alunos.html
  let rel = url === '/' ? '/index.html' : decodeURIComponent(url);
  if (!path.extname(rel)) rel += '.html';
  const filePath = path.join(PUBLIC_DIR, rel);
  if (!filePath.startsWith(PUBLIC_DIR)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',   // revalida a cada carga: sempre pega a versão do último deploy
    });
    res.end(data);
  });
});

// ─── WebSocket ────────────────────────────────────────────────────────────────
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  const client = { id: String(nextClientId++), ws, room: null, slot: null };

  send(client, { type: 'welcome', clientId: client.id });
  send(client, {
    type: 'config',
    W: C.W, H: C.H, GOAL_W: C.GOAL_W, GOAL_X0: C.GOAL_X0, GOAL_X1: C.GOAL_X1,
    PUCK_R: C.PUCK_R, BOT_R: C.BOT_R, FORMATION: C.FORMATION,
  });

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (!msg || typeof msg.type !== 'string') return;
    handleMessage(client, msg);
  });

  ws.on('close', () => leaveRoom(client));
  ws.on('error', () => {});
});

// ─── Iniciar ──────────────────────────────────────────────────────────────────
server.listen(PORT, '0.0.0.0', () => {
  const ifaces = os.networkInterfaces();
  console.log('\n🏒  Hockey de Robôs — Servidor\n');
  console.log(`   Local:  http://localhost:${PORT}`);
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        console.log(`   Rede:   http://${iface.address}:${PORT}  ← compartilhe com os outros jogadores`);
      }
    }
  }
  console.log('');
});
