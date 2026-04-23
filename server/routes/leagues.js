import { Router } from 'express';
import * as db from '../db.js';
import { requireAuth, requireRole } from '../auth.js';
import { initializeDraft } from '../draft.js';

const router = Router();
const isMod = requireRole('moderator','auctioneer');

// GET /api/leagues
router.get('/', requireAuth, (req, res) => {
  res.json(db.listLeagues());
});

// POST /api/leagues
router.post('/', requireAuth, isMod, (req, res) => {
  const { name, season, roster_size, timer_seconds } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const league = db.createLeague({ name, season, roster_size, timer_seconds });
  res.status(201).json(league);
});

// GET /api/leagues/:id
router.get('/:id', (req, res) => {
  const league = db.getLeague(req.params.id);
  if (!league) return res.status(404).json({ error: 'Not found' });
  res.json(league);
});

// PATCH /api/leagues/:id
router.patch('/:id', requireAuth, isMod, (req, res) => {
  const league = db.updateLeague(req.params.id, req.body);
  res.json(league);
});

// POST /api/leagues/:id/init-draft
router.post('/:id/init-draft', requireAuth, isMod, (req, res) => {
  try {
    const state = initializeDraft(req.params.id);
    res.json(state);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// GET /api/leagues/:id/users
router.get('/:id/users', requireAuth, isMod, (req, res) => {
  res.json(db.listUsers(req.params.id));
});

// POST /api/leagues/:id/users  — mod creates accounts for other roles
router.post('/:id/users', requireAuth, isMod, async (req, res) => {
  const { username, password, role, team_id } = req.body;
  if (!username || !password || !role) return res.status(400).json({ error: 'username, password, role required' });

  const bcrypt = await import('bcryptjs');
  const existing = db.getUserByUsername(username.trim().toLowerCase());
  if (existing) return res.status(409).json({ error: 'Username taken' });

  const hash = await bcrypt.default.hash(password, 10);
  const user = db.createUser({
    username: username.trim().toLowerCase(),
    password_hash: hash,
    role,
    league_id: req.params.id,
    team_id: team_id || null,
  });
  const { password_hash: _, ...safe } = user;
  res.status(201).json(safe);
});

export default router;
