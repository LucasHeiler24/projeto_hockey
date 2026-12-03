'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

const { createSnapshotBuffer, createSmoother } = require('../../public/netcode.js');

const FIELD = { W: 600, H: 800, PUCK_R: 16, BOT_R: 34 };
const TICK = 1000 / 60;

/** Estado com o disco andando 5 px por tick para a direita. */
function snap(t, x, y = 400) {
  return {
    type: 'state', t, gameState: 'playing',
    puck: { x, y },
    bots: [{ id: 0, team: 0, x: x / 2, y: 600 }],
  };
}

/** Empurra `count` estados regulares, cada um chegando `latency` ms depois de gerado. */
function feed(buf, { from = 0, count, latency = 100, step = 5, x0 = 100 }) {
  for (let k = 0; k < count; k++) {
    const t = 1000 + (from + k) * TICK;
    buf.push(snap(t, x0 + (from + k) * step), t + latency);
  }
}

test('interpola entre os dois estados em volta do instante desenhado', () => {
  const buf = createSnapshotBuffer({ minDelay: 50, maxDelay: 50 });
  buf.setField(FIELD);
  feed(buf, { count: 20 });
  const lastT = 1000 + 19 * TICK;
  // agora = chegada do último; desenhamos 50 ms antes do último carimbo
  const s = buf.sample(lastT + 100);
  const expectedX = 100 + ((lastT - 50 - 1000) / TICK) * 5;
  assert.equal(s.extrapolated, false);
  assert.ok(Math.abs(s.puck.x - expectedX) < 0.01, `x=${s.puck.x} esperado ${expectedX}`);
});

test('durante uma pausa da rede continua o movimento pela última velocidade', () => {
  const buf = createSnapshotBuffer({ minDelay: 50, maxDelay: 50, maxExtrapolation: 200 });
  buf.setField(FIELD);
  feed(buf, { count: 20 });
  const lastT = 1000 + 19 * TICK;
  const lastX = 100 + 19 * 5;
  const pxPerMs = 5 / TICK;

  // 150 ms sem mensagens novas: renderT = lastT + 100 → 100 ms além do último estado
  const s = buf.sample(lastT + 100 + 150);
  assert.equal(s.extrapolated, true);
  assert.ok(Math.abs(s.puck.x - (lastX + 100 * pxPerMs)) < 0.01);
});

test('a extrapolação tem limite', () => {
  const buf = createSnapshotBuffer({ minDelay: 50, maxDelay: 50, maxExtrapolation: 200 });
  buf.setField(FIELD);
  feed(buf, { count: 20, step: 1 });
  const lastT = 1000 + 19 * TICK;
  const lastX = 100 + 19;
  const far = buf.sample(lastT + 100 + 5000);
  assert.ok(Math.abs(far.puck.x - (lastX + 200 / TICK)) < 0.01, `x=${far.puck.x}`);
});

test('não extrapola para fora do campo', () => {
  const buf = createSnapshotBuffer({ minDelay: 50, maxDelay: 50 });
  buf.setField(FIELD);
  feed(buf, { count: 20, step: 14, x0: 300 });   // disco rápido rumo à parede direita
  const s = buf.sample(1000 + 19 * TICK + 100 + 400);
  assert.ok(s.puck.x <= FIELD.W - FIELD.PUCK_R, `x=${s.puck.x}`);
});

test('reposição após gol não é interpolada nem extrapolada', () => {
  const buf = createSnapshotBuffer({ minDelay: 50, maxDelay: 50 });
  buf.setField(FIELD);
  const t0 = 1000;
  buf.push(snap(t0, 300, 10), t0 + 100);              // disco no gol
  buf.push(snap(t0 + TICK, 300, 400), t0 + TICK + 100); // reposto no centro
  const mid = buf.sample(t0 + 100 + 50 + TICK / 2);
  assert.equal(mid.puck.y, 400);
  const after = buf.sample(t0 + TICK + 100 + 50 + 100);
  assert.equal(after.puck.y, 400);
});

test('o atraso de interpolação cresce com pausas e respeita os limites', () => {
  const buf = createSnapshotBuffer({ minDelay: 50, maxDelay: 100 });
  feed(buf, { count: 180, latency: 100 });
  assert.ok(Math.abs(buf.delay - 50) < 1, `rede estável deveria ficar no mínimo: ${buf.delay}`);

  // várias pausas de ~200 ms: mensagens chegam em rajada atrasadas
  for (let burst = 0; burst < 10; burst++) {
    const base = 180 + burst * 30;
    for (let k = 0; k < 30; k++) {
      const t = 1000 + (base + k) * TICK;
      const stall = k < 12 ? 200 - k * TICK : 0;
      buf.push(snap(t, 100 + (base + k) * 5), t + 100 + stall);
    }
  }
  assert.ok(buf.delay > 60, `deveria aumentar: ${buf.delay}`);
  assert.ok(buf.delay <= 100, `não passa do teto: ${buf.delay}`);
});

test('mensagens sem carimbo (servidor antigo) ainda são desenhadas', () => {
  const buf = createSnapshotBuffer();
  buf.push({ type: 'state', puck: { x: 1, y: 2 }, bots: [] }, 0);
  assert.deepEqual(buf.sample(10).puck, { x: 1, y: 2 });
});

test('a suavização só atua depois de extrapolar', () => {
  const sm = createSmoother({ smoothing: 0.5, correctionMs: 150 });
  const st = (x, extrapolated = false) => ({ extrapolated, puck: { x, y: 0 }, bots: [{ id: 0, x, y: 0 }] });

  assert.equal(sm.apply(st(10), 0).puck.x, 10);
  assert.equal(sm.apply(st(20), 16).puck.x, 20, 'sem extrapolação passa direto');

  assert.equal(sm.apply(st(30, true), 32).puck.x, 25, 'corrige metade do erro');
  assert.equal(sm.apply(st(30), 48).puck.x, 27.5);
  assert.equal(sm.apply(st(30), 48 + 200).puck.x, 30, 'fora da janela volta a passar direto');
});

test('a suavização não segura saltos grandes', () => {
  const sm = createSmoother({ smoothing: 0.5 });
  sm.apply({ extrapolated: true, puck: { x: 300, y: 10 }, bots: [] }, 0);
  const s = sm.apply({ extrapolated: false, puck: { x: 300, y: 400 }, bots: [] }, 16);
  assert.equal(s.puck.y, 400);
});
