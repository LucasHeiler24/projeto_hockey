'use strict';

// Canvas lógico 600×800 (retrato). Ringue oficial 7.3 × 3.7 girado 90°:
// o comprimento é o eixo Y e os gols ficam no topo (Y=0) e no fundo (Y=H).
const W = 600;
const H = 800;
const GOAL_W  = 200;                  // ≈ 1.3 m escalado
const GOAL_X0 = (W - GOAL_W) / 2;     // 200
const GOAL_X1 = GOAL_X0 + GOAL_W;     // 400
const PUCK_R  = 16;
const BOT_R   = 34;

const MATCH_MS  = 5 * 60 * 1000;      // 5 min
const TICK_MS   = 1000 / 60;          // ~16.7 ms
const FRICTION  = 0.995;
const BOT_SPEED = 13;                 // px/frame base

const SLOT_COUNT = 6;
const TEAM_SIZE  = 3;

const START_COUNTDOWN_MS = 2000;
const RESUME_COUNTDOWN_MS = 1500;
const GOAL_PAUSE_MS = 1200;

// Posições iniciais por slot
const FORMATION = [
  { x: W / 2,       y: H - 150 },   // slot 0 — atacante azul
  { x: W / 2 - 140, y: H - 250 },   // slot 1 — ala azul
  { x: W / 2,       y: H - 95  },   // slot 2 — goleiro azul
  { x: W / 2,       y: 150     },   // slot 3 — atacante vermelho
  { x: W / 2 + 140, y: 250     },   // slot 4 — ala vermelho
  { x: W / 2,       y: 95      },   // slot 5 — goleiro vermelho
];

const teamOfSlot = (slot) => (slot < TEAM_SIZE ? 0 : 1);

module.exports = {
  W, H, GOAL_W, GOAL_X0, GOAL_X1, PUCK_R, BOT_R,
  MATCH_MS, TICK_MS, FRICTION, BOT_SPEED,
  SLOT_COUNT, TEAM_SIZE, FORMATION, teamOfSlot,
  START_COUNTDOWN_MS, RESUME_COUNTDOWN_MS, GOAL_PAUSE_MS,
};
