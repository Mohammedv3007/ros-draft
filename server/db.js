import Database from 'better-sqlite3';
import { mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', 'data');
mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(join(DATA_DIR, 'draft.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export const newId = () => randomUUID();
export const now = () => Date.now();

// ─── Schema ───────────────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS leagues (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL,
    season       TEXT DEFAULT '',
    roster_size  INTEGER NOT NULL DEFAULT 10,
    timer_seconds INTEGER NOT NULL DEFAULT 30,
    created_at   INTEGER NOT NULL,
    updated_at   INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS teams (
    id           TEXT PRIMARY KEY,
    league_id    TEXT NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
    name         TEXT NOT NULL,
    short_name   TEXT NOT NULL,
    color        TEXT NOT NULL DEFAULT '#3B82F6',
    draft_order  INTEGER,
    created_at   INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    username      TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL CHECK(role IN ('captain','moderator','auctioneer','viewer')),
    league_id     TEXT REFERENCES leagues(id),
    team_id       TEXT REFERENCES teams(id),
    created_at    INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS players (
    id         TEXT PRIMARY KEY,
    league_id  TEXT NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
    name       TEXT NOT NULL,
    position   TEXT DEFAULT '',
    is_icon    INTEGER NOT NULL DEFAULT 0,
    image_url  TEXT DEFAULT '',
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS draft_states (
    league_id            TEXT PRIMARY KEY REFERENCES leagues(id) ON DELETE CASCADE,
    status               TEXT NOT NULL DEFAULT 'pending',
    current_round        INTEGER NOT NULL DEFAULT 0,
    current_pick_in_round INTEGER NOT NULL DEFAULT 0,
    overall_pick         INTEGER NOT NULL DEFAULT 0,
    direction            TEXT NOT NULL DEFAULT 'forward',
    current_team_id      TEXT,
    timer_seconds        INTEGER NOT NULL DEFAULT 30,
    timer_expires_at     INTEGER,
    paused_remaining     INTEGER,
    batch_json           TEXT NOT NULL DEFAULT '[]',
    icon_rounds_total    INTEGER NOT NULL DEFAULT 0,
    icon_rounds_done     INTEGER NOT NULL DEFAULT 0,
    updated_at           INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS picks (
    id            TEXT PRIMARY KEY,
    league_id     TEXT NOT NULL REFERENCES leagues(id),
    team_id       TEXT NOT NULL REFERENCES teams(id),
    player_id     TEXT NOT NULL REFERENCES players(id),
    round         INTEGER NOT NULL,
    pick_in_round INTEGER NOT NULL,
    overall_pick  INTEGER NOT NULL,
    is_icon       INTEGER NOT NULL DEFAULT 0,
    is_auto       INTEGER NOT NULL DEFAULT 0,
    picked_at     INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id         TEXT PRIMARY KEY,
    league_id  TEXT NOT NULL REFERENCES leagues(id),
    user_id    TEXT NOT NULL,
    username   TEXT NOT NULL,
    role       TEXT NOT NULL,
    message    TEXT NOT NULL,
    deleted_at INTEGER,
    created_at INTEGER NOT NULL
  );
`);

// ─── Leagues ─────────────────────────────────────────────────────────────────

export const getLeague = (id) =>
  db.prepare('SELECT * FROM leagues WHERE id = ?').get(id);

export const listLeagues = () =>
  db.prepare('SELECT * FROM leagues ORDER BY created_at DESC').all();

export const createLeague = ({ name, season = '', roster_size = 10, timer_seconds = 30 }) => {
  const id = newId(), t = now();
  db.prepare(`INSERT INTO leagues (id,name,season,roster_size,timer_seconds,created_at,updated_at)
    VALUES (?,?,?,?,?,?,?)`).run(id, name, season, roster_size, timer_seconds, t, t);
  return getLeague(id);
};

export const updateLeague = (id, fields) => {
  const allowed = ['name','season','roster_size','timer_seconds'];
  const sets = Object.keys(fields).filter(k => allowed.includes(k)).map(k => `${k}=?`);
  if (!sets.length) return getLeague(id);
  const vals = sets.map(s => fields[s.split('=')[0]]);
  db.prepare(`UPDATE leagues SET ${sets.join(',')}, updated_at=? WHERE id=?`).run(...vals, now(), id);
  return getLeague(id);
};

// ─── Teams ───────────────────────────────────────────────────────────────────

export const getTeam = (id) =>
  db.prepare('SELECT * FROM teams WHERE id = ?').get(id);

export const getTeams = (leagueId) =>
  db.prepare('SELECT * FROM teams WHERE league_id=? ORDER BY COALESCE(draft_order,9999), created_at').all(leagueId);

export const createTeam = ({ league_id, name, short_name, color = '#3B82F6' }) => {
  const id = newId(), t = now();
  db.prepare('INSERT INTO teams (id,league_id,name,short_name,color,created_at) VALUES (?,?,?,?,?,?)')
    .run(id, league_id, name, short_name, color, t);
  return getTeam(id);
};

export const updateTeam = (id, fields) => {
  const allowed = ['name','short_name','color','draft_order'];
  const sets = Object.keys(fields).filter(k => allowed.includes(k)).map(k => `${k}=?`);
  if (!sets.length) return getTeam(id);
  const vals = sets.map(s => fields[s.split('=')[0]]);
  db.prepare(`UPDATE teams SET ${sets.join(',')} WHERE id=?`).run(...vals, id);
  return getTeam(id);
};

export const deleteTeam = (id) =>
  db.prepare('DELETE FROM teams WHERE id=?').run(id);

export const setTeamOrders = db.transaction((leagueId, orderedIds) => {
  const stmt = db.prepare('UPDATE teams SET draft_order=? WHERE id=? AND league_id=?');
  orderedIds.forEach((teamId, i) => stmt.run(i + 1, teamId, leagueId));
});

// ─── Users ───────────────────────────────────────────────────────────────────

export const getUser = (id) =>
  db.prepare('SELECT * FROM users WHERE id = ?').get(id);

export const getUserByUsername = (username) =>
  db.prepare('SELECT * FROM users WHERE username = ?').get(username);

export const listUsers = (leagueId) =>
  db.prepare('SELECT id,username,role,league_id,team_id,created_at FROM users WHERE league_id=? ORDER BY role, username').all(leagueId);

export const createUser = ({ username, password_hash, role, league_id = null, team_id = null }) => {
  const id = newId(), t = now();
  db.prepare('INSERT INTO users (id,username,password_hash,role,league_id,team_id,created_at) VALUES (?,?,?,?,?,?,?)')
    .run(id, username, password_hash, role, league_id, team_id, t);
  return getUser(id);
};

export const updateUser = (id, fields) => {
  const allowed = ['role','league_id','team_id'];
  const sets = Object.keys(fields).filter(k => allowed.includes(k)).map(k => `${k}=?`);
  if (!sets.length) return getUser(id);
  const vals = sets.map(s => fields[s.split('=')[0]]);
  db.prepare(`UPDATE users SET ${sets.join(',')} WHERE id=?`).run(...vals, id);
  return getUser(id);
};

// ─── Players ─────────────────────────────────────────────────────────────────

export const getPlayer = (id) =>
  db.prepare('SELECT * FROM players WHERE id = ?').get(id);

export const listPlayers = (leagueId) =>
  db.prepare('SELECT * FROM players WHERE league_id=? ORDER BY is_icon DESC, name').all(leagueId);

export const getAvailablePlayers = (leagueId, iconOnly = false) => {
  const drafted = db.prepare('SELECT player_id FROM picks WHERE league_id=?').all(leagueId).map(r => r.player_id);
  const draftedSet = new Set(drafted);
  return db.prepare(`SELECT * FROM players WHERE league_id=? ${iconOnly ? 'AND is_icon=1' : ''} ORDER BY is_icon DESC, name`)
    .all(leagueId)
    .filter(p => !draftedSet.has(p.id));
};

export const createPlayer = ({ league_id, name, position = '', is_icon = 0, image_url = '' }) => {
  const id = newId(), t = now();
  db.prepare('INSERT INTO players (id,league_id,name,position,is_icon,image_url,created_at) VALUES (?,?,?,?,?,?,?)')
    .run(id, league_id, name, position, is_icon ? 1 : 0, image_url, t);
  return getPlayer(id);
};

export const upsertPlayers = db.transaction((leagueId, rows) => {
  const stmt = db.prepare('INSERT OR REPLACE INTO players (id,league_id,name,position,is_icon,image_url,created_at) VALUES (?,?,?,?,?,?,?)');
  return rows.map(r => {
    const id = newId(), t = now();
    stmt.run(id, leagueId, r.name, r.position || '', r.is_icon ? 1 : 0, r.image_url || '', t);
    return id;
  });
});

export const updatePlayer = (id, fields) => {
  const allowed = ['name','position','is_icon','image_url'];
  const sets = Object.keys(fields).filter(k => allowed.includes(k)).map(k => `${k}=?`);
  if (!sets.length) return getPlayer(id);
  const vals = sets.map(s => fields[s.split('=')[0]]);
  db.prepare(`UPDATE players SET ${sets.join(',')} WHERE id=?`).run(...vals, id);
  return getPlayer(id);
};

export const deletePlayer = (id) =>
  db.prepare('DELETE FROM players WHERE id=?').run(id);

// ─── Draft State ─────────────────────────────────────────────────────────────

export const getDraftState = (leagueId) =>
  db.prepare('SELECT * FROM draft_states WHERE league_id=?').get(leagueId);

export const createDraftState = (leagueId, partial = {}) => {
  const t = now();
  db.prepare(`INSERT OR REPLACE INTO draft_states
    (league_id,status,current_round,current_pick_in_round,overall_pick,direction,
     current_team_id,timer_seconds,timer_expires_at,paused_remaining,batch_json,
     icon_rounds_total,icon_rounds_done,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(
      leagueId,
      partial.status ?? 'pending',
      partial.current_round ?? 0,
      partial.current_pick_in_round ?? 0,
      partial.overall_pick ?? 0,
      partial.direction ?? 'forward',
      partial.current_team_id ?? null,
      partial.timer_seconds ?? 30,
      partial.timer_expires_at ?? null,
      partial.paused_remaining ?? null,
      partial.batch_json ?? '[]',
      partial.icon_rounds_total ?? 0,
      partial.icon_rounds_done ?? 0,
      t,
    );
  return getDraftState(leagueId);
};

export const updateDraftState = (leagueId, fields) => {
  const allowed = [
    'status','current_round','current_pick_in_round','overall_pick','direction',
    'current_team_id','timer_seconds','timer_expires_at','paused_remaining',
    'batch_json','icon_rounds_total','icon_rounds_done',
  ];
  const sets = Object.keys(fields).filter(k => allowed.includes(k)).map(k => `${k}=?`);
  if (!sets.length) return getDraftState(leagueId);
  const vals = sets.map(s => fields[s.split('=')[0]]);
  db.prepare(`UPDATE draft_states SET ${sets.join(',')}, updated_at=? WHERE league_id=?`)
    .run(...vals, now(), leagueId);
  return getDraftState(leagueId);
};

// ─── Picks ────────────────────────────────────────────────────────────────────

export const getPicks = (leagueId) =>
  db.prepare('SELECT * FROM picks WHERE league_id=? ORDER BY overall_pick').all(leagueId);

export const getLastPick = (leagueId) =>
  db.prepare('SELECT * FROM picks WHERE league_id=? ORDER BY overall_pick DESC LIMIT 1').get(leagueId);

export const insertPick = (pick) => {
  db.prepare(`INSERT INTO picks (id,league_id,team_id,player_id,round,pick_in_round,overall_pick,is_icon,is_auto,picked_at)
    VALUES (?,?,?,?,?,?,?,?,?,?)`)
    .run(pick.id, pick.league_id, pick.team_id, pick.player_id, pick.round,
      pick.pick_in_round, pick.overall_pick, pick.is_icon, pick.is_auto, pick.picked_at);
};

export const deleteLastPick = (leagueId) => {
  const last = getLastPick(leagueId);
  if (!last) return null;
  db.prepare('DELETE FROM picks WHERE id=?').run(last.id);
  return last;
};

// ─── Chat ────────────────────────────────────────────────────────────────────

export const getChatHistory = (leagueId, limit = 100) =>
  db.prepare('SELECT * FROM chat_messages WHERE league_id=? AND deleted_at IS NULL ORDER BY created_at DESC LIMIT ?').all(leagueId, limit).reverse();

export const insertChatMessage = ({ league_id, user_id, username, role, message }) => {
  const id = newId(), t = now();
  db.prepare('INSERT INTO chat_messages (id,league_id,user_id,username,role,message,created_at) VALUES (?,?,?,?,?,?,?)')
    .run(id, league_id, user_id, username, role, message, t);
  return db.prepare('SELECT * FROM chat_messages WHERE id=?').get(id);
};

export const deleteChatMessage = (id) =>
  db.prepare('UPDATE chat_messages SET deleted_at=? WHERE id=?').run(now(), id);

export default db;
