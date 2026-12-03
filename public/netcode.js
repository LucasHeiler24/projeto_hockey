/**
 * Netcode do cliente: buffer de estados, interpolação, extrapolação e correção suave.
 *
 * Não depende de DOM: roda no navegador (window.HockeyNet) e no Node (testes).
 *
 * Por que existe: o WebSocket usa TCP. Quando um pacote se perde no caminho até o
 * servidor (~170 ms de ping), todas as mensagens seguintes ficam paradas até o
 * reenvio e a tela congelaria por ~200 ms. Aqui:
 *  - interpolamos um pouco no passado (atraso adaptativo) para absorver variação;
 *  - se os dados atrasarem além disso, extrapolamos pela última velocidade conhecida;
 *  - quando os dados voltam, a posição mostrada converge suavemente para a real.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HockeyNet = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BUFFER_DEFAULTS = {
    minDelay: 50,            // ms de atraso de interpolação no melhor caso
    maxDelay: 100,           // teto: acima disso o controle fica "pesado"; o resto é extrapolado
    maxExtrapolation: 200,   // ms máximos continuando o movimento sem dados novos
    snapDistance: 120,       // saltos maiores (reposição após gol) não são interpolados
    jitterWindow: 180,       // ~3 s de mensagens para medir o atraso recente
    delayEase: 0.05,         // quão rápido o atraso acompanha o alvo
    maxSnapshots: 120,
  };

  const SMOOTHER_DEFAULTS = {
    correctionMs: 150,       // janela de correção suave depois de extrapolar
    smoothing: 0.35,         // fração do erro corrigida por quadro
    snapDistance: 120,
  };

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function percentile(values, q) {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
  }

  function isJump(a, b, snap) {
    return Math.abs(b.x - a.x) > snap || Math.abs(b.y - a.y) > snap;
  }

  function createSnapshotBuffer(options = {}) {
    const o = { ...BUFFER_DEFAULTS, ...options };
    const snapshots = [];
    const lateness = [];
    let clockOffset = null;     // relógio local − carimbo do servidor (melhor caso)
    let delay = o.minDelay;
    let field = null;           // { W, H, PUCK_R, BOT_R } para não extrapolar para fora do campo

    function reset() {
      snapshots.length = 0;
    }

    function setField(f) {
      field = f;
    }

    function push(msg, recv) {
      if (typeof msg.t === 'number') {
        const off = recv - msg.t;
        if (clockOffset === null || off < clockOffset) clockOffset = off;
        else clockOffset += (off - clockOffset) * 0.02;   // acompanha deriva de relógio devagar

        lateness.push(off - clockOffset);
        if (lateness.length > o.jitterWindow) lateness.shift();
        const target = clamp(percentile(lateness, 0.95) + 16, o.minDelay, o.maxDelay);
        delay += (target - delay) * o.delayEase;
      }
      snapshots.push(msg);
      if (snapshots.length > o.maxSnapshots) snapshots.splice(0, snapshots.length - o.maxSnapshots);
    }

    function keepInside(p, r) {
      if (!field) return p;
      return { x: clamp(p.x, r, field.W - r), y: clamp(p.y, r, field.H - r) };
    }

    function lerpPoint(a, b, f) {
      if (isJump(a, b, o.snapDistance)) return { x: b.x, y: b.y };
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    }

    function projectPoint(a, b, span, dt, r) {
      if (isJump(a, b, o.snapDistance)) return { x: b.x, y: b.y };
      return keepInside({ x: b.x + (b.x - a.x) / span * dt, y: b.y + (b.y - a.y) / span * dt }, r);
    }

    function blend(a, b, f) {
      return {
        ...b,
        extrapolated: false,
        puck: lerpPoint(a.puck, b.puck, f),
        bots: b.bots.map((bot, k) => (a.bots[k] ? { ...bot, ...lerpPoint(a.bots[k], bot, f) } : bot)),
      };
    }

    function project(a, b, dt) {
      const span = Math.max(1, b.t - a.t);
      const puckR = field ? field.PUCK_R : 0;
      const botR = field ? field.BOT_R : 0;
      return {
        ...b,
        extrapolated: dt > 0,
        puck: projectPoint(a.puck, b.puck, span, dt, puckR),
        bots: b.bots.map((bot, k) => (a.bots[k] ? { ...bot, ...projectPoint(a.bots[k], bot, span, dt, botR) } : bot)),
      };
    }

    /** Estado a desenhar no instante local `now` (performance.now()). */
    function sample(now) {
      const n = snapshots.length;
      if (n === 0) return null;
      const latest = snapshots[n - 1];
      if (clockOffset === null || n === 1 || typeof latest.t !== 'number') return latest;

      const renderT = now - clockOffset - delay;

      if (renderT >= latest.t) {
        const dt = Math.min(renderT - latest.t, o.maxExtrapolation);
        return project(snapshots[n - 2], latest, dt);
      }

      let i = n - 1;
      while (i > 0 && snapshots[i - 1].t > renderT) i--;
      if (i === 0) return snapshots[0];

      const a = snapshots[i - 1];
      const b = snapshots[i];
      if (i > 2) snapshots.splice(0, i - 2);   // descarta o que já passou
      return blend(a, b, clamp((renderT - a.t) / Math.max(1, b.t - a.t), 0, 1));
    }

    return {
      push, sample, reset, setField,
      get delay() { return delay; },
      get size() { return snapshots.length; },
    };
  }

  /**
   * Suaviza só as correções: fora da janela após uma extrapolação, as posições passam
   * direto (sem atraso extra). Depois de extrapolar, a posição mostrada converge para a
   * real em poucos quadros em vez de pular.
   */
  function createSmoother(options = {}) {
    const o = { ...SMOOTHER_DEFAULTS, ...options };
    const shown = new Map();
    let lastExtrapolationAt = -Infinity;

    function reset() {
      shown.clear();
      lastExtrapolationAt = -Infinity;
    }

    function follow(key, target, correcting) {
      const prev = shown.get(key);
      let p = target;
      if (correcting && prev) {
        const dx = target.x - prev.x;
        const dy = target.y - prev.y;
        const far = Math.abs(dx) > o.snapDistance || Math.abs(dy) > o.snapDistance;
        const close = Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5;
        if (!far && !close) p = { x: prev.x + dx * o.smoothing, y: prev.y + dy * o.smoothing };
      }
      shown.set(key, { x: p.x, y: p.y });
      return p;
    }

    function apply(state, now) {
      if (!state || !state.puck) return state;
      if (state.extrapolated) lastExtrapolationAt = now;
      const correcting = now - lastExtrapolationAt <= o.correctionMs;
      return {
        ...state,
        puck: follow('puck', state.puck, correcting),
        bots: state.bots.map(bot => ({ ...bot, ...follow(bot.id, bot, correcting) })),
      };
    }

    return { apply, reset };
  }

  return { createSnapshotBuffer, createSmoother, percentile };
});
