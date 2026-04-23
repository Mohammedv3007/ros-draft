/**
 * Server-side pick timer manager.
 *
 * Each league has at most one active timer. We use setInterval at 1 Hz to
 * broadcast remaining seconds, plus a one-shot setTimeout that fires the
 * auto-pick callback. Both are cleared together on stop/reset.
 */

import { buildStatePayload } from './draft.js';

let io = null;
export const setIo = (instance) => { io = instance; };

const timers = new Map(); // leagueId → { tick, expire }

export const timerManager = {
  start(leagueId, seconds, onExpire) {
    this.stop(leagueId);

    const tick = setInterval(() => {
      if (!io) return;
      const state = buildStatePayload(leagueId);
      if (!state) return;
      io.to(leagueId).emit('timer', { remaining: state.timerRemaining, leagueId });
    }, 1000);

    const expire = setTimeout(() => {
      this.stop(leagueId);
      onExpire();
    }, seconds * 1000 + 200); // +200ms grace for client animation

    timers.set(leagueId, { tick, expire });
  },

  stop(leagueId) {
    const t = timers.get(leagueId);
    if (!t) return;
    clearInterval(t.tick);
    clearTimeout(t.expire);
    timers.delete(leagueId);
  },

  stopAll() {
    for (const id of timers.keys()) this.stop(id);
  },
};
