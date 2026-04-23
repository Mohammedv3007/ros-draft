import jwt from 'jsonwebtoken';

export const JWT_SECRET = process.env.JWT_SECRET || 'ros-draft-dev-secret-change-in-prod';
const TOKEN_TTL = '7d';

export const signToken = (user) =>
  jwt.sign({ id: user.id, username: user.username, role: user.role, league_id: user.league_id, team_id: user.team_id }, JWT_SECRET, { expiresIn: TOKEN_TTL });

export const verifyToken = (token) => {
  try { return jwt.verify(token, JWT_SECRET); }
  catch { return null; }
};

// Express middleware — attaches req.user if valid token present
export const requireAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorised' });
  const user = verifyToken(header.slice(7));
  if (!user) return res.status(401).json({ error: 'Invalid token' });
  req.user = user;
  next();
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorised' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  next();
};
