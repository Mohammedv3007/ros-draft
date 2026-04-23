import { Router } from 'express';
import { parse } from 'csv-parse/sync';
import * as db from '../db.js';
import { requireAuth, requireRole } from '../auth.js';

const router = Router({ mergeParams: true });
const isMod = requireRole('moderator','auctioneer');

// GET /api/leagues/:leagueId/players
router.get('/', (req, res) => {
  res.json(db.listPlayers(req.params.leagueId));
});

// POST /api/leagues/:leagueId/players
router.post('/', requireAuth, isMod, (req, res) => {
  const { name, position, is_icon, image_url } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const player = db.createPlayer({ league_id: req.params.leagueId, name, position, is_icon, image_url });
  res.status(201).json(player);
});

// PATCH /api/leagues/:leagueId/players/:playerId
router.patch('/:playerId', requireAuth, isMod, (req, res) => {
  const player = db.updatePlayer(req.params.playerId, req.body);
  res.json(player);
});

// DELETE /api/leagues/:leagueId/players/:playerId
router.delete('/:playerId', requireAuth, isMod, (req, res) => {
  db.deletePlayer(req.params.playerId);
  res.status(204).end();
});

// POST /api/leagues/:leagueId/players/import  — CSV upload (raw text body)
// CSV columns: name, position, is_icon (1/0 or true/false), image_url (optional)
router.post('/import', requireAuth, isMod, (req, res) => {
  let csvText = '';
  if (typeof req.body === 'string') {
    csvText = req.body;
  } else if (req.body?.csv) {
    csvText = req.body.csv;
  } else {
    return res.status(400).json({ error: 'Send CSV as text/plain body or JSON { csv: "..." }' });
  }

  let rows;
  try {
    rows = parse(csvText, { columns: true, skip_empty_lines: true, trim: true });
  } catch (e) {
    return res.status(400).json({ error: 'CSV parse error: ' + e.message });
  }

  const players = rows.map(r => ({
    name: r.name || r.Name || '',
    position: r.position || r.Position || '',
    is_icon: ['1','true','yes','icon'].includes(String(r.is_icon || r.icon || '').toLowerCase()) ? 1 : 0,
    image_url: r.image_url || r.image || '',
  })).filter(p => p.name);

  if (!players.length) return res.status(400).json({ error: 'No valid players found in CSV' });

  db.upsertPlayers(req.params.leagueId, players);
  res.json({ imported: players.length });
});

export default router;
