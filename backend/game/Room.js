'use strict';
/**
 * Uma sala = um lobby + uma partida com estado totalmente isolado.
 *
 * Um "client" é qualquer objeto { id, ws, room, slot }, onde `ws` só precisa de
 * `readyState` e `send(text)`. Isso permite testar a sala sem rede.
 */
const C = require('./constants');
const physics = require('./physics');

const WS_OPEN = 1;
const ACTIVE_STATES = new Set(['playing', 'overtime', 'countdown']);
const MAX_CATCH_UP_STEPS = 5;   // se o processo travar, não tenta recuperar mais que isso de uma vez

const round1 = (v) => Math.round(v * 10) / 10;

class Room {
  /**
   * @param {string} code
   * @param {{ onEmpty?: (room: Room) => void }} [hooks]
   */
  constructor(code, hooks = {}) {
    this.code = code;
    this.onEmpty = hooks.onEmpty || null;

    this.clients = new Set();
    this.hostId = null;
    this.slots = new Array(C.SLOT_COUNT).fill(null);   // slot → { client, name }

    this.world = physics.createWorld();
    this.gameState = 'lobby';  // lobby | countdown | playing | overtime | goal_pause | ended
    this.score = [0, 0];
    this.timeLeft = C.MATCH_MS;
    this.goldenGoal = false;

    this.loop = null;          // timer do próximo passo
    this.running = false;
    this.nextStepAt = 0;       // relógio monotônico (performance.now) do próximo passo
    this.emitState = true;     // falso nos passos de recuperação: só o último estado vai para a rede
    this.lastTick = 0;
    this.goalPause = false;
    this.goalPauseEnd = 0;
    this.countdownActive = false;
    this.countdownEnd = 0;
  }

  // ─── Membros ────────────────────────────────────────────────────────────────
  addClient(client) {
    this.clients.add(client);
    client.room = this;
    client.slot = null;
    if (this.hostId === null) this.hostId = client.id;
    this.broadcastLobby();
  }

  removeClient(client) {
    if (!this.clients.delete(client)) return;
    this.releaseSlot(client);
    client.room = null;

    if (this.clients.size === 0) {
      this.stopLoop();
      if (this.onEmpty) this.onEmpty(this);
      return;
    }
    if (this.hostId === client.id) {
      this.hostId = this.clients.values().next().value.id;
    }
    this.broadcastLobby();
  }

  isHost(client) {
    return client.id === this.hostId;
  }

  releaseSlot(client) {
    for (let i = 0; i < this.slots.length; i++) {
      if (this.slots[i] && this.slots[i].client === client) {
        this.slots[i] = null;
        this.world.inputs[i] = null;
      }
    }
    client.slot = null;
  }

  // ─── Mensagens ──────────────────────────────────────────────────────────────
  send(client, obj) {
    if (client.ws.readyState === WS_OPEN) client.ws.send(JSON.stringify(obj));
  }

  broadcast(obj) {
    const text = JSON.stringify(obj);
    for (const c of this.clients) {
      if (c.ws.readyState === WS_OPEN) c.ws.send(text);
    }
  }

  lobbySnapshot() {
    return {
      type: 'lobby',
      code: this.code,
      hostId: this.hostId,
      gameState: this.gameState,
      players: this.clients.size,
      slots: this.slots.map((s, i) => ({
        slot: i,
        team: C.teamOfSlot(i),
        occupied: s !== null,
        name: s ? s.name : null,
        isHost: s ? s.client.id === this.hostId : false,
      })),
    };
  }

  broadcastLobby() {
    this.broadcast(this.lobbySnapshot());
  }

  broadcastState(now) {
    if (this.emitState) this.broadcast(this.stateSnapshot(now));
  }

  /** @param {number} [now] Date.now() do passo que gerou o estado */
  stateSnapshot(now = Date.now()) {
    const { puck, bots } = this.world;
    return {
      type: 'state',
      t: now,                  // carimbo usado pelo cliente para interpolar
      gameState: this.gameState,
      score: [...this.score],
      timeLeft: Math.max(0, Math.round(this.timeLeft)),
      goldenGoal: this.goldenGoal,
      puck: { x: round1(puck.x), y: round1(puck.y) },
      bots: bots.map(b => ({ id: b.id, team: b.team, x: round1(b.x), y: round1(b.y) })),
      countdown: this.countdownActive ? Math.max(0, this.countdownEnd - now) : 0,
    };
  }

  /** Despacha uma mensagem de um cliente desta sala. */
  handle(client, msg) {
    let error = null;
    switch (msg.type) {
      case 'join':       error = this.joinSlot(client, msg.slot, msg.name); break;
      case 'start_game': error = this.startGame(client); break;
      case 'input':      this.setInput(client, msg.keys); break;
      case 'restart':    error = this.restart(client); break;
      default: break;
    }
    if (error) this.send(client, { type: 'error', text: error });
  }

  // ─── Ações do lobby ─────────────────────────────────────────────────────────
  /** @returns {string|null} mensagem de erro ou null */
  joinSlot(client, rawSlot, rawName) {
    const slot = Number(rawSlot);
    if (!Number.isInteger(slot) || slot < 0 || slot >= C.SLOT_COUNT) return 'Slot inválido.';
    const current = this.slots[slot];
    if (current && current.client !== client) return 'Slot ocupado.';

    this.releaseSlot(client);
    const name = String(rawName ?? '').trim().slice(0, 20) || 'Piloto';
    this.slots[slot] = { client, name };
    client.slot = slot;

    this.send(client, { type: 'joined', slot, team: C.teamOfSlot(slot), name });
    this.broadcastLobby();
    return null;
  }

  startGame(client) {
    if (!this.isHost(client)) return 'Apenas o anfitrião pode iniciar a partida.';
    if (this.gameState !== 'lobby' && this.gameState !== 'ended') return 'A partida já está em andamento.';
    if (this.slots.every(s => s === null)) return 'Nenhum jogador nos slots.';

    const now = Date.now();
    this.score = [0, 0];
    this.timeLeft = C.MATCH_MS;
    this.goldenGoal = false;
    this.goalPause = false;
    physics.resetEntities(this.world, Math.random() < 0.5);
    this.world.inputs = new Array(C.SLOT_COUNT).fill(null);
    this.beginCountdown(now, C.START_COUNTDOWN_MS);
    this.lastTick = now;

    this.startLoop();
    this.broadcast({ type: 'start', score: [...this.score], timeLeft: this.timeLeft });
    return null;
  }

  setInput(client, keys) {
    if (client.slot === null || client.slot === undefined) return;
    if (!ACTIVE_STATES.has(this.gameState)) return;
    const k = keys || {};
    this.world.inputs[client.slot] = { up: !!k.up, down: !!k.down, left: !!k.left, right: !!k.right };
  }

  /** Volta para o lobby mantendo os times formados. */
  restart(client) {
    if (!this.isHost(client)) return 'Apenas o anfitrião pode iniciar uma nova partida.';
    if (this.gameState !== 'ended') return null;
    this.gameState = 'lobby';
    this.world.inputs = new Array(C.SLOT_COUNT).fill(null);
    this.broadcastLobby();
    return null;
  }

  // ─── Loop da partida ────────────────────────────────────────────────────────
  beginCountdown(now, ms) {
    this.countdownActive = true;
    this.countdownEnd = now + ms;
    this.gameState = 'countdown';
  }

  /**
   * Loop de passo fixo sem deriva: agenda cada passo pelo horário ideal
   * (nextStepAt += TICK_MS) em vez de "TICK_MS depois do anterior". Assim a
   * partida roda a exatamente 60 passos/s e não acelera nem desacelera
   * conforme a imprecisão do timer.
   */
  startLoop() {
    this.stopLoop();
    this.running = true;
    this.nextStepAt = performance.now();
    const step = () => {
      if (!this.running) return;
      const mono = performance.now();
      const wall = Date.now();
      const due = Math.min(MAX_CATCH_UP_STEPS, Math.floor((mono - this.nextStepAt) / C.TICK_MS) + 1);
      for (let k = 0; k < due; k++) {
        // horário ideal deste passo: estados igualmente espaçados mesmo com timer impreciso
        const stepWall = wall - (mono - this.nextStepAt);
        this.emitState = k === due - 1;
        this.tick(round1(stepWall));
        this.emitState = true;
        if (!this.running) return;          // a partida pode terminar dentro do tick
        this.nextStepAt += C.TICK_MS;
      }
      if (mono - this.nextStepAt > C.TICK_MS) this.nextStepAt = mono + C.TICK_MS;   // atraso grande: recomeça
      this.loop = setTimeout(step, Math.max(0, this.nextStepAt - performance.now()));
    };
    this.loop = setTimeout(step, 0);
  }

  stopLoop() {
    this.running = false;
    if (this.loop) { clearTimeout(this.loop); this.loop = null; }
  }

  tick(now = Date.now()) {
    if (this.countdownActive) {
      if (now >= this.countdownEnd) {
        this.countdownActive = false;
        physics.serve(this.world);
        this.gameState = this.goldenGoal ? 'overtime' : 'playing';
        this.lastTick = now;   // a contagem não consome o relógio da partida
      }
      this.broadcastState(now);
      return;
    }

    if (this.goalPause) {
      if (now >= this.goalPauseEnd) {
        this.goalPause = false;
        this.beginCountdown(now, C.RESUME_COUNTDOWN_MS);
      }
      this.broadcastState(now);
      return;
    }

    if (this.gameState !== 'playing' && this.gameState !== 'overtime') return;

    physics.physicsStep(this.world, i => this.slots[i] !== null);

    const scorer = physics.checkGoal(this.world.puck);
    if (scorer >= 0) {
      this.score[scorer]++;
      this.broadcast({ type: 'goal', scorer, score: [...this.score] });
      const decided = this.goldenGoal;
      // A saída de bola vai para quem sofreu o gol
      physics.resetEntities(this.world, scorer !== 0);
      if (decided) { this.endGame(); return; }
      this.goalPause = true;
      this.goalPauseEnd = now + C.GOAL_PAUSE_MS;
      this.gameState = 'goal_pause';
      this.broadcastState(now);
      return;
    }

    if (this.gameState === 'playing') {
      this.timeLeft -= now - this.lastTick;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        if (this.score[0] !== this.score[1]) { this.endGame(); return; }
        // Empate → morte súbita
        this.goldenGoal = true;
        physics.resetEntities(this.world, Math.random() < 0.5);
        this.broadcast({ type: 'overtime' });
        this.beginCountdown(now, C.RESUME_COUNTDOWN_MS);
      }
    }

    this.lastTick = now;
    this.broadcastState(now);
  }

  endGame() {
    this.gameState = 'ended';
    this.stopLoop();
    const [blue, red] = this.score;
    const winner = blue > red ? 0 : red > blue ? 1 : -1;
    this.broadcast({ type: 'ended', score: [...this.score], winner });
  }
}

module.exports = { Room };
