/**
 * Draft state machine — all authoritative draft logic lives here.
 *
 * The state in SQLite is the source of truth. Every mutation goes through
 * this module, which also broadcasts updates via the Socket.IO io instance
 * (injected at startup via setIo).
 */

import * as db from './db.js';
import { timerManager } from './timer.js';

let io = null;
export const setIo = (instance) => { io = instance; };

// ─── Helpers ──────────────────────────────────────────────────────────────────

const broadcast = (leagueId, event, data) => {
  if (io) io.to(leagueId).emit(event, data);
};

/** Teams in snake order for a given round number (1-based). */
export function getPickOrder(teams, round) {
  const sorted = [...teams].sort((a, b) => a.draft_order - b.draft_order);
  return round % 2 === 1 ? sorted : sorted.reverse();
}

/** Compute how many icon rounds based on available icon players vs team count. */
function computeIconRounds(leagueId, teamCount) {
  const icons = db.getAvailablePlayers(leagueId, true);
  const total = icons.length;
  if (total >= teamCount * 2) return 2;
  if (total >= teamCount) return 1;
  return 0;
}

/** Generate next batch: take the first N available players (icon or regular). */
function generateBatch(leagueId, iconPhase, size) {
  const avail = db.getAvailablePlayers(leagueId, iconPhase);
  return avail.slice(0, size).map(p => p.id);
}

/** Build the full state payload sent to clients. */
export function buildStatePayload(leagueId) {
  const state = db.getDraftState(leagueId);
  if (!state) return null;
  const league = db.getLeague(leagueId);
  const teams = db.getTeams(leagueId);
  const picks = db.getPicks(leagueId);
  const batch = JSON.parse(state.batch_json || '[]');
  const batchPlayers = batch.map(id => db.getPlayer(id)).filter(Boolean);
  const available = db.getAvailablePlayers(leagueId, false);
  const timerRemaining = state.timer_expires_at
    ? Math.max(0, Math.round((state.timer_expires_at - Date.now()) / 1000))
    : state.paused_remaining ?? state.timer_seconds;

  return {
    league,
    teams,
    state: {
      ...state,
      batch_json: undefined,
      batch: batchPlayers,
    },
    picks,
    available: available.map(p => ({ id: p.id, name: p.name, position: p.position, is_icon: p.is_icon, image_url: p.image_url })),
    timerRemaining,
  };
}

// ─── Lifecycle ────────────────────────────────────────────────────────────────

/** Called after league + teams + players are set up. Creates initial draft_states row. */
export function initializeDraft(leagueId) {
  const league = db.getLeague(leagueId);
  const teams = db.getTeams(leagueId);
  if (!league || !teams.length) throw new Error('League or teams missing');

  const iconRoundsTotal = computeIconRounds(leagueId, teams.length);
  const existing = db.getDraftState(leagueId);
  if (existing && existing.status !== 'pending') {
    throw new Error('Draft already started');
  }

  db.createDraftState(leagueId, {
    status: 'pending',
    timer_seconds: league.timer_seconds,
    icon_rounds_total: iconRoundsTotal,
    icon_rounds_done: 0,
  });

  return db.getDraftState(leagueId);
}

/** Moderator triggers order reveal (randomises draft_order for teams). */
export function randomiseOrder(leagueId) {
  const teams = db.getTeams(leagueId);
  const shuffled = [...teams].sort(() => Math.random() - 0.5);
  db.setTeamOrders(leagueId, shuffled.map(t => t.id));
  const ordered = db.getTeams(leagueId);
  broadcast(leagueId, 'order_revealed', { teams: ordered });
  return ordered;
}

/** Start the draft — transitions from pending to icon or draft. */
export function startDraft(leagueId) {
  const state = db.getDraftState(leagueId);
  if (!state || !['pending','ordering'].includes(state.status)) {
    throw new Error('Draft is not in pending state');
  }

  const teams = db.getTeams(leagueId);
  if (teams.some(t => t.draft_order == null)) throw new Error('Draft order not set — run order draw first');

  const iconRoundsTotal = computeIconRounds(leagueId, teams.length);
  const isIconPhase = iconRoundsTotal > 0;
  const firstRound = 1;
  const pickOrder = getPickOrder(teams, firstRound);
  const firstTeam = pickOrder[0];
  const batch = generateBatch(leagueId, isIconPhase, teams.length);

  if (!batch.length) throw new Error('No players available to draft');

  const timerSecs = state.timer_seconds;
  const expiresAt = Date.now() + timerSecs * 1000;

  db.updateDraftState(leagueId, {
    status: isIconPhase ? 'icon' : 'draft',
    current_round: firstRound,
    current_pick_in_round: 1,
    overall_pick: 0,
    direction: 'forward',
    current_team_id: firstTeam.id,
    timer_expires_at: expiresAt,
    paused_remaining: null,
    batch_json: JSON.stringify(batch),
    icon_rounds_total: iconRoundsTotal,
    icon_rounds_done: 0,
  });

  timerManager.start(leagueId, timerSecs, () => triggerAutoPick(leagueId));
  broadcast(leagueId, 'draft_state', buildStatePayload(leagueId));
}

// ─── Picks ────────────────────────────────────────────────────────────────────

/** A captain makes a manual pick. Returns the pick record. */
export function makePick(leagueId, teamId, playerId, isAuto = false) {
  const state = db.getDraftState(leagueId);
  if (!state) throw new Error('Draft not initialised');
  if (!['icon','draft'].includes(state.status)) throw new Error('Draft is not active');
  if (state.current_team_id !== teamId) throw new Error('Not your turn');

  const batch = JSON.parse(state.batch_json || '[]');
  if (!batch.includes(playerId)) throw new Error('Player not in current batch');

  const player = db.getPlayer(playerId);
  if (!player) throw new Error('Player not found');

  const teams = db.getTeams(leagueId);
  const pickOrder = getPickOrder(teams, state.current_round);
  const curIdx = pickOrder.findIndex(t => t.id === teamId);
  const overall = state.overall_pick + 1;

  const pick = {
    id: db.newId(),
    league_id: leagueId,
    team_id: teamId,
    player_id: playerId,
    round: state.current_round,
    pick_in_round: state.current_pick_in_round,
    overall_pick: overall,
    is_icon: state.status === 'icon' ? 1 : 0,
    is_auto: isAuto ? 1 : 0,
    picked_at: Date.now(),
  };
  db.insertPick(pick);

  // Stop timer
  timerManager.stop(leagueId);

  // Remove picked player from batch
  const newBatch = batch.filter(id => id !== playerId);

  broadcast(leagueId, 'pick_made', {
    pick,
    player,
    team: teams.find(t => t.id === teamId),
  });

  // Advance state
  advanceState(leagueId, state, pickOrder, curIdx, newBatch, overall);

  return pick;
}

/** Auto-pick: pick a random player from current batch. */
export function triggerAutoPick(leagueId) {
  const state = db.getDraftState(leagueId);
  if (!state || !['icon','draft'].includes(state.status)) return;

  const batch = JSON.parse(state.batch_json || '[]');
  if (!batch.length) return;

  const playerId = batch[Math.floor(Math.random() * batch.length)];
  broadcast(leagueId, 'autopick_start', {
    playerId,
    batch,
    teamId: state.current_team_id,
  });

  // Short delay for animation, then commit
  setTimeout(() => {
    try { makePick(leagueId, state.current_team_id, playerId, true); }
    catch (e) { console.error('Auto-pick error:', e.message); }
  }, 2000);
}

function advanceState(leagueId, state, pickOrder, curIdx, remainingBatch, overall) {
  const teams = db.getTeams(leagueId);
  const league = db.getLeague(leagueId);
  const nextIdx = curIdx + 1;

  if (nextIdx < pickOrder.length) {
    // Next team within the same round
    const nextTeam = pickOrder[nextIdx];
    const expiresAt = Date.now() + state.timer_seconds * 1000;
    db.updateDraftState(leagueId, {
      overall_pick: overall,
      current_pick_in_round: state.current_pick_in_round + 1,
      current_team_id: nextTeam.id,
      batch_json: JSON.stringify(remainingBatch),
      timer_expires_at: expiresAt,
      paused_remaining: null,
    });
    timerManager.start(leagueId, state.timer_seconds, () => triggerAutoPick(leagueId));
  } else {
    // End of round — advance round
    advanceRound(leagueId, state, overall, league, teams);
  }

  broadcast(leagueId, 'draft_state', buildStatePayload(leagueId));
}

function advanceRound(leagueId, state, overall, league, teams) {
  const nextRound = state.current_round + 1;
  const isIconPhase = state.status === 'icon';

  // Check if icon phase is done
  let iconRoundsDone = state.icon_rounds_done;
  let newStatus = state.status;

  if (isIconPhase) {
    iconRoundsDone += 1;
    if (iconRoundsDone >= state.icon_rounds_total) {
      newStatus = 'draft';
    }
  }

  // Check if entire draft is complete
  const totalSlots = teams.length * league.roster_size;
  if (overall >= totalSlots) {
    db.updateDraftState(leagueId, { status: 'complete', overall_pick: overall, timer_expires_at: null });
    broadcast(leagueId, 'draft_complete', buildStatePayload(leagueId));
    return;
  }

  const newIconPhase = newStatus === 'icon';
  const newBatch = generateBatch(leagueId, newIconPhase, teams.length);

  if (!newBatch.length) {
    // No more players of the required type — switch to draft if we were in icon
    newStatus = 'draft';
    const fallbackBatch = generateBatch(leagueId, false, teams.length);
    if (!fallbackBatch.length) {
      db.updateDraftState(leagueId, { status: 'complete', overall_pick: overall, timer_expires_at: null });
      broadcast(leagueId, 'draft_complete', buildStatePayload(leagueId));
      return;
    }
    startNewRound(leagueId, state, nextRound, overall, teams, fallbackBatch, newStatus, iconRoundsDone);
    return;
  }

  startNewRound(leagueId, state, nextRound, overall, teams, newBatch, newStatus, iconRoundsDone);
}

function startNewRound(leagueId, state, round, overall, teams, batch, status, iconRoundsDone) {
  const newDirection = round % 2 === 1 ? 'forward' : 'reverse';
  const pickOrder = getPickOrder(teams, round);
  const firstTeam = pickOrder[0];
  const expiresAt = Date.now() + state.timer_seconds * 1000;

  db.updateDraftState(leagueId, {
    status,
    current_round: round,
    current_pick_in_round: 1,
    overall_pick: overall,
    direction: newDirection,
    current_team_id: firstTeam.id,
    batch_json: JSON.stringify(batch),
    timer_expires_at: expiresAt,
    paused_remaining: null,
    icon_rounds_done: iconRoundsDone,
  });

  timerManager.start(leagueId, state.timer_seconds, () => triggerAutoPick(leagueId));
}

// ─── Moderator Controls ───────────────────────────────────────────────────────

export function pauseDraft(leagueId) {
  const state = db.getDraftState(leagueId);
  if (!['icon','draft'].includes(state?.status)) throw new Error('Draft not active');

  timerManager.stop(leagueId);
  const remaining = state.timer_expires_at
    ? Math.max(0, Math.round((state.timer_expires_at - Date.now()) / 1000))
    : state.timer_seconds;

  db.updateDraftState(leagueId, { status: 'paused', timer_expires_at: null, paused_remaining: remaining });
  broadcast(leagueId, 'draft_state', buildStatePayload(leagueId));
}

export function resumeDraft(leagueId) {
  const state = db.getDraftState(leagueId);
  if (state?.status !== 'paused') throw new Error('Draft is not paused');

  const remaining = state.paused_remaining ?? state.timer_seconds;
  const picks = db.getPicks(leagueId);

  // Determine actual current status (icon or draft) from pick count
  const iconRoundsDone = state.icon_rounds_done;
  const activeStatus = iconRoundsDone < state.icon_rounds_total ? 'icon' : 'draft';
  const expiresAt = Date.now() + remaining * 1000;

  db.updateDraftState(leagueId, { status: activeStatus, timer_expires_at: expiresAt, paused_remaining: null });
  timerManager.start(leagueId, remaining, () => triggerAutoPick(leagueId));
  broadcast(leagueId, 'draft_state', buildStatePayload(leagueId));
}

export function undoLastPick(leagueId) {
  const state = db.getDraftState(leagueId);
  if (!state || state.status === 'pending') throw new Error('No picks to undo');

  timerManager.stop(leagueId);
  const last = db.deleteLastPick(leagueId);
  if (!last) throw new Error('No picks to undo');

  // Recompute state from remaining picks
  const remaining = db.getPicks(leagueId);
  const teams = db.getTeams(leagueId);
  const league = db.getLeague(leagueId);
  const newOverall = remaining.length;

  // Re-derive round and pick_in_round from pick history
  let round = 1, pickInRound = 0;
  if (remaining.length > 0) {
    const p = remaining[remaining.length - 1];
    round = p.round;
    pickInRound = p.pick_in_round;
  }

  // Figure out whose turn it is next
  const iconRoundsDone = remaining.filter(p => p.is_icon).length > 0
    ? Math.ceil(remaining.filter(p => p.is_icon).length / teams.length)
    : 0;
  const isIconPhase = last.is_icon && iconRoundsDone < state.icon_rounds_total;
  const status = remaining.length === 0
    ? (state.icon_rounds_total > 0 ? 'icon' : 'draft')
    : (last.is_icon ? 'icon' : 'draft');

  const pickOrder = getPickOrder(teams, last.round);
  const lastTeamIdx = pickOrder.findIndex(t => t.id === last.team_id);
  const currentIdx = lastTeamIdx; // the team that just had their pick removed is next
  const currentTeam = pickOrder[currentIdx] || pickOrder[0];

  // Regenerate batch: the last-pick player + remaining batch players
  const currentBatch = JSON.parse(state.batch_json || '[]');
  const restoredBatch = currentBatch.includes(last.player_id) ? currentBatch : [last.player_id, ...currentBatch];
  const expiresAt = Date.now() + state.timer_seconds * 1000;

  db.updateDraftState(leagueId, {
    status,
    current_round: last.round,
    current_pick_in_round: last.pick_in_round,
    overall_pick: newOverall,
    current_team_id: currentTeam.id,
    batch_json: JSON.stringify(restoredBatch),
    timer_expires_at: expiresAt,
    paused_remaining: null,
    icon_rounds_done: iconRoundsDone,
  });

  timerManager.start(leagueId, state.timer_seconds, () => triggerAutoPick(leagueId));
  broadcast(leagueId, 'draft_state', buildStatePayload(leagueId));
  return last;
}

export function skipTurn(leagueId) {
  const state = db.getDraftState(leagueId);
  if (!['icon','draft'].includes(state?.status)) throw new Error('Draft not active');

  const teams = db.getTeams(leagueId);
  const pickOrder = getPickOrder(teams, state.current_round);
  const curIdx = pickOrder.findIndex(t => t.id === state.current_team_id);
  const batch = JSON.parse(state.batch_json || '[]');

  timerManager.stop(leagueId);
  advanceState(leagueId, state, pickOrder, curIdx, batch, state.overall_pick);
}

export function setTimer(leagueId, seconds) {
  const state = db.getDraftState(leagueId);
  if (!state) throw new Error('Draft not found');

  if (['icon','draft'].includes(state.status)) {
    timerManager.stop(leagueId);
    const expiresAt = Date.now() + seconds * 1000;
    db.updateDraftState(leagueId, { timer_seconds: seconds, timer_expires_at: expiresAt });
    timerManager.start(leagueId, seconds, () => triggerAutoPick(leagueId));
  } else {
    db.updateDraftState(leagueId, { timer_seconds: seconds });
  }
  broadcast(leagueId, 'draft_state', buildStatePayload(leagueId));
}

export function forceAutoPick(leagueId) {
  timerManager.stop(leagueId);
  triggerAutoPick(leagueId);
}

export function resetDraft(leagueId) {
  timerManager.stop(leagueId);
  const league = db.getLeague(leagueId);
  // Delete all picks
  db.default.prepare('DELETE FROM picks WHERE league_id=?').run(leagueId);
  // Reset draft state
  const teams = db.getTeams(leagueId);
  const iconRoundsTotal = computeIconRounds(leagueId, teams.length);
  db.updateDraftState(leagueId, {
    status: 'pending',
    current_round: 0,
    current_pick_in_round: 0,
    overall_pick: 0,
    direction: 'forward',
    current_team_id: null,
    timer_expires_at: null,
    paused_remaining: null,
    batch_json: '[]',
    icon_rounds_total: iconRoundsTotal,
    icon_rounds_done: 0,
  });
  broadcast(leagueId, 'draft_state', buildStatePayload(leagueId));
}
