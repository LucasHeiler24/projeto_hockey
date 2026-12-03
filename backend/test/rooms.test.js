'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

const { RoomManager, CODE_ALPHABET } = require('../game/RoomManager');
const { MATCH_MS } = require('../game/constants');

let nextId = 1;
function fakeClient() {
  const sent = [];
  return {
    id: String(nextId++),
    room: null,
    slot: null,
    sent,
    ws: { readyState: 1, send: (text) => sent.push(JSON.parse(text)) },
  };
}
const lastOf = (client, type) => [...client.sent].reverse().find(m => m.type === type);

test('cria salas com códigos únicos, curtos e sem caracteres ambíguos', () => {
  const rooms = new RoomManager();
  const codes = new Set();
  for (let i = 0; i < 200; i++) {
    const room = rooms.create();
    assert.match(room.code, /^[A-Z0-9]{5}$/);
    for (const ch of room.code) assert.ok(CODE_ALPHABET.includes(ch), `caractere ${ch}`);
    assert.ok(!/[01OIL]/.test(room.code));
    codes.add(room.code);
  }
  assert.equal(codes.size, 200);
  assert.equal(rooms.size, 200);
});

test('busca a sala sem diferenciar maiúsculas e ignorando espaços', () => {
  const rooms = new RoomManager();
  const room = rooms.create();
  assert.equal(rooms.get(` ${room.code.toLowerCase()} `), room);
  assert.equal(rooms.get('ZZZZZ9'), null);
  assert.equal(rooms.get(undefined), null);
});

test('respeita o limite de salas', () => {
  const rooms = new RoomManager({ maxRooms: 2 });
  assert.ok(rooms.create());
  assert.ok(rooms.create());
  assert.equal(rooms.create(), null);
});

test('quem cria é o anfitrião e o anfitrião passa adiante quando sai', () => {
  const rooms = new RoomManager();
  const room = rooms.create();
  const a = fakeClient(), b = fakeClient();
  room.addClient(a);
  room.addClient(b);

  assert.equal(room.hostId, a.id);
  assert.equal(lastOf(b, 'lobby').hostId, a.id);
  assert.equal(lastOf(b, 'lobby').players, 2);

  room.removeClient(a);
  assert.equal(room.hostId, b.id);
  assert.equal(lastOf(b, 'lobby').hostId, b.id);
});

test('a sala é removida quando o último jogador sai', () => {
  const rooms = new RoomManager();
  const room = rooms.create();
  const a = fakeClient();
  room.addClient(a);
  room.joinSlot(a, 0, 'Ana');
  assert.equal(room.startGame(a), null);
  assert.ok(room.loop, 'loop deveria estar rodando');

  room.removeClient(a);
  assert.equal(room.loop, null, 'loop deveria parar');
  assert.equal(rooms.get(room.code), null);
  assert.equal(rooms.size, 0);
});

test('mensagens de uma sala não chegam a outra', () => {
  const rooms = new RoomManager();
  const r1 = rooms.create(), r2 = rooms.create();
  const a = fakeClient(), b = fakeClient();
  r1.addClient(a);
  r2.addClient(b);
  const before = b.sent.length;

  r1.joinSlot(a, 0, 'Ana');
  assert.equal(b.sent.length, before);
  assert.equal(lastOf(a, 'lobby').code, r1.code);
  assert.equal(lastOf(b, 'lobby').code, r2.code);
});

test('formação de times: slot ocupado, troca de slot e saída liberam corretamente', () => {
  const room = new RoomManager().create();
  const a = fakeClient(), b = fakeClient();
  room.addClient(a);
  room.addClient(b);

  assert.equal(room.joinSlot(a, 0, 'Ana'), null);
  assert.deepEqual(lastOf(a, 'joined'), { type: 'joined', slot: 0, team: 0, name: 'Ana' });
  assert.equal(room.joinSlot(b, 0, 'Bia'), 'Slot ocupado.');
  assert.equal(room.joinSlot(b, 4, 'Bia'), null);
  assert.equal(lastOf(b, 'joined').team, 1);

  assert.equal(room.joinSlot(a, 1, 'Ana'), null);   // troca de slot
  const lobby = lastOf(b, 'lobby');
  assert.equal(lobby.slots[0].occupied, false);
  assert.equal(lobby.slots[1].name, 'Ana');
  assert.equal(lobby.slots[1].isHost, true);
  assert.equal(lobby.slots[4].isHost, false);

  room.removeClient(b);
  assert.equal(room.slots[4], null);
});

test('valida slot e nome', () => {
  const room = new RoomManager().create();
  const a = fakeClient();
  room.addClient(a);
  assert.equal(room.joinSlot(a, 6, 'x'), 'Slot inválido.');
  assert.equal(room.joinSlot(a, 'abc', 'x'), 'Slot inválido.');
  assert.equal(room.joinSlot(a, 2, { evil: true }), null);
  assert.equal(room.slots[2].name, '[object Object]');
  assert.equal(room.joinSlot(a, 2, '   '), null);
  assert.equal(room.slots[2].name, 'Piloto');
  assert.equal(room.joinSlot(a, 2, 'x'.repeat(50)), null);
  assert.equal(room.slots[2].name.length, 20);
});

test('só o anfitrião inicia a partida', () => {
  const room = new RoomManager().create();
  const host = fakeClient(), guest = fakeClient();
  room.addClient(host);
  room.addClient(guest);

  assert.equal(room.startGame(host), 'Nenhum jogador nos slots.');
  room.joinSlot(guest, 3, 'Gui');
  assert.equal(room.startGame(guest), 'Apenas o anfitrião pode iniciar a partida.');

  room.handle(guest, { type: 'start_game' });
  assert.equal(lastOf(guest, 'error').text, 'Apenas o anfitrião pode iniciar a partida.');

  assert.equal(room.startGame(host), null);
  assert.equal(room.gameState, 'countdown');
  assert.ok(lastOf(guest, 'start'));
  assert.equal(room.startGame(host), 'A partida já está em andamento.');
  room.stopLoop();
});

test('voltar ao lobby após a partida mantém os times', () => {
  const room = new RoomManager().create();
  const host = fakeClient(), guest = fakeClient();
  room.addClient(host);
  room.addClient(guest);
  room.joinSlot(host, 0, 'Ana');
  room.joinSlot(guest, 5, 'Gui');
  room.startGame(host);
  room.endGame();
  assert.equal(room.gameState, 'ended');
  assert.equal(room.loop, null);

  assert.equal(room.restart(guest), 'Apenas o anfitrião pode iniciar uma nova partida.');
  assert.equal(room.restart(host), null);
  assert.equal(room.gameState, 'lobby');
  assert.equal(room.slots[0].name, 'Ana');
  assert.equal(room.slots[5].name, 'Gui');
});

test('a contagem regressiva não consome o relógio e a morte súbita é jogável', () => {
  const room = new RoomManager().create();
  const host = fakeClient();
  room.addClient(host);
  room.joinSlot(host, 0, 'Ana');
  room.startGame(host);
  room.stopLoop();   // controlamos o tempo manualmente

  const t0 = room.countdownEnd;
  room.tick(t0);                      // fim da contagem
  assert.equal(room.gameState, 'playing');
  room.tick(t0 + 16);
  assert.equal(room.timeLeft, MATCH_MS - 16, 'só o tempo jogado sai do relógio');

  // força o fim do tempo empatado
  room.timeLeft = 1;
  room.world.puck.x = 100; room.world.puck.y = 400; room.world.puck.vx = 0; room.world.puck.vy = 0;
  room.tick(t0 + 40);
  assert.equal(room.goldenGoal, true);
  assert.equal(room.gameState, 'countdown');

  room.tick(room.countdownEnd);       // fim da contagem da morte súbita
  assert.equal(room.gameState, 'overtime');
  room.tick(room.countdownEnd + 16);
  assert.equal(room.gameState, 'overtime', 'não pode voltar a reiniciar a contagem em loop');
});

test('entrada de teclado é sanitizada e só vale durante a partida', () => {
  const room = new RoomManager().create();
  const host = fakeClient();
  room.addClient(host);
  room.joinSlot(host, 0, 'Ana');

  room.setInput(host, { up: true });
  assert.equal(room.world.inputs[0], null, 'no lobby não aceita input');

  room.startGame(host);
  room.stopLoop();
  room.setInput(host, { up: 1, left: 'x', hack: true });
  assert.deepEqual(room.world.inputs[0], { up: true, down: false, left: true, right: false });
});

test('gol no campo vermelho conta para o azul e a saída vai para o vermelho', () => {
  const room = new RoomManager().create();
  const host = fakeClient();
  room.addClient(host);
  room.joinSlot(host, 0, 'Ana');
  room.startGame(host);
  room.stopLoop();
  room.tick(room.countdownEnd);
  assert.equal(room.gameState, 'playing');

  Object.assign(room.world.puck, { x: 300, y: 5, vx: 0, vy: -10 });
  room.tick(room.countdownEnd + 16);

  assert.deepEqual(room.score, [1, 0]);
  assert.equal(lastOf(host, 'goal').scorer, 0);
  assert.equal(room.world.serveDir, -1, 'saída para o vermelho, que sofreu o gol');
});

test('gol no campo azul conta para o vermelho', () => {
  const room = new RoomManager().create();
  const host = fakeClient();
  room.addClient(host);
  room.joinSlot(host, 3, 'Rui');
  room.startGame(host);
  room.stopLoop();
  room.tick(room.countdownEnd);

  Object.assign(room.world.puck, { x: 300, y: 795, vx: 0, vy: 10 });
  room.tick(room.countdownEnd + 16);

  assert.deepEqual(room.score, [0, 1]);
  assert.equal(lastOf(host, 'goal').scorer, 1);
  assert.equal(room.world.serveDir, 1, 'saída para o azul, que sofreu o gol');
});

test('o servidor emite exatamente ~60 estados por segundo, sem acelerar', async () => {
  const room = new RoomManager().create();
  const host = fakeClient();
  room.addClient(host);
  room.joinSlot(host, 0, 'Ana');
  room.startGame(host);
  room.countdownEnd = Date.now();   // pula a contagem: queremos medir a partida

  const before = host.sent.filter(m => m.type === 'state').length;
  await new Promise(r => setTimeout(r, 2000));
  const states = host.sent.filter(m => m.type === 'state').length - before;
  room.stopLoop();

  // 2 s a 60 Hz = 120 estados. O loop antigo (setInterval) dava ~123.
  assert.ok(states >= 112 && states <= 121, `esperado ~120 estados em 2 s, veio ${states}`);
});

test('cada estado leva o carimbo de tempo e coordenadas arredondadas', () => {
  const room = new RoomManager().create();
  const host = fakeClient();
  room.addClient(host);
  room.joinSlot(host, 0, 'Ana');
  room.startGame(host);
  room.stopLoop();
  room.world.puck.x = 123.456789;

  const snap = room.stateSnapshot(1000);
  assert.equal(snap.t, 1000);
  assert.equal(snap.puck.x, 123.5);
  for (const b of snap.bots) assert.equal(b.x, Math.round(b.x * 10) / 10);
});

test('parar o loop dentro de um passo não agenda outro', async () => {
  const room = new RoomManager().create();
  const host = fakeClient();
  room.addClient(host);
  room.joinSlot(host, 0, 'Ana');
  room.startGame(host);
  room.endGame();
  const count = host.sent.length;
  await new Promise(r => setTimeout(r, 100));
  assert.equal(host.sent.length, count, 'nenhum estado depois do fim da partida');
  assert.equal(room.loop, null);
});
