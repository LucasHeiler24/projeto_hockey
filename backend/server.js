/**
 * Hockey de Robôs — Servidor Multiplayer WebSocket
 * 3 × 3 robôs, regras RoboCore® (revisadas 15/01/2024)
 */
'use strict';

const http = require('http');
const fs   = require('fs');
const path = require('path');
const os   = require('os');
const { WebSocketServer } = require('ws');

const PORT       = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, '../public');

// ─── Física / dimensões (canvas lógico 600×800 — vertical, retrato) ──────────
// Ringue: proporção oficial 7.3 × 3.7 → canvas 800 (comprimento) × 600 (largura)
// Giramos a arena 90°: comprimento é o eixo Y, largura é X.
// Gols ficam no topo (Y=0) e no fundo (Y=H).
const W = 600, H = 800;
const GOAL_W    = 200;                       // ≈ 1.3 m escalado
const GOAL_X0   = (W - GOAL_W) / 2;         // 200
const GOAL_X1   = GOAL_X0 + GOAL_W;         // 400
const PUCK_R    = 16;
const BOT_R     = 34;
const MATCH_MS  = 5 * 60 * 1000;            // 5 min
const TICK_MS   = 1000 / 60;                // ~16.7 ms
const FRICTION  = 0.995;
const BOT_SPEED = 13;                        // px/frame base

// Posições iniciais (igual ao projeto de referência)
const FORMATION = [
  { x: W/2,       y: H - 150 },   // slot 0 — atacante azul
  { x: W/2 - 140, y: H - 250 },   // slot 1 — ala azul
  { x: W/2,       y: H - 95  },   // slot 2 — goleiro azul
  { x: W/2,       y: 150      },   // slot 3 — atacante vermelho
  { x: W/2 + 140, y: 250      },   // slot 4 — ala vermelho
  { x: W/2,       y: 95       },   // slot 5 — goleiro vermelho
];

// ─── Estado da sala ───────────────────────────────────────────────────────────
let slots      = new Array(6).fill(null);  // slot → { ws, name }
let gameState  = 'lobby';   // 'lobby' | 'countdown' | 'playing' | 'overtime' | 'ended'
let score      = [0, 0];
let timeLeft   = MATCH_MS;
let goldenGoal = false;
let gameLoop   = null;
let lastTick   = 0;
let serveDir   = 1;
let goalPause  = false;
let goalPauseEnd = 0;
let countdownActive = false;
let countdownEnd    = 0;

// Entidades físicas
let puck  = { x: W/2, y: H/2, vx: 0, vy: 0 };
let bots  = FORMATION.map((f, i) => ({
  id: i, team: i < 3 ? 0 : 1,
  x: f.x, y: f.y, px: f.x, py: f.y,
  tx: f.x, ty: f.y,
  vx: 0, vy: 0,
  alive: true
}));

// Inputs por slot: { up, down, left, right } ou null
let inputs = new Array(6).fill(null);

// ─── Utilitários ──────────────────────────────────────────────────────────────
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

function broadcast(obj) {
  const txt = JSON.stringify(obj);
  for (const s of slots) {
    if (s && s.ws.readyState === 1) s.ws.send(txt);
  }
}

function sendTo(ws, obj) {
  if (ws.readyState === 1) ws.send(JSON.stringify(obj));
}

function lobbySnapshot() {
  return {
    type: 'lobby',
    gameState,
    slots: slots.map((s, i) => ({
      slot: i,
      team: i < 3 ? 0 : 1,
      occupied: s !== null,
      name: s ? s.name : null
    }))
  };
}

// ─── Física ───────────────────────────────────────────────────────────────────
function resetEntities(serveToBlue) {
  FORMATION.forEach((f, i) => {
    bots[i].x  = bots[i].tx = bots[i].px = f.x;
    bots[i].y  = bots[i].ty = bots[i].py = f.y;
    bots[i].vx = bots[i].vy = 0;
    bots[i].alive = true;
  });
  puck.x = W/2; puck.y = H/2;
  puck.vx = 0;  puck.vy = 0;
  serveDir = serveToBlue ? 1 : -1;
}

function serve() {
  puck.vx = (Math.random() * 2 - 1) * 2.2;
  puck.vy = serveDir * 3.4;
}

function collideBot(bot) {
  const dx = puck.x - bot.x, dy = puck.y - bot.y;
  const d = Math.sqrt(dx*dx + dy*dy);
  const minD = PUCK_R + BOT_R;
  if (d > 0 && d < minD) {
    const nx = dx/d, ny = dy/d;
    puck.x = bot.x + nx * minD;
    puck.y = bot.y + ny * minD;
    const dot = puck.vx*nx + puck.vy*ny;
    puck.vx -= 2*dot*nx;
    puck.vy -= 2*dot*ny;
    puck.vx += bot.vx * 0.55;
    puck.vy += bot.vy * 0.55;
    const sp = Math.sqrt(puck.vx**2 + puck.vy**2);
    if (sp > 15) { puck.vx = puck.vx/sp*15; puck.vy = puck.vy/sp*15; }
    if (sp < 3.5) { puck.vx = nx*3.5; puck.vy = ny*3.5; }

    // Se o puck está grudado na lateral, garante componente X que o afasta da parede
    const WALL_MARGIN = PUCK_R + 2;
    if (puck.x <= WALL_MARGIN + 1)        puck.vx = Math.max(puck.vx,  4);
    if (puck.x >= W - WALL_MARGIN - 1)    puck.vx = Math.min(puck.vx, -4);
  }
}

function separateBots() {
  for (let i = 0; i < bots.length; i++) {
    for (let j = i+1; j < bots.length; j++) {
      const a = bots[i], b = bots[j];
      const dx = b.x-a.x, dy = b.y-a.y;
      const d = Math.sqrt(dx*dx+dy*dy), min = BOT_R*2 - 6;
      if (d > 0 && d < min) {
        const push = (min-d)/2, ux = dx/d, uy = dy/d;
        a.x -= ux*push; a.y -= uy*push;
        b.x += ux*push; b.y += uy*push;
        a.x = clamp(a.x, BOT_R, W-BOT_R); a.y = clamp(a.y, BOT_R, H-BOT_R);
        b.x = clamp(b.x, BOT_R, W-BOT_R); b.y = clamp(b.y, BOT_R, H-BOT_R);
      }
    }
  }
}

function moveBot(bot, tx, ty, speed) {
  const dx = clamp(tx, BOT_R, W-BOT_R) - bot.x;
  const dy = clamp(ty, BOT_R, H-BOT_R) - bot.y;
  const d = Math.sqrt(dx*dx + dy*dy);
  bot.px = bot.x; bot.py = bot.y;
  if (d > 1) {
    const step = Math.min(speed, d);
    bot.x += dx/d * step;
    bot.y += dy/d * step;
  }
  bot.vx = bot.x - bot.px;
  bot.vy = bot.y - bot.py;
}

function updatePlayerBot(bot, inp) {
  if (!inp) return;
  let dx = 0, dy = 0;
  if (inp.up)    dy -= BOT_SPEED;
  if (inp.down)  dy += BOT_SPEED;
  if (inp.left)  dx -= BOT_SPEED;
  if (inp.right) dx += BOT_SPEED;
  if (dx || dy) {
    bot.tx = clamp(bot.x + dx, BOT_R, W-BOT_R);
    bot.ty = clamp(bot.y + dy, BOT_R, H-BOT_R);
  }
  moveBot(bot, bot.tx, bot.ty, BOT_SPEED);
}

// Calcula posição de abordagem segura: evita entrar entre o puck e a parede lateral.
// O bot se posiciona atrás do puck no eixo de ataque (offsetY) e centralizado em X
// quando o puck está colado na lateral.
function approachTarget(offsetY) {
  const WALL_MARGIN = BOT_R + PUCK_R + 10; // distância mínima da lateral
  const wallLeft  = puck.x < WALL_MARGIN;
  const wallRight = puck.x > W - WALL_MARGIN;

  let tx, ty;

  if (wallLeft || wallRight) {
    // Puck preso na lateral: bot vai atrás no eixo Y e empurra para o centro
    tx = wallLeft ? puck.x + BOT_R + PUCK_R + 4   // chega pela direita do puck
                  : puck.x - BOT_R - PUCK_R - 4;  // chega pela esquerda
    ty = puck.y - offsetY;  // atrás no eixo de ataque
  } else {
    // Posição normal: atrás do puck no eixo Y
    tx = puck.x;
    ty = puck.y + offsetY;
  }

  return {
    tx: clamp(tx, BOT_R, W - BOT_R),
    ty: clamp(ty, BOT_R, H - BOT_R)
  };
}

// IA para slots sem jogador humano
function updateAIBot(bot, slot) {
  const spd = 4.2;
  let tx, ty;

  if (slot === 2) {
    // Goleiro azul — protege o gol embaixo
    tx = clamp(puck.x, GOAL_X0 + 26, GOAL_X1 - 26);
    ty = H - 92;
    // Sai para interceptar só quando o puck está perto e baixo
    if (puck.y > H - 185 && Math.abs(puck.x - bot.x) < 95) {
      tx = puck.x;
      ty = puck.y + 12;
    }

  } else if (slot === 1) {
    // Ala azul — ataca pelo lado oposto à parede
    if (puck.y > H * 0.42) {
      const a = approachTarget(-22); // vem de cima do puck (ataca para baixo)
      tx = a.tx; ty = a.ty;
    } else {
      tx = W * 0.28; ty = H * 0.68; // volta para formação
    }

  } else if (slot === 5) {
    // Goleiro vermelho — protege o gol em cima
    tx = clamp(puck.x, GOAL_X0 + 26, GOAL_X1 - 26);
    ty = 92;
    if (puck.y < 185 && Math.abs(puck.x - bot.x) < 95) {
      tx = puck.x;
      ty = puck.y - 12;
    }

  } else if (slot === 4) {
    // Ala vermelho — ataca pelo lado oposto à parede
    if (puck.y < H * 0.58) {
      const a = approachTarget(22); // vem de baixo do puck (ataca para cima)
      tx = a.tx; ty = a.ty;
    } else {
      tx = W * 0.72; ty = H * 0.32; // volta para formação
    }

  } else if (slot === 0) {
    // Atacante azul — aborda pelo lado oposto à lateral
    const a = approachTarget(-30);
    tx = a.tx; ty = a.ty;

  } else {
    // Atacante vermelho — aborda pelo lado oposto à lateral
    const a = approachTarget(30);
    tx = a.tx; ty = a.ty;
  }

  moveBot(bot, tx, ty, spd);
}

function checkGoal() {
  const inGoalX = puck.x > GOAL_X0+4 && puck.x < GOAL_X1-4;
  // Gol vermelho (time 1) — bate no fundo de cima (y ≈ 0)
  if (puck.y < PUCK_R && inGoalX && puck.y < 2) return 1;
  // Gol azul (time 0) — bate no fundo de baixo (y ≈ H)
  if (puck.y > H-PUCK_R && inGoalX && puck.y > H-2) return 0;
  return -1;
}

function physicsStep() {
  // Mover bots
  for (let i = 0; i < 6; i++) {
    if (inputs[i] && slots[i]) {
      updatePlayerBot(bots[i], inputs[i]);
    } else {
      updateAIBot(bots[i], i);
    }
  }

  // Mover puck
  puck.x += puck.vx;
  puck.y += puck.vy;
  puck.vx *= FRICTION;
  puck.vy *= FRICTION;
  if (Math.abs(puck.vx) < 0.04) puck.vx = 0;
  if (Math.abs(puck.vy) < 0.04) puck.vy = 0;

  // Paredes laterais
  if (puck.x < PUCK_R)   { puck.x = PUCK_R;   puck.vx =  Math.abs(puck.vx); }
  if (puck.x > W-PUCK_R) { puck.x = W-PUCK_R; puck.vx = -Math.abs(puck.vx); }

  // Fundo/topo: gol ou parede
  if (puck.y < PUCK_R) {
    if (!(puck.x > GOAL_X0+4 && puck.x < GOAL_X1-4)) {
      puck.y = PUCK_R; puck.vy = Math.abs(puck.vy);
    }
  }
  if (puck.y > H-PUCK_R) {
    if (!(puck.x > GOAL_X0+4 && puck.x < GOAL_X1-4)) {
      puck.y = H-PUCK_R; puck.vy = -Math.abs(puck.vy);
    }
  }

  // Traves
  for (const gx of [GOAL_X0, GOAL_X1]) {
    for (const gy of [10, H-10]) {
      const dx = puck.x-gx, dy = puck.y-gy;
      const d = Math.sqrt(dx*dx+dy*dy);
      if (d > 0 && d < PUCK_R+7) {
        puck.x = gx + dx/d*(PUCK_R+7);
        puck.y = gy + dy/d*(PUCK_R+7);
        const dot = puck.vx*(dx/d)+puck.vy*(dy/d);
        puck.vx -= 2*dot*(dx/d);
        puck.vy -= 2*dot*(dy/d);
      }
    }
  }

  // Colisões puck ↔ bots
  bots.forEach(collideBot);
  separateBots();
}

// ─── Loop do jogo ─────────────────────────────────────────────────────────────
function gameTick() {
  const now = Date.now();

  if (countdownActive) {
    if (now >= countdownEnd) {
      countdownActive = false;
      serve();
      gameState = 'playing';
    }
    broadcast(stateSnapshot());
    return;
  }

  if (goalPause) {
    if (now >= goalPauseEnd) {
      goalPause = false;
      countdownActive = true;
      countdownEnd = now + 1500;
      gameState = 'countdown';
    }
    broadcast(stateSnapshot());
    return;
  }

  if (gameState !== 'playing' && gameState !== 'overtime') return;

  physicsStep();

  // Checar gol
  const scorer = checkGoal();
  if (scorer >= 0) {
    score[scorer]++;
    broadcast({ type: 'goal', scorer, score: [...score] });
    const decided = goldenGoal;
    resetEntities(scorer !== 0);
    if (decided) {
      endGame();
      return;
    }
    goalPause = true;
    goalPauseEnd = now + 1200;
    gameState = 'goal_pause';
    broadcast(stateSnapshot());
    return;
  }

  // Tempo (só em modo normal)
  if (gameState === 'playing') {
    timeLeft -= now - lastTick;
    if (timeLeft <= 0) {
      timeLeft = 0;
      if (score[0] !== score[1]) {
        endGame(); return;
      } else {
        // Empate → morte súbita
        goldenGoal = true;
        gameState = 'overtime';
        resetEntities(Math.random() < 0.5);
        broadcast({ type: 'overtime' });
        countdownActive = true;
        countdownEnd = now + 1500;
        gameState = 'countdown';
      }
    }
  }

  lastTick = now;
  broadcast(stateSnapshot());
}

function stateSnapshot() {
  return {
    type: 'state',
    gameState,
    score: [...score],
    timeLeft: Math.max(0, timeLeft),
    goldenGoal,
    puck: { x: puck.x, y: puck.y },
    bots: bots.map(b => ({ id: b.id, team: b.team, x: b.x, y: b.y })),
    countdown: countdownActive ? Math.max(0, countdownEnd - Date.now()) : 0
  };
}

function startGame() {
  score     = [0, 0];
  timeLeft  = MATCH_MS;
  goldenGoal = false;
  goalPause  = false;
  resetEntities(Math.random() < 0.5);
  inputs = new Array(6).fill(null);
  gameState = 'countdown';
  countdownActive = true;
  countdownEnd = Date.now() + 2000;
  lastTick = Date.now();
  if (gameLoop) clearInterval(gameLoop);
  gameLoop = setInterval(gameTick, TICK_MS);
  broadcast({ type: 'start', score: [...score], timeLeft });
}

function endGame() {
  gameState = 'ended';
  if (gameLoop) { clearInterval(gameLoop); gameLoop = null; }
  const winner = score[0] > score[1] ? 0 : score[1] > score[0] ? 1 : -1;
  broadcast({ type: 'ended', score: [...score], winner });
}

// ─── Mensagens dos clientes ───────────────────────────────────────────────────
function handleMessage(ws, msg) {
  if (msg.type === 'join') {
    const slot = Number(msg.slot);
    if (slot < 0 || slot > 5) return;
    if (slots[slot] !== null && slots[slot].ws !== ws) {
      sendTo(ws, { type: 'error', text: 'Slot ocupado.' }); return;
    }
    // Liberar slot anterior deste ws
    for (let i = 0; i < 6; i++) {
      if (slots[i] && slots[i].ws === ws) slots[i] = null;
    }
    const name = (msg.name || 'Piloto').slice(0, 20);
    slots[slot] = { ws, name };
    ws._slot = slot;
    sendTo(ws, { type: 'joined', slot, team: slot < 3 ? 0 : 1, name });
    broadcast(lobbySnapshot());
    return;
  }

  if (msg.type === 'start_game') {
    if (gameState !== 'lobby' && gameState !== 'ended') return;
    if (slots.every(s => s === null)) { sendTo(ws, { type: 'error', text: 'Nenhum jogador nos slots.' }); return; }
    startGame();
    return;
  }

  if (msg.type === 'input') {
    const slot = ws._slot;
    if (slot === undefined || slot === null) return;
    if (gameState === 'playing' || gameState === 'overtime' || gameState === 'countdown') {
      inputs[slot] = msg.keys;
    }
    return;
  }

  if (msg.type === 'restart') {
    if (gameState !== 'ended') return;
    slots = new Array(6).fill(null);
    inputs = new Array(6).fill(null);
    // Reatribuir ws._slot = null para todos
    wss.clients.forEach(c => { c._slot = null; });
    gameState = 'lobby';
    broadcast(lobbySnapshot());
    return;
  }
}

// ─── Servidor HTTP ────────────────────────────────────────────────────────────
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'text/javascript',
  '.css':  'text/css',
  '.png':  'image/png',
  '.ico':  'image/x-icon',
};

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, gameState, players: slots.filter(Boolean).length }));
    return;
  }
  const filePath = url === '/' ? path.join(PUBLIC_DIR, 'index.html')
                               : path.join(PUBLIC_DIR, decodeURIComponent(url));
  if (!filePath.startsWith(PUBLIC_DIR)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
    res.end(data);
  });
});

// ─── WebSocket ────────────────────────────────────────────────────────────────
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  ws._slot = null;
  sendTo(ws, lobbySnapshot());
  sendTo(ws, { type: 'config', W, H, GOAL_W, GOAL_X0, GOAL_X1, PUCK_R, BOT_R, FORMATION });

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg.type === 'ping') { sendTo(ws, { type: 'pong' }); return; }
    handleMessage(ws, msg);
  });

  ws.on('close', () => {
    for (let i = 0; i < 6; i++) {
      if (slots[i] && slots[i].ws === ws) {
        slots[i] = null;
        inputs[i] = null;
      }
    }
    broadcast(lobbySnapshot());
  });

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
