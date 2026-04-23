import { Router } from 'express';
import * as db from '../db.js';
import { requireAuth, requireRole } from '../auth.js';
import * as draft from '../draft.js';

const router = Router({ mergeParams: true });
const isMod = requireRole('moderator','auctioneer');

// GET /api/leagues/:leagueId/draft/state
router.get('/state', (req, res) => {
  const payload = draft.buildStatePayload(req.params.leagueId);
  if (!payload) return res.status(404).json({ error: 'Draft not found' });
  res.json(payload);
});

// POST /api/leagues/:leagueId/draft/order-draw  — randomise team order + broadcast reveal
router.post('/order-draw', requireAuth, isMod, (req, res) => {
  try {
    const teams = draft.randomiseOrder(req.params.leagueId);
    res.json(teams);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// POST /api/leagues/:leagueId/draft/set-order  — manually set order
router.post('/set-order', requireAuth, isMod, (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order)) return res.status(400).json({ error: 'order must be array of team IDs' });
  db.setTeamOrders(req.params.leagueId, order);
  res.json(db.getTeams(req.params.leagueId));
});

// POST /api/leagues/:leagueId/draft/start
router.post('/start', requireAuth, isMod, (req, res) => {
  try {
    draft.startDraft(req.params.leagueId);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// POST /api/leagues/:leagueId/draft/pick
router.post('/pick', requireAuth, (req, res) => {
  const { player_id } = req.body;
  if (!player_id) return res.status(400).json({ error: 'player_id required' });

  // Captains must be picking for their own team; mods can pick for any team
  const state = db.getDraftState(req.params.leagueId);
  if (!state) return res.status(404).json({ error: 'Draft not found' });

  const user = req.user;
  const isCaptain = user.role === 'captain';
  const teamId = isCaptain ? user.team_id : state.current_team_id;

  if (isCaptain && user.team_id !== state.current_team_id) {
    return res.status(403).json({ error: 'Not your turn' });
  }
  if (!teamId) return res.status(400).json({ error: 'No team on clock' });

  try {
    const pick = draft.makePick(req.params.leagueId, teamId, player_id);
    res.json(pick);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// POST /api/leagues/:leagueId/draft/pause
router.post('/pause', requireAuth, isMod, (req, res) => {
  try { draft.pauseDraft(req.params.leagueId); res.json({ ok: true }); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

// POST /api/leagues/:leagueId/draft/resume
router.post('/resume', requireAuth, isMod, (req, res) => {
  try { draft.resumeDraft(req.params.leagueId); res.json({ ok: true }); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

// POST /api/leagues/:leagueId/draft/undo
router.post('/undo', requireAuth, isMod, (req, res) => {
  try { const pick = draft.undoLastPick(req.params.leagueId); res.json(pick); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

// POST /api/leagues/:leagueId/draft/skip
router.post('/skip', requireAuth, isMod, (req, res) => {
  try { draft.skipTurn(req.params.leagueId); res.json({ ok: true }); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

// POST /api/leagues/:leagueId/draft/force-autopick
router.post('/force-autopick', requireAuth, isMod, (req, res) => {
  try { draft.forceAutoPick(req.params.leagueId); res.json({ ok: true }); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

// PATCH /api/leagues/:leagueId/draft/timer
router.patch('/timer', requireAuth, isMod, (req, res) => {
  const { seconds } = req.body;
  if (!seconds || seconds < 5 || seconds > 300) return res.status(400).json({ error: 'seconds must be 5–300' });
  try { draft.setTimer(req.params.leagueId, seconds); res.json({ ok: true }); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

// POST /api/leagues/:leagueId/draft/reset
router.post('/reset', requireAuth, isMod, (req, res) => {
  try { draft.resetDraft(req.params.leagueId); res.json({ ok: true }); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

export default router;
