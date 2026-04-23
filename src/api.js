import { io } from 'socket.io-client';

// ─── REST helpers ─────────────────────────────────────────────────────────────

const BASE = '/api';

async function req(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

const get  = (path, token) => req('GET', path, null, token);
const post = (path, body, token) => req('POST', path, body, token);
const patch = (path, body, token) => req('PATCH', path, body, token);
const del  = (path, token) => req('DELETE', path, null, token);

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const apiLogin    = (username, password) => post('/auth/login', { username, password });
export const apiRegister = (data) => post('/auth/register', data);
export const apiMe       = (token) => get('/auth/me', token);

// ─── Leagues ──────────────────────────────────────────────────────────────────

export const apiGetLeagues   = (token) => get('/leagues', token);
export const apiGetLeague    = (id) => get(`/leagues/${id}`);
export const apiCreateLeague = (data, token) => post('/leagues', data, token);
export const apiUpdateLeague = (id, data, token) => patch(`/leagues/${id}`, data, token);
export const apiInitDraft    = (id, token) => post(`/leagues/${id}/init-draft`, {}, token);
export const apiGetUsers     = (id, token) => get(`/leagues/${id}/users`, token);
export const apiCreateUser   = (id, data, token) => post(`/leagues/${id}/users`, data, token);

// ─── Teams ────────────────────────────────────────────────────────────────────

export const apiGetTeams    = (leagueId) => get(`/leagues/${leagueId}/teams`);
export const apiCreateTeam  = (leagueId, data, token) => post(`/leagues/${leagueId}/teams`, data, token);
export const apiUpdateTeam  = (leagueId, id, data, token) => patch(`/leagues/${leagueId}/teams/${id}`, data, token);
export const apiDeleteTeam  = (leagueId, id, token) => del(`/leagues/${leagueId}/teams/${id}`, token);
export const apiSetOrder    = (leagueId, order, token) => post(`/leagues/${leagueId}/teams/order`, { order }, token);

// ─── Players ──────────────────────────────────────────────────────────────────

export const apiGetPlayers    = (leagueId) => get(`/leagues/${leagueId}/players`);
export const apiCreatePlayer  = (leagueId, data, token) => post(`/leagues/${leagueId}/players`, data, token);
export const apiUpdatePlayer  = (leagueId, id, data, token) => patch(`/leagues/${leagueId}/players/${id}`, data, token);
export const apiDeletePlayer  = (leagueId, id, token) => del(`/leagues/${leagueId}/players/${id}`, token);
export const apiImportPlayers = async (leagueId, csvText, token) => {
  const res = await fetch(`${BASE}/leagues/${leagueId}/players/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain', Authorization: `Bearer ${token}` },
    body: csvText,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
};

// ─── Draft ────────────────────────────────────────────────────────────────────

export const apiGetDraftState   = (leagueId) => get(`/leagues/${leagueId}/draft/state`);
export const apiOrderDraw       = (leagueId, token) => post(`/leagues/${leagueId}/draft/order-draw`, {}, token);
export const apiStartDraft      = (leagueId, token) => post(`/leagues/${leagueId}/draft/start`, {}, token);
export const apiMakePick        = (leagueId, player_id, token) => post(`/leagues/${leagueId}/draft/pick`, { player_id }, token);
export const apiPauseDraft      = (leagueId, token) => post(`/leagues/${leagueId}/draft/pause`, {}, token);
export const apiResumeDraft     = (leagueId, token) => post(`/leagues/${leagueId}/draft/resume`, {}, token);
export const apiUndoPick        = (leagueId, token) => post(`/leagues/${leagueId}/draft/undo`, {}, token);
export const apiSkipTurn        = (leagueId, token) => post(`/leagues/${leagueId}/draft/skip`, {}, token);
export const apiForceAutoPick   = (leagueId, token) => post(`/leagues/${leagueId}/draft/force-autopick`, {}, token);
export const apiSetTimer        = (leagueId, seconds, token) => patch(`/leagues/${leagueId}/draft/timer`, { seconds }, token);
export const apiResetDraft      = (leagueId, token) => post(`/leagues/${leagueId}/draft/reset`, {}, token);

// ─── Chat ─────────────────────────────────────────────────────────────────────

export const apiGetChat     = (leagueId) => get(`/leagues/${leagueId}/chat`);
export const apiDeleteMsg   = (leagueId, msgId, token) => del(`/leagues/${leagueId}/chat/${msgId}`, token);

// ─── Socket.IO client ─────────────────────────────────────────────────────────

let _socket = null;

export function getSocket(token) {
  if (!_socket || _socket.disconnected) {
    _socket = io({ auth: { token }, autoConnect: true });
  }
  return _socket;
}

export function disconnectSocket() {
  if (_socket) { _socket.disconnect(); _socket = null; }
}
