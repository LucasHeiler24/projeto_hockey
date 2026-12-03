'use strict';
/**
 * Física pura do jogo. Nenhuma função aqui conhece WebSocket, salas ou tempo real:
 * tudo opera sobre um objeto `world` ({ puck, bots, inputs, serveDir }).
 */
const {
  W, H, GOAL_X0, GOAL_X1, PUCK_R, BOT_R, FRICTION, BOT_SPEED,
  SLOT_COUNT, FORMATION, teamOfSlot,
} = require('./constants');

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

function createWorld() {
  return {
    puck: { x: W / 2, y: H / 2, vx: 0, vy: 0 },
    bots: FORMATION.map((f, i) => ({
      id: i, team: teamOfSlot(i),
      x: f.x, y: f.y, px: f.x, py: f.y,
      tx: f.x, ty: f.y,
      vx: 0, vy: 0,
      alive: true,
    })),
    inputs: new Array(SLOT_COUNT).fill(null),
    serveDir: 1,
  };
}

function resetEntities(world, serveToBlue) {
  FORMATION.forEach((f, i) => {
    const bot = world.bots[i];
    bot.x = bot.tx = bot.px = f.x;
    bot.y = bot.ty = bot.py = f.y;
    bot.vx = bot.vy = 0;
    bot.alive = true;
  });
  const { puck } = world;
  puck.x = W / 2; puck.y = H / 2;
  puck.vx = 0;    puck.vy = 0;
  world.serveDir = serveToBlue ? 1 : -1;
}

function serve(world) {
  world.puck.vx = (Math.random() * 2 - 1) * 2.2;
  world.puck.vy = world.serveDir * 3.4;
}

function collideBot(puck, bot) {
  const dx = puck.x - bot.x, dy = puck.y - bot.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  const minD = PUCK_R + BOT_R;
  if (d > 0 && d < minD) {
    const nx = dx / d, ny = dy / d;
    puck.x = bot.x + nx * minD;
    puck.y = bot.y + ny * minD;
    const dot = puck.vx * nx + puck.vy * ny;
    puck.vx -= 2 * dot * nx;
    puck.vy -= 2 * dot * ny;
    puck.vx += bot.vx * 0.55;
    puck.vy += bot.vy * 0.55;
    const sp = Math.sqrt(puck.vx ** 2 + puck.vy ** 2);
    if (sp > 15) { puck.vx = puck.vx / sp * 15; puck.vy = puck.vy / sp * 15; }
    if (sp < 3.5) { puck.vx = nx * 3.5; puck.vy = ny * 3.5; }

    // Se o puck está grudado na lateral, garante componente X que o afasta da parede
    const WALL_MARGIN = PUCK_R + 2;
    if (puck.x <= WALL_MARGIN + 1)     puck.vx = Math.max(puck.vx,  4);
    if (puck.x >= W - WALL_MARGIN - 1) puck.vx = Math.min(puck.vx, -4);
  }
}

function separateBots(bots) {
  for (let i = 0; i < bots.length; i++) {
    for (let j = i + 1; j < bots.length; j++) {
      const a = bots[i], b = bots[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.sqrt(dx * dx + dy * dy), min = BOT_R * 2 - 6;
      if (d > 0 && d < min) {
        const push = (min - d) / 2, ux = dx / d, uy = dy / d;
        a.x -= ux * push; a.y -= uy * push;
        b.x += ux * push; b.y += uy * push;
        a.x = clamp(a.x, BOT_R, W - BOT_R); a.y = clamp(a.y, BOT_R, H - BOT_R);
        b.x = clamp(b.x, BOT_R, W - BOT_R); b.y = clamp(b.y, BOT_R, H - BOT_R);
      }
    }
  }
}

function moveBot(bot, tx, ty, speed) {
  const dx = clamp(tx, BOT_R, W - BOT_R) - bot.x;
  const dy = clamp(ty, BOT_R, H - BOT_R) - bot.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  bot.px = bot.x; bot.py = bot.y;
  if (d > 1) {
    const step = Math.min(speed, d);
    bot.x += dx / d * step;
    bot.y += dy / d * step;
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
    bot.tx = clamp(bot.x + dx, BOT_R, W - BOT_R);
    bot.ty = clamp(bot.y + dy, BOT_R, H - BOT_R);
  }
  moveBot(bot, bot.tx, bot.ty, BOT_SPEED);
}

// Posição de abordagem segura: evita entrar entre o puck e a parede lateral.
function approachTarget(puck, offsetY) {
  const WALL_MARGIN = BOT_R + PUCK_R + 10;
  const wallLeft  = puck.x < WALL_MARGIN;
  const wallRight = puck.x > W - WALL_MARGIN;

  let tx, ty;
  if (wallLeft || wallRight) {
    tx = wallLeft ? puck.x + BOT_R + PUCK_R + 4
                  : puck.x - BOT_R - PUCK_R - 4;
    ty = puck.y - offsetY;
  } else {
    tx = puck.x;
    ty = puck.y + offsetY;
  }
  return { tx: clamp(tx, BOT_R, W - BOT_R), ty: clamp(ty, BOT_R, H - BOT_R) };
}

// IA para slots sem jogador humano
function updateAIBot(puck, bot, slot) {
  const spd = 4.2;
  let tx, ty;

  if (slot === 2) {            // goleiro azul — protege o gol embaixo
    tx = clamp(puck.x, GOAL_X0 + 26, GOAL_X1 - 26);
    ty = H - 92;
    if (puck.y > H - 185 && Math.abs(puck.x - bot.x) < 95) { tx = puck.x; ty = puck.y + 12; }
  } else if (slot === 1) {     // ala azul
    if (puck.y > H * 0.42) { ({ tx, ty } = approachTarget(puck, -22)); }
    else { tx = W * 0.28; ty = H * 0.68; }
  } else if (slot === 5) {     // goleiro vermelho — protege o gol em cima
    tx = clamp(puck.x, GOAL_X0 + 26, GOAL_X1 - 26);
    ty = 92;
    if (puck.y < 185 && Math.abs(puck.x - bot.x) < 95) { tx = puck.x; ty = puck.y - 12; }
  } else if (slot === 4) {     // ala vermelho
    if (puck.y < H * 0.58) { ({ tx, ty } = approachTarget(puck, 22)); }
    else { tx = W * 0.72; ty = H * 0.32; }
  } else if (slot === 0) {     // atacante azul
    ({ tx, ty } = approachTarget(puck, -30));
  } else {                     // atacante vermelho
    ({ tx, ty } = approachTarget(puck, 30));
  }

  moveBot(bot, tx, ty, spd);
}

/**
 * Retorna o time que MARCOU (0 azul, 1 vermelho) ou -1.
 * O azul defende o gol de baixo e ataca para cima; o vermelho, o contrário.
 */
function checkGoal(puck) {
  const inGoalX = puck.x > GOAL_X0 + 4 && puck.x < GOAL_X1 - 4;
  if (inGoalX && puck.y < 2)     return 0;   // gol de cima (defendido pelo vermelho) → ponto do azul
  if (inGoalX && puck.y > H - 2) return 1;   // gol de baixo (defendido pelo azul) → ponto do vermelho
  return -1;
}

/**
 * Avança a simulação um frame.
 * @param {object} world
 * @param {(slot:number)=>boolean} isHuman  se o slot é controlado por uma pessoa
 */
function physicsStep(world, isHuman) {
  const { puck, bots, inputs } = world;

  for (let i = 0; i < bots.length; i++) {
    if (inputs[i] && isHuman(i)) updatePlayerBot(bots[i], inputs[i]);
    else updateAIBot(puck, bots[i], i);
  }

  puck.x += puck.vx;
  puck.y += puck.vy;
  puck.vx *= FRICTION;
  puck.vy *= FRICTION;
  if (Math.abs(puck.vx) < 0.04) puck.vx = 0;
  if (Math.abs(puck.vy) < 0.04) puck.vy = 0;

  // Paredes laterais
  if (puck.x < PUCK_R)     { puck.x = PUCK_R;     puck.vx =  Math.abs(puck.vx); }
  if (puck.x > W - PUCK_R) { puck.x = W - PUCK_R; puck.vx = -Math.abs(puck.vx); }

  // Fundo/topo: gol ou parede
  const inGoalMouth = puck.x > GOAL_X0 + 4 && puck.x < GOAL_X1 - 4;
  if (puck.y < PUCK_R && !inGoalMouth)     { puck.y = PUCK_R;     puck.vy =  Math.abs(puck.vy); }
  if (puck.y > H - PUCK_R && !inGoalMouth) { puck.y = H - PUCK_R; puck.vy = -Math.abs(puck.vy); }

  // Traves
  for (const gx of [GOAL_X0, GOAL_X1]) {
    for (const gy of [10, H - 10]) {
      const dx = puck.x - gx, dy = puck.y - gy;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > 0 && d < PUCK_R + 7) {
        puck.x = gx + dx / d * (PUCK_R + 7);
        puck.y = gy + dy / d * (PUCK_R + 7);
        const dot = puck.vx * (dx / d) + puck.vy * (dy / d);
        puck.vx -= 2 * dot * (dx / d);
        puck.vy -= 2 * dot * (dy / d);
      }
    }
  }

  for (const bot of bots) collideBot(puck, bot);
  separateBots(bots);
}

module.exports = { clamp, createWorld, resetEntities, serve, physicsStep, checkGoal };
