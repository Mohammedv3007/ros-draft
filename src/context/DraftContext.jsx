import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { getSocket, apiGetDraftState } from '../api.js';
import { useAuth } from './AuthContext.jsx';

const DraftContext = createContext(null);

export function DraftProvider({ leagueId, children }) {
  const { token, user } = useAuth();
  const [draftData, setDraftData] = useState(null); // full payload from server
  const [timerRemaining, setTimerRemaining] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [autopickInfo, setAutopickInfo] = useState(null); // { playerId, batch, teamId }
  const socketRef = useRef(null);

  const refreshState = useCallback(async () => {
    if (!leagueId) return;
    try {
      const data = await apiGetDraftState(leagueId);
      setDraftData(data);
      setTimerRemaining(data.timerRemaining);
    } catch (e) {
      console.error('Draft state fetch failed:', e);
    }
  }, [leagueId]);

  useEffect(() => {
    if (!leagueId) return;

    const socket = getSocket(token);
    socketRef.current = socket;

    socket.emit('join_league', { leagueId });

    socket.on('draft_state', (data) => {
      setDraftData(data);
      setTimerRemaining(data.timerRemaining);
    });

    socket.on('timer', ({ remaining }) => {
      setTimerRemaining(remaining);
    });

    socket.on('pick_made', () => {
      setAutopickInfo(null);
    });

    socket.on('autopick_start', (info) => {
      setAutopickInfo(info);
    });

    socket.on('draft_complete', (data) => {
      setDraftData(data);
    });

    socket.on('order_revealed', ({ teams }) => {
      setDraftData(prev => prev ? { ...prev, teams } : prev);
    });

    socket.on('chat_history', (msgs) => {
      setChatMessages(msgs);
    });

    socket.on('chat_message', (msg) => {
      setChatMessages(prev => [...prev, msg]);
    });

    socket.on('connect', () => {
      socket.emit('join_league', { leagueId });
    });

    // Initial state fetch
    refreshState();

    return () => {
      socket.off('draft_state');
      socket.off('timer');
      socket.off('pick_made');
      socket.off('autopick_start');
      socket.off('draft_complete');
      socket.off('order_revealed');
      socket.off('chat_history');
      socket.off('chat_message');
      socket.off('connect');
      socket.emit('leave_league', { leagueId });
    };
  }, [leagueId, token]);

  const sendChat = useCallback((message) => {
    if (socketRef.current) {
      socketRef.current.emit('chat_message', { leagueId, message });
    }
  }, [leagueId]);

  const currentTeam = draftData?.teams?.find(t => t.id === draftData?.state?.current_team_id);
  const myTeam = draftData?.teams?.find(t => t.id === user?.team_id);

  return (
    <DraftContext.Provider value={{
      leagueId,
      league: draftData?.league,
      teams: draftData?.teams ?? [],
      state: draftData?.state,
      picks: draftData?.picks ?? [],
      available: draftData?.available ?? [],
      batch: draftData?.state?.batch ?? [],
      timerRemaining,
      chatMessages,
      autopickInfo,
      currentTeam,
      sendChat,
      refreshState,
    }}>
      {children}
    </DraftContext.Provider>
  );
}

export const useDraft = () => useContext(DraftContext);
