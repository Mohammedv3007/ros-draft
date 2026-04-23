import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/auth.js';
import leagueRoutes from './routes/leagues.js';
import teamRoutes from './routes/teams.js';
import playerRoutes from './routes/players.js';
import draftRoutes from './routes/draft.js';
import chatRoutes from './routes/chat.js';
import { setupSocket } from './socket.js';
import { setIo as setDraftIo } from './draft.js';
import { setIo as setTimerIo } from './timer.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3001;
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: IS_PROD ? false : 'http://localhost:5173', credentials: true },
});

// Inject io into modules that need it
setDraftIo(io);
setTimerIo(io);

// Middleware
app.use(cors({ origin: IS_PROD ? false : 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.text({ type: 'text/plain', limit: '2mb' })); // for CSV upload

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/leagues', leagueRoutes);
app.use('/api/leagues/:leagueId/teams', teamRoutes);
app.use('/api/leagues/:leagueId/players', playerRoutes);
app.use('/api/leagues/:leagueId/draft', draftRoutes);
app.use('/api/leagues/:leagueId/chat', chatRoutes);

// Healthcheck
app.get('/api/health', (_req, res) => res.json({ ok: true, time: Date.now() }));

// Serve frontend in production
if (IS_PROD) {
  const DIST = join(__dirname, '..', 'dist');
  app.use(express.static(DIST));
  app.get('*', (_req, res) => res.sendFile(join(DIST, 'index.html')));
}

// Resume any in-progress timers on startup (handles server restart mid-draft)
import('./draft.js').then(({ buildStatePayload }) => {
  import('./db.js').then((db) => {
    const leagues = db.listLeagues();
    leagues.forEach(league => {
      const state = db.getDraftState(league.id);
      if (!state || !['icon','draft'].includes(state.status)) return;
      if (!state.timer_expires_at) return;

      const remaining = Math.max(0, Math.round((state.timer_expires_at - Date.now()) / 1000));
      if (remaining <= 0) {
        // Timer already expired — fire auto-pick now
        import('./draft.js').then(d => setTimeout(() => d.triggerAutoPick(league.id), 500));
      } else {
        import('./timer.js').then(({ timerManager }) => {
          import('./draft.js').then(d => {
            timerManager.start(league.id, remaining, () => d.triggerAutoPick(league.id));
          });
        });
      }
    });
  });
});

setupSocket(io);

httpServer.listen(PORT, () => {
  console.log(`ROS Draft server running on http://localhost:${PORT}`);
});
