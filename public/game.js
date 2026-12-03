'use strict';
(function () {

// ─── WebSocket ────────────────────────────────────────────────────────────────
const WS_PROTO = location.protocol === 'https:' ? 'wss' : 'ws';
const ws = new WebSocket(`${WS_PROTO}://${location.host}`);

function send(obj) {
  if (ws.readyState !== 1) { showMsg('Conectando ao servidor…', 'gold'); return false; }
  ws.send(JSON.stringify(obj));
  return true;
}

// ─── Estado ───────────────────────────────────────────────────────────────────
let cfg       = null;   // config vinda do servidor
let clientId  = null;
let roomCode  = null;
let hostId    = null;
let mySlot    = null;
let myTeam    = null;
let myName    = null;
let pending   = null;   // slot pendente no modal
let gameState = 'lobby';
let lastState = null;
let flashTimer = null;
let currentScreen = 'home';
const slotNames = new Array(6).fill(null);   // nomes usados nos rótulos dos robôs

const isHost = () => clientId !== null && clientId === hostId;

// ─── Sala na URL (?sala=CODIGO) ───────────────────────────────────────────────
function roomFromUrl() {
  const code = new URLSearchParams(location.search).get('sala');
  return code ? code.trim().toUpperCase() : null;
}

function setRoomInUrl(code) {
  const url = new URL(location.href);
  if (code) url.searchParams.set('sala', code);
  else url.searchParams.delete('sala');
  history.replaceState(null, '', url);
}

function roomLink(code) {
  return `${location.origin}${location.pathname}?sala=${encodeURIComponent(code)}`;
}

// ─── Teclado ──────────────────────────────────────────────────────────────────
const keys = { up: false, down: false, left: false, right: false };
const KEYMAP = {
  ArrowUp: 'up',    w: 'up',    W: 'up',
  ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
};
const isTyping = (e) => e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
const INPUT_RESEND_MS = 100;   // reenvio de segurança; a mudança de tecla vai na hora

function sendInput() {
  if (mySlot !== null && ws.readyState === 1 &&
      (gameState === 'playing' || gameState === 'overtime' || gameState === 'countdown')) {
    ws.send(JSON.stringify({ type: 'input', keys: { ...keys } }));
  }
}

function setKey(e, pressed) {
  const k = KEYMAP[e.key];
  if (!k) return;
  if (pressed && isTyping(e)) return;
  if (pressed) e.preventDefault();
  if (keys[k] === pressed) return;   // ignora a repetição automática do teclado
  keys[k] = pressed;
  sendInput();
}

document.addEventListener('keydown', e => setKey(e, true));
document.addEventListener('keyup',   e => setKey(e, false));
window.addEventListener('blur', () => {   // evita robô "preso" andando ao trocar de janela
  for (const k of Object.keys(keys)) keys[k] = false;
  sendInput();
});
setInterval(sendInput, INPUT_RESEND_MS);

// ─── Interpolação de estados ──────────────────────────────────────────────────
// O servidor manda o estado 60x/s com o carimbo `t`. Em vez de desenhar cada
// mensagem quando ela chega (o que gera trancos quando duas caem no mesmo quadro
// da tela), guardamos os estados e desenhamos a cada quadro uma posição
// interpolada um pouco no passado, onde sempre existem dois estados conhecidos.
const INTERP_DELAY_MS = 50;
const SNAP_DISTANCE   = 120;   // saltos maiores (reposição após gol) não são interpolados
const snapshots = [];
let clockOffset = null;        // performance.now() − t do servidor

function resetSnapshots() { snapshots.length = 0; }

function pushSnapshot(msg) {
  const recv = performance.now();
  if (typeof msg.t === 'number') {
    const off = recv - msg.t;
    // o menor atraso visto é a melhor estimativa; sobe devagar para acompanhar deriva do relógio
    if (clockOffset === null || off < clockOffset) clockOffset = off;
    else clockOffset += (off - clockOffset) * 0.02;
  }
  snapshots.push(msg);
  if (snapshots.length > 120) snapshots.splice(0, snapshots.length - 120);
}

function lerpPoint(a, b, f) {
  if (Math.abs(b.x - a.x) > SNAP_DISTANCE || Math.abs(b.y - a.y) > SNAP_DISTANCE) return { x: b.x, y: b.y };
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

function interpolatedState() {
  const n = snapshots.length;
  if (n === 0) return null;
  const latest = snapshots[n - 1];
  if (clockOffset === null || n === 1 || typeof latest.t !== 'number') return latest;

  const renderT = performance.now() - clockOffset - INTERP_DELAY_MS;
  if (renderT >= latest.t) return latest;

  let i = n - 1;
  while (i > 0 && snapshots[i - 1].t > renderT) i--;
  if (i === 0) return snapshots[0];

  const a = snapshots[i - 1], b = snapshots[i];
  if (i > 2) snapshots.splice(0, i - 2);   // descarta o que já passou
  const f = Math.min(1, Math.max(0, (renderT - a.t) / Math.max(1, b.t - a.t)));
  return {
    ...b,
    puck: lerpPoint(a.puck, b.puck, f),
    bots: b.bots.map((bot, k) => {
      const prev = a.bots[k];
      return prev ? { ...bot, ...lerpPoint(prev, bot, f) } : bot;
    }),
  };
}

// ─── WebSocket handlers ───────────────────────────────────────────────────────
ws.addEventListener('message', e => {
  let msg; try { msg = JSON.parse(e.data); } catch { return; }

  switch (msg.type) {
    case 'welcome': {
      clientId = msg.clientId;
      const code = roomFromUrl();
      if (code) send({ type: 'join_room', code });
      break;
    }

    case 'config':
      cfg = msg;
      initCanvas();
      break;

    case 'room_joined':
      resetSnapshots();
      roomCode = msg.code;
      mySlot = null; myTeam = null;
      slotNames.fill(null);
      setRoomInUrl(roomCode);
      document.getElementById('room-code').textContent = roomCode;
      updateMyRobotLabel();
      showScreen('lobby');
      break;

    case 'room_left':
      roomCode = null; hostId = null;
      mySlot = null; myTeam = null;
      gameState = 'lobby';
      setRoomInUrl(null);
      showScreen('home');
      break;

    case 'lobby':
      gameState = msg.gameState;
      hostId = msg.hostId;
      msg.slots.forEach(s => { slotNames[s.slot] = s.occupied ? s.name : null; });
      updateLobby(msg);
      if (gameState === 'lobby') showScreen('lobby');
      break;

    case 'joined':
      mySlot = msg.slot; myTeam = msg.team; myName = msg.name;
      updateMyRobotLabel();
      break;

    case 'start':
      resetSnapshots();
      gameState = 'countdown';
      document.getElementById('hud-status').textContent = '';
      showScreen('game');
      updateHUD(msg.score, msg.timeLeft, false);
      break;

    case 'state':
      gameState = msg.gameState;
      lastState = msg;
      pushSnapshot(msg);   // o desenho acontece no ritmo da tela (requestAnimationFrame)
      if (currentScreen !== 'game') showScreen('game');   // quem entrou com a partida em andamento assiste
      updateHUD(msg.score, msg.timeLeft, msg.goldenGoal);
      break;

    case 'goal':
      showGoalFlash(msg.scorer);
      break;

    case 'overtime':
      document.getElementById('hud-status').textContent = '⚡ MORTE SÚBITA — GOLDEN GOL';
      break;

    case 'ended':
      gameState = 'ended';
      setTimeout(() => showResult(msg), 1600);
      break;

    case 'error':
      if (currentScreen === 'home' && roomFromUrl() && !roomCode) setRoomInUrl(null);
      showMsg(msg.text, 'red');
      break;
  }
});

ws.addEventListener('close', () => {
  showMsg('Conexão perdida. Recarregue a página.', 'red');
});

// ─── Telas ────────────────────────────────────────────────────────────────────
function showScreen(name) {
  currentScreen = name;
  ['home','lobby','game','result'].forEach(s =>
    document.getElementById(`screen-${s}`).classList.toggle('d-none', s !== name)
  );
}

let msgTimer = null;
function showMsg(text, color = 'teal') {
  const id = currentScreen === 'home' ? 'home-msg' : 'lobby-msg';
  const el = document.getElementById(id);
  el.textContent = text;
  el.style.color = color === 'red' ? 'var(--red)' : color === 'gold' ? 'var(--gold)' : 'var(--teal)';
  if (msgTimer) clearTimeout(msgTimer);
  msgTimer = setTimeout(() => { el.textContent = ''; }, 4000);
}

function updateLobby(lobby) {
  lobby.slots.forEach(s => {
    const div = document.getElementById(`slot-${s.slot}`);
    if (!div) return;
    const nameEl = div.querySelector('.sname');
    const btn    = div.querySelector('button');
    if (s.occupied) {
      nameEl.textContent = s.name + (s.isHost ? ' ★' : '');
      nameEl.style.color = s.team === 0 ? 'var(--blue)' : 'var(--red)';
      btn.textContent = s.slot === mySlot ? '✓ Você' : 'Ocupado';
      btn.disabled    = s.slot !== mySlot;
      div.classList.toggle('mine', s.slot === mySlot);
    } else {
      nameEl.textContent = '— vazio —';
      nameEl.style.color = 'var(--muted)';
      btn.textContent    = 'Entrar';
      btn.disabled       = false;
      div.classList.remove('mine');
    }
  });

  const people = lobby.players === 1 ? '1 pessoa na sala' : `${lobby.players} pessoas na sala`;
  document.getElementById('room-info').textContent =
    `${people} · ${isHost() ? 'você é o anfitrião ★' : 'compartilhe o código e escolham seus times'}`;

  const hasPlayer = lobby.slots.some(s => s.occupied);
  const btn = document.getElementById('btn-start');
  btn.disabled = !hasPlayer || !isHost();
  document.getElementById('start-hint').textContent =
    !isHost()  ? 'Aguardando o anfitrião ★ iniciar a partida' :
    hasPlayer  ? 'Todos prontos? Clique para iniciar!' :
                 'Ocupe pelo menos 1 slot para iniciar';

  updateResultControls();
}

function updateResultControls() {
  const btn = document.getElementById('btn-restart');
  btn.disabled = !isHost();
  document.getElementById('restart-hint').textContent =
    isHost() ? '' : 'Aguardando o anfitrião ★ voltar para o lobby';
}

function updateMyRobotLabel() {
  const el = document.getElementById('my-robot');
  if (mySlot === null) { el.textContent = 'ninguém (assistindo)'; return; }
  const teamName = myTeam === 0 ? '🔵 Time Azul' : '🔴 Time Vermelho';
  el.textContent = `${myName} — ${teamName} · Robô ${mySlot + 1}`;
}

function setText(id, value) {
  const el = document.getElementById(id);
  const text = String(value);
  if (el.textContent !== text) el.textContent = text;
  return el;
}

function setColor(el, color) {
  if (el.style.color !== color) el.style.color = color;
}

function updateHUD(score, timeLeft, golden) {
  setText('score-blue', score[0]);
  setText('score-red',  score[1]);
  if (golden) {
    setColor(setText('hud-timer', 'GOLDEN'), 'var(--gold)');
  } else {
    const ms = Math.max(0, timeLeft);
    const m  = Math.floor(ms / 60000);
    const s  = Math.floor((ms % 60000) / 1000);
    setColor(setText('hud-timer', `${m}:${String(s).padStart(2,'0')}`), ms < 15000 ? 'var(--red)' : '#fff');
  }
}

function showGoalFlash(scorer) {
  const el  = document.getElementById('goal-flash');
  const txt = document.getElementById('goal-flash-txt');
  const spectator = myTeam === null;
  txt.textContent = spectator ? 'GOL!' : scorer === myTeam ? 'GOL! 🎉' : 'GOL DELES…';
  el.classList.toggle('foe', !spectator && scorer !== myTeam);
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
  if (flashTimer) clearTimeout(flashTimer);
  flashTimer = setTimeout(() => el.classList.remove('show'), 950);
}

function showResult(msg) {
  showScreen('result');
  updateResultControls();
  document.getElementById('res-score-blue').textContent = msg.score[0];
  document.getElementById('res-score-red').textContent  = msg.score[1];
  const title = document.getElementById('result-title');
  const sub   = document.getElementById('result-sub');
  if (msg.winner === 0) {
    title.textContent = '🔵 TIME AZUL VENCEU!';
    title.style.color = 'var(--blue)';
  } else if (msg.winner === 1) {
    title.textContent = '🔴 TIME VERMELHO VENCEU!';
    title.style.color = 'var(--red)';
  } else {
    title.textContent = 'EMPATE!';
    title.style.color = 'var(--gold)';
  }
  sub.textContent = msg.winner >= 0
    ? `Parabéns ao ${msg.winner === 0 ? 'Time Azul' : 'Time Vermelho'}!`
    : 'Nenhum time se destacou.';
}

// ─── Canvas ───────────────────────────────────────────────────────────────────
const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');

function initCanvas() { resizeCanvas(); window.addEventListener('resize', resizeCanvas); }

function resizeCanvas() {
  if (!cfg) return;
  const wrap = document.getElementById('canvas-wrap');
  const cw   = wrap.clientWidth;
  const ch   = wrap.clientHeight;
  const margin = 20;
  const scale = Math.min((cw - margin) / cfg.W, (ch - margin) / cfg.H);
  canvas.style.width  = Math.round(cfg.W * scale) + 'px';
  canvas.style.height = Math.round(cfg.H * scale) + 'px';
  // canvas interno continua 600×800 — só o CSS escala
}

// ─── Renderização ─────────────────────────────────────────────────────────────
function renderFrame(state) {
  if (!cfg) return;
  const { W, H, GOAL_W, GOAL_X0, GOAL_X1, PUCK_R, BOT_R } = cfg;

  ctx.drawImage(arenaImage(W, H, GOAL_W, GOAL_X0, GOAL_X1), 0, 0);

  // Contagem regressiva
  if (state.countdown > 0 || state.gameState === 'countdown') {
    const rem = state.countdown || 0;
    const lbl = rem > 1200 ? '3' : rem > 800 ? '2' : rem > 400 ? '1' : 'JÁ!';
    ctx.fillStyle = 'rgba(4,12,17,.5)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = '900 90px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lbl, W/2, H/2 + 32);
    ctx.font = '700 22px Rajdhani, sans-serif';
    ctx.fillStyle = '#9fd8ff';
    const info = state.goldenGoal ? 'MORTE SÚBITA — GOLDEN GOL' : 'Partida começando…';
    ctx.fillText(info, W/2, H/2 + 70);
  }

  if (state.gameState === 'goal_pause') {
    ctx.fillStyle = 'rgba(4,12,17,.35)';
    ctx.fillRect(0, 0, W, H);
  }

  drawPuck(state.puck, PUCK_R);
  for (const b of state.bots) drawRobot(b, BOT_R, state.puck);
}

// ── Arena ─────────────────────────────────────────────────────────────────────
// A arena não muda durante a partida: desenha uma vez num canvas fora da tela
let arenaCache = null;
function arenaImage(W, H, GOAL_W, GX0, GX1) {
  if (!arenaCache || arenaCache.width !== W || arenaCache.height !== H) {
    arenaCache = document.createElement('canvas');
    arenaCache.width = W;
    arenaCache.height = H;
    drawArena(arenaCache.getContext('2d'), W, H, GOAL_W, GX0, GX1);
  }
  return arenaCache;
}

function drawArena(ctx, W, H, GOAL_W, GX0, GX1) {
  // Fundo gradiente
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0,   '#123c4a');
  g.addColorStop(0.5, '#0d2f3c');
  g.addColorStop(1,   '#123c4a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Grade sutil
  ctx.strokeStyle = 'rgba(120,220,255,.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 50) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 50) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

  // Áreas de gol
  ctx.fillStyle = 'rgba(77,171,247,.12)';
  ctx.fillRect(GX0, 0, GOAL_W, 54);
  ctx.fillStyle = 'rgba(255,107,107,.12)';
  ctx.fillRect(GX0, H-54, GOAL_W, 54);

  // Bordas do campo
  ctx.strokeStyle = 'rgba(120,220,255,.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, W-12, H-12);

  // Linha do meio
  ctx.beginPath(); ctx.moveTo(6, H/2); ctx.lineTo(W-6, H/2); ctx.stroke();

  // Círculo central
  ctx.beginPath(); ctx.arc(W/2, H/2, 78, 0, Math.PI*2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W/2-6, H/2); ctx.lineTo(W/2+6, H/2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W/2, H/2-6); ctx.lineTo(W/2, H/2+6); ctx.stroke();

  // Bocas dos gols (preenchimento escuro)
  ctx.fillStyle = '#05131a';
  ctx.fillRect(GX0, 0,   GOAL_W, 12);
  ctx.fillRect(GX0, H-12, GOAL_W, 12);

  // Traves (círculos dourados)
  ctx.fillStyle = '#ffc93d';
  for (const gx of [GX0, GX1]) {
    ctx.beginPath(); ctx.arc(gx, 10,   7, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(gx, H-10, 7, 0, Math.PI*2); ctx.fill();
  }
}

// ── Puck ──────────────────────────────────────────────────────────────────────
function drawPuck(p, R) {
  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y+5, R*.9, 6, 0, 0, Math.PI*2); ctx.fill();

  // Corpo com gradiente
  const pg = ctx.createRadialGradient(p.x-5, p.y-5, 2, p.x, p.y, R);
  pg.addColorStop(0, '#ffffff');
  pg.addColorStop(.55, '#cfd9e2');
  pg.addColorStop(1, '#7e93a5');
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI*2); ctx.fill();

  // Anel teal
  ctx.strokeStyle = '#19d3c5'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(p.x, p.y, R-5, 0, Math.PI*2); ctx.stroke();
}

// ── Robô — estilo Hockey Bot da foto ─────────────────────────────────────────
function drawRobot(bot, R, puckState) {
  const { x, y, team } = bot;
  const isMe   = bot.id === mySlot;
  const isBlue = team === 0;

  // A frente do time azul aponta para cima (-Y), vermelho para baixo (+Y)
  const angle = isBlue ? 0 : Math.PI;

  // Anel de destaque para o próprio robô
  if (isMe) {
    ctx.strokeStyle = 'rgba(25,211,197,.85)';
    ctx.lineWidth   = 3;
    ctx.beginPath(); ctx.arc(x, y, R+6, 0, Math.PI*2); ctx.stroke();
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const h = R * 0.94;
  const bodyColor = '#ffd21f';
  const darkColor = isBlue ? '#0a4c8a' : '#8a0a0a';
  const accentColor = isBlue ? '#4dabf7' : '#ff6b6b';

  // Sombra embaixo
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(0, R*.92, R*.88, 8, 0, 0, Math.PI*2); ctx.fill();

  // Rodas traseiras
  [-1, 1].forEach(s => {
    ctx.fillStyle = '#1d2126';
    roundRect(ctx, s*(R-4)-9, h-24, 18, 27, 5); ctx.fill();
    ctx.fillStyle = '#59636d';
    ctx.beginPath(); ctx.arc(s*(R-4), h-10, 4, 0, Math.PI*2); ctx.fill();
  });

  // Corpo principal com recorte em U (garfo frontal)
  const nw = R*.55, nd = R*.52;
  ctx.beginPath();
  // — percurso do corpo + recorte do garfo —
  ctx.moveTo(-R+9, -h);
  ctx.lineTo(-nw-5, -h);
  ctx.quadraticCurveTo(-nw, -h, -nw, -h+9);
  ctx.lineTo(-nw, -h+nd-9);
  ctx.quadraticCurveTo(-nw, -h+nd, -nw+11, -h+nd);
  ctx.lineTo(nw-11, -h+nd);
  ctx.quadraticCurveTo(nw, -h+nd, nw, -h+nd-9);
  ctx.lineTo(nw, -h+9);
  ctx.quadraticCurveTo(nw, -h, nw+5, -h);
  ctx.lineTo(R-9, -h);
  ctx.quadraticCurveTo(R, -h, R, -h+9);
  ctx.lineTo(R, h-9);
  ctx.quadraticCurveTo(R, h, R-9, h);
  ctx.lineTo(-R+9, h);
  ctx.quadraticCurveTo(-R, h, -R, h-9);
  ctx.lineTo(-R, -h+9);
  ctx.quadraticCurveTo(-R, -h, -R+9, -h);
  ctx.closePath();
  ctx.fillStyle = bodyColor; ctx.fill();
  ctx.strokeStyle = darkColor; ctx.lineWidth = 3; ctx.stroke();

  // Faixas laterais de equipe
  ctx.fillStyle = accentColor + '99';
  ctx.fillRect(-R, -h+8, 7, h*2-16);
  ctx.fillRect(R-7, -h+8, 7, h*2-16);

  // Parafusos
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  [[-R+9,-h+9],[R-9,-h+9],[-R+9,h-9],[R-9,h-9]].forEach(([px,py]) => {
    ctx.beginPath(); ctx.arc(px,py,2.6,0,Math.PI*2); ctx.fill();
  });

  // Respiros decorativos
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  roundRect(ctx, -R*.62, h*.42, R*.34, 6, 3); ctx.fill();
  roundRect(ctx,  R*.28, h*.42, R*.34, 6, 3); ctx.fill();

  // Olhos que seguem o puck
  const wx = puckState.x - x, wy = puckState.y - y;
  const lxr = wx*Math.cos(-angle) - wy*Math.sin(-angle);
  const lyr = wx*Math.sin(-angle) + wy*Math.cos(-angle);
  const lookX = clamp2(lxr/60, -2.6, 2.6);
  const lookY = clamp2(lyr/60, -2.2, 2.2);

  // Sobrancelhas bravas
  ctx.strokeStyle = '#14181d'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-18.5,-5); ctx.lineTo(-3.5,-0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18.5,-5);  ctx.lineTo(3.5,-0.5);  ctx.stroke();

  // Olhos com íris vermelha
  [-11, 11].forEach(ex => {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(ex, 8, 7.6, 8, 0, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#d42b1e';
    ctx.beginPath(); ctx.arc(ex+lookX, 8+lookY, 3.7, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#14181d';
    ctx.beginPath(); ctx.arc(ex+lookX*1.25, 8+lookY*1.25, 1.9, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex+lookX-1.2, 6.4+lookY, 1, 0, Math.PI*2); ctx.fill();
  });

  // Gotinhas de suor
  ctx.fillStyle = '#7ecbff';
  [-21, 21].forEach(sx => {
    ctx.beginPath(); ctx.ellipse(sx, 3, 2.1, 3.1, sx<0?-.5:.5, 0, Math.PI*2); ctx.fill();
  });

  // Boca aberta com dentes
  ctx.fillStyle = '#5e1220';
  ctx.beginPath(); ctx.ellipse(0, -7, 8.4, 5.4, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#e5484d';
  ctx.beginPath(); ctx.ellipse(0, -3.8, 4.6, 2.6, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#fff';
  roundRect(ctx, -6.8, -12.2, 13.6, 4.2, 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0,-12.2); ctx.lineTo(0,-8); ctx.stroke();

  // Emblema de raio
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath(); ctx.arc(0, 24, 7.5, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = darkColor; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f5a301';
  ctx.beginPath();
  ctx.moveTo(2,18.8); ctx.lineTo(-3.2,24.4); ctx.lineTo(-.4,24.4);
  ctx.lineTo(-2,29.2); ctx.lineTo(3.2,23.6); ctx.lineTo(.4,23.6);
  ctx.closePath(); ctx.fill();

  // LED verde (lado direito)
  // brilho feito com um círculo translúcido: shadowBlur é caro a cada quadro
  ctx.fillStyle = 'rgba(0,255,136,.28)';
  ctx.beginPath(); ctx.arc(R-8, -h+6, 5.5, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#00ff88';
  ctx.beginPath(); ctx.arc(R-8, -h+6, 2.5, 0, Math.PI*2); ctx.fill();

  ctx.restore();

  // Nome embaixo (sem rotação)
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  ctx.font = '700 12px Rajdhani, sans-serif';
  ctx.textAlign = 'center';
  const label = slotNames[bot.id] || robotLabel(bot.id, bot.team);
  ctx.fillText(label, x, y + R + 16);
}

function robotLabel(id, team) {
  const names = ['ATK','ALA','GOL','ATK','ALA','GOL'];
  return names[id] || `R${id+1}`;
}


function clamp2(v, a, b) { return v < a ? a : v > b ? b : v; }

function roundRect(ctx, x, y, w, h, r) {
  if (ctx.roundRect) { ctx.roundRect(x,y,w,h,r); return; }
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y);
  ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();
}

// ─── Tela inicial: criar / entrar em sala ─────────────────────────────────────
const inputRoomCode = document.getElementById('input-room-code');

document.getElementById('btn-create-room').addEventListener('click', () => {
  send({ type: 'create_room' });
});

function joinTypedRoom() {
  const code = inputRoomCode.value.trim().toUpperCase();
  if (!code) { showMsg('Digite o código da sala.', 'gold'); inputRoomCode.focus(); return; }
  send({ type: 'join_room', code });
}

document.getElementById('btn-join-room').addEventListener('click', joinTypedRoom);
inputRoomCode.addEventListener('keydown', e => { if (e.key === 'Enter') joinTypedRoom(); });
inputRoomCode.addEventListener('input', () => {
  inputRoomCode.value = inputRoomCode.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
});

// ─── Lobby da sala ────────────────────────────────────────────────────────────
document.getElementById('btn-copy-link').addEventListener('click', async () => {
  if (!roomCode) return;
  const link = roomLink(roomCode);
  try {
    await navigator.clipboard.writeText(link);
    showMsg('Link copiado! Envie para seus amigos.');
  } catch {
    window.prompt('Copie o link da sala:', link);
  }
});

document.getElementById('btn-leave-room').addEventListener('click', () => {
  send({ type: 'leave_room' });
});

const modalEl   = document.getElementById('modal-name');
const bsModal   = new bootstrap.Modal(modalEl);
const inputName = document.getElementById('input-name');

document.querySelectorAll('.slot-row').forEach(div => {
  const btn = div.querySelector('button');
  btn.addEventListener('click', () => {
    const slot = parseInt(div.dataset.slot, 10);
    if (btn.disabled && slot !== mySlot) return;   // ocupado por outra pessoa
    pending = slot;
    inputName.value = myName || '';
    bsModal.show();
    setTimeout(() => inputName.focus(), 300);
  });
});

document.getElementById('btn-confirm-name').addEventListener('click', confirmJoin);
inputName.addEventListener('keydown', e => { if (e.key === 'Enter') confirmJoin(); });

function confirmJoin() {
  const name = inputName.value.trim() || 'Piloto';
  bsModal.hide();
  send({ type: 'join', slot: pending, name });
}

document.getElementById('btn-start').addEventListener('click', () => {
  send({ type: 'start_game' });
});

document.getElementById('btn-restart').addEventListener('click', () => {
  send({ type: 'restart' });
});

// Pré-preenche o código quando a página abre com ?sala=
const urlCode = roomFromUrl();
if (urlCode) inputRoomCode.value = urlCode;

// ─── Loop de desenho no ritmo da tela ─────────────────────────────────────────
function frame() {
  requestAnimationFrame(frame);
  if (currentScreen !== 'game' || !cfg) return;
  const state = interpolatedState();
  if (state) renderFrame(state);
}
requestAnimationFrame(frame);

})();
