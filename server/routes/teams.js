import { Router } from 'express';
import * as db from '../db.js';
import { requireAuth, requireRole } from '../auth.js';

const router = Router({ mergeParams: true });
const isMod = requireRole('moderator','auctioneer');

// GET /api/leagues/:leagueId/teams
router.get('/', (req, res) => {
  res.json(db.getTeams(req.params.leagueId));
});

// POST /api/leagues/:leagueId/teams
router.post('/', requireAuth, isMod, (req, res) => {
  const { name, short_name, color } = req.body;
  if (!name || !short_name) return res.status(400).json({ error: 'name and short_name required' });
  const team = db.createTeam({ league_id: req.params.leagueId, name, short_name, color });
  res.status(201).json(team);
});

// PATCH /api/leagues/:leagueId/teams/:teamId
router.patch('/:teamId', requireAuth, isMod, (req, res) => {
  const team = db.updateTeam(req.params.teamId, req.body);
  res.json(team);
});

// DELETE /api/leagues/:leagueId/teams/:teamId
router.delete('/:teamId', requireAuth, isMod, (req, res) => {
  db.deleteTeam(req.params.teamId);
  res.status(204).end();
});

// POST /api/leagues/:leagueId/teams/order  — set draft order
router.post('/order', requireAuth, isMod, (req, res) => {
  const { order } = req.body; // array of team IDs in desired draft order
  if (!Array.isArray(order)) return res.status(400).json({ error: 'order must be an array of team IDs' });
  db.setTeamOrders(req.params.leagueId, order);
  res.json(db.getTeams(req.params.leagueId));
});

export default router;
