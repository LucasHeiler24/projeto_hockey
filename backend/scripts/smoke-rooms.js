'use strict';
/**
 * Smoke test ponta a ponta: com o servidor no ar, cria uma sala com um cliente,
 * entra nela com outro e confirma que ambos recebem o mesmo lobby.
 * Uso: node scripts/smoke-rooms.js ws://localhost:4321
 */
const WebSocket = require('ws');

const URL = process.argv[2] || 'ws://localhost:3000';
const TIMEOUT_MS = 5000;

function connect() {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(URL);
    const inbox = [];
    const waiters = [];
    ws.on('message', (raw) => {
      const msg = JSON.parse(raw.toString());
      const i = waiters.findIndex(w => w.type === msg.type);
      if (i >= 0) waiters.splice(i, 1)[0].resolve(msg);
      else inbox.push(msg);
    });
    ws.waitFor = (type) => {
      const i = inbox.findIndex(m => m.type === type);
      if (i >= 0) return Promise.resolve(inbox.splice(i, 1)[0]);
      return new Promise((res, rej) => {
        waiters.push({ type, resolve: res });
        setTimeout(() => rej(new Error(`timeout esperando "${type}"`)), TIMEOUT_MS);
      });
    };
    ws.sendJson = (obj) => ws.send(JSON.stringify(obj));
    ws.once('open', () => resolve(ws));
    ws.once('error', reject);
  });
}

(async () => {
  const host = await connect();
  await host.waitFor('welcome');
  host.sendJson({ type: 'create_room' });
  const { code } = await host.waitFor('room_joined');
  console.log('sala criada:', code);

  const guest = await connect();
  await guest.waitFor('welcome');
  guest.sendJson({ type: 'join_room', code: code.toLowerCase() });
  const joined = await guest.waitFor('room_joined');
  if (joined.code !== code) throw new Error('entrou na sala errada');

  const lobby = await guest.waitFor('lobby');
  if (lobby.code !== code || lobby.players !== 2) throw new Error(`lobby inesperado: ${JSON.stringify(lobby)}`);

  guest.sendJson({ type: 'join_room', code: 'ZZZZZ' });
  const err = await guest.waitFor('error');
  if (err.text !== 'Sala não encontrada.') throw new Error('erro inesperado: ' + err.text);

  console.log('OK: duas pessoas na sala', code);
  host.close(); guest.close();
  process.exit(0);
})().catch((e) => { console.error('FALHOU:', e.message); process.exit(1); });
