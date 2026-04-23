import { Router } from 'express';
import * as db from '../db.js';
import { requireAuth, requireRole } from '../auth.js';

const router = Router({ mergeParams: true });

// GET /api/leagues/:leagueId/chat
router.get('/', (req, res) => {
  const limit = Math.min(200, parseInt(req.query.limit) || 100);
  res.json(db.getChatHistory(req.params.leagueId, limit));
});

// DELETE /api/leagues/:leagueId/chat/:messageId
router.delete('/:messageId', requireAuth, requireRole('moderator','auctioneer'), (req, res) => {
  db.deleteChatMessage(req.params.messageId);
  res.status(204).end();
});

export default router;
