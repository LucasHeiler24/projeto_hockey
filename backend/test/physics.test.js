'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

const physics = require('../game/physics');
const { W, H, FORMATION, teamOfSlot } = require('../game/constants');

test('cada time defende o próprio gol: azul embaixo, vermelho em cima', () => {
  FORMATION.forEach((pos, slot) => {
    if (teamOfSlot(slot) === 0) assert.ok(pos.y > H / 2, `slot azul ${slot} deveria estar embaixo`);
    else assert.ok(pos.y < H / 2, `slot vermelho ${slot} deveria estar em cima`);
  });
});

test('disco no gol de cima é ponto do azul', () => {
  assert.equal(physics.checkGoal({ x: W / 2, y: 1 }), 0);
});

test('disco no gol de baixo é ponto do vermelho', () => {
  assert.equal(physics.checkGoal({ x: W / 2, y: H - 1 }), 1);
});

test('disco fora da boca do gol não é gol', () => {
  assert.equal(physics.checkGoal({ x: 50, y: 1 }), -1);
  assert.equal(physics.checkGoal({ x: W - 50, y: H - 1 }), -1);
  assert.equal(physics.checkGoal({ x: W / 2, y: H / 2 }), -1);
});

test('saída de bola vai na direção de quem sofreu o gol', () => {
  const world = physics.createWorld();
  physics.resetEntities(world, true);    // saída para o azul
  physics.serve(world);
  assert.ok(world.puck.vy > 0, 'deveria descer para o campo azul');

  physics.resetEntities(world, false);   // saída para o vermelho
  physics.serve(world);
  assert.ok(world.puck.vy < 0, 'deveria subir para o campo vermelho');
});
