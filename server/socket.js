import { verifyToken } from './auth.js';
import * as db from './db.js';
import { buildStatePayload } from './draft.js';
import { insertChatMessage } from './db.js';

export function setupSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (token) {
      const user = verifyToken(token);
      socket.user = user;
    }
    next(); // allow unauthenticated for public live board
  });

  io.on('connection', (socket) => {
    // Client joins a league room to receive draft updates
    socket.on('join_league', ({ leagueId }) => {
      if (!leagueId) return;
      socket.join(leagueId);
      // Send current state immediately on join
      const payload = buildStatePayload(leagueId);
      if (payload) socket.emit('draft_state', payload);
      const chat = db.getChatHistory(leagueId, 50);
      socket.emit('chat_history', chat);
    });

    socket.on('leave_league', ({ leagueId }) => {
      socket.leave(leagueId);
    });

    // Chat message
    socket.on('chat_message', ({ leagueId, message }) => {
      if (!socket.user) return; // must be logged in to chat
      if (!message?.trim() || !leagueId) return;
      if (message.length > 500) return;

      const msg = db.insertChatMessage({
        league_id: leagueId,
        user_id: socket.user.id,
        username: socket.user.username,
        role: socket.user.role,
        message: message.trim(),
      });

      io.to(leagueId).emit('chat_message', msg);
    });

    socket.on('disconnect', () => {});
  });
}
