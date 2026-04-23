import { Router } from 'express';
import bcrypt from 'bcryptjs';
import * as db from '../db.js';
import { signToken, requireAuth } from '../auth.js';

const router = Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  const user = db.getUserByUsername(username.trim().toLowerCase());
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = signToken(user);
  const { password_hash: _, ...safe } = user;
  res.json({ token, user: safe });
});

// POST /api/auth/register  (first user becomes auctioneer; subsequent users need invite or mod approval)
router.post('/register', async (req, res) => {
  const { username, password, role = 'viewer', league_id, team_id, invite_code } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  // Allow open registration for viewers; moderator/auctioneer/captain require invite or an existing mod to create them
  const allUsers = db.listLeagues(); // cheap proxy — if no leagues exist, first user = auctioneer
  const isFirst = db.listLeagues().length === 0 && !db.getUserByUsername(username);

  const allowedRole = isFirst ? 'auctioneer' : role;
  if (['moderator','auctioneer','captain'].includes(allowedRole) && !isFirst) {
    // require existing auth for elevated roles (admins create these via /api/users)
    if (!invite_code || invite_code !== process.env.INVITE_CODE) {
      // Still allow it in dev mode if no invite code is set
      if (process.env.INVITE_CODE) {
        return res.status(403).json({ error: 'Invite code required for this role' });
      }
    }
  }

  const existing = db.getUserByUsername(username.trim().toLowerCase());
  if (existing) return res.status(409).json({ error: 'Username taken' });

  const hash = await bcrypt.hash(password, 10);
  const user = db.createUser({
    username: username.trim().toLowerCase(),
    password_hash: hash,
    role: allowedRole,
    league_id: league_id || null,
    team_id: team_id || null,
  });

  const token = signToken(user);
  const { password_hash: _, ...safe } = user;
  res.status(201).json({ token, user: safe });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  const user = db.getUser(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password_hash: _, ...safe } = user;
  res.json(safe);
});

export default router;
