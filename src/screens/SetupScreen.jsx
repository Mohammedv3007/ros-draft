/**
 * League setup + management screen for moderators/auctioneers.
 * Handles: create/select league, add teams, add/import players, init draft.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  apiGetLeagues, apiCreateLeague, apiGetTeams, apiCreateTeam, apiDeleteTeam,
  apiGetPlayers, apiCreatePlayer, apiDeletePlayer, apiImportPlayers,
  apiInitDraft, apiGetDraftState,
} from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import RosLogo from '../components/RosLogo.jsx';
import Btn from '../components/Btn.jsx';

const TEAM_COLORS = ['#FF5A5F','#3B82F6','#A78BFA','#F59E0B','#10B981','#06B6D4','#EC4899','#F97316'];

export default function SetupScreen() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('league'); // league | teams | players | launch
  const [leagues, setLeagues] = useState([]);
  const [activeLeagueId, setActiveLeagueId] = useState(null);
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [msg, setMsg] = useState('');

  // League form
  const [lName, setLName] = useState('');
  const [lSeason, setLSeason] = useState('');
  const [lRoster, setLRoster] = useState(10);
  const [lTimer, setLTimer] = useState(30);

  // Team form
  const [tName, setTName] = useState('');
  const [tShort, setTShort] = useState('');
  const [tColor, setTColor] = useState('#3B82F6');

  // Player form
  const [pName, setPName] = useState('');
  const [pPos, setPPos] = useState('');
  const [pIcon, setPIcon] = useState(false);

  // CSV import
  const [csvText, setCsvText] = useState('');

  const notify = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  useEffect(() => {
    apiGetLeagues(token).then(setLeagues).catch(() => {});
  }, [token]);

  useEffect(() => {
    if (!activeLeagueId) return;
    apiGetTeams(activeLeagueId).then(setTeams).catch(() => {});
    apiGetPlayers(activeLeagueId).then(setPlayers).catch(() => {});
  }, [activeLeagueId]);

  const createLeague = async () => {
    if (!lName) return;
    try {
      const l = await apiCreateLeague({ name: lName, season: lSeason, roster_size: lRoster, timer_seconds: lTimer }, token);
      setLeagues(prev => [l, ...prev]);
      setActiveLeagueId(l.id);
      setTab('teams');
      notify('League created ✓');
    } catch (e) { notify('Error: ' + e.message); }
  };

  const addTeam = async () => {
    if (!tName || !tShort || !activeLeagueId) return;
    try {
      const t = await apiCreateTeam(activeLeagueId, { name: tName, short_name: tShort.toUpperCase().slice(0,4), color: tColor }, token);
      setTeams(prev => [...prev, t]);
      setTName(''); setTShort('');
      notify('Team added ✓');
    } catch (e) { notify('Error: ' + e.message); }
  };

  const removeTeam = async (id) => {
    try {
      await apiDeleteTeam(activeLeagueId, id, token);
      setTeams(prev => prev.filter(t => t.id !== id));
    } catch (e) { notify('Error: ' + e.message); }
  };

  const addPlayer = async () => {
    if (!pName || !activeLeagueId) return;
    try {
      const p = await apiCreatePlayer(activeLeagueId, { name: pName, position: pPos, is_icon: pIcon }, token);
      setPlayers(prev => [...prev, p]);
      setPName(''); setPPos(''); setPIcon(false);
      notify('Player added ✓');
    } catch (e) { notify('Error: ' + e.message); }
  };

  const removePlayer = async (id) => {
    try {
      await apiDeletePlayer(activeLeagueId, id, token);
      setPlayers(prev => prev.filter(p => p.id !== id));
    } catch (e) { notify('Error: ' + e.message); }
  };

  const importCsv = async () => {
    if (!csvText.trim() || !activeLeagueId) return;
    try {
      const res = await apiImportPlayers(activeLeagueId, csvText, token);
      notify(`Imported ${res.imported} players ✓`);
      apiGetPlayers(activeLeagueId).then(setPlayers);
      setCsvText('');
    } catch (e) { notify('Error: ' + e.message); }
  };

  const launchDraft = async () => {
    if (!activeLeagueId) return;
    try {
      await apiInitDraft(activeLeagueId, token);
      navigate(`/draft/${activeLeagueId}/moderator`);
    } catch (e) { notify('Error: ' + e.message); }
  };

  const iconCount = players.filter(p => p.is_icon).length;
  const teamCount = teams.length;
  const iconRoundsNeeded = iconCount >= teamCount * 2 ? 2 : iconCount >= teamCount ? 1 : 0;

  const inputStyle = {
    height: 36, padding: '0 12px', background: 'var(--bg-2)', border: '1px solid var(--line-strong)',
    borderRadius: 'var(--r-sm)', color: 'var(--fg-0)', fontSize: 13, outline: 'none', fontFamily: 'var(--ff-body)',
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: 'var(--bg-0)', display: 'grid', gridTemplateRows: 'auto 1fr', overflow: 'hidden' }}>
      {/* Top bar */}
      <header style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 24px', background: 'var(--bg-1)', borderBottom: '1px solid var(--line)' }}>
        <RosLogo size={22}/>
        <div style={{ width: 1, height: 22, background: 'var(--line-strong)' }}/>
        <span style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 14 }}>League Setup</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
          {activeLeagueId && (
            <Btn kind="primary" size="sm" onClick={() => navigate(`/draft/${activeLeagueId}/moderator`)}>Moderator console →</Btn>
          )}
          <Btn kind="subtle" size="sm" onClick={logout}>Sign out</Btn>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', overflow: 'hidden' }}>
        {/* Sidebar */}
        <aside style={{ background: 'var(--bg-1)', borderRight: '1px solid var(--line)', padding: 16, overflow: 'auto' }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Steps</div>
          {[['league','1. League info'],['teams','2. Teams'],['players','3. Players'],['launch','4. Launch']].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} style={{
              display: 'block', width: '100%', textAlign: 'left', padding: '9px 11px', borderRadius: 'var(--r-sm)',
              background: tab === id ? 'var(--accent-wash)' : 'transparent',
              color: tab === id ? 'var(--accent)' : 'var(--fg-1)',
              border: `1px solid ${tab === id ? 'rgba(0,224,164,0.25)' : 'transparent'}`,
              fontSize: 13, cursor: 'pointer', marginBottom: 2,
            }}>{label}</button>
          ))}

          {leagues.length > 0 && (
            <>
              <div className="eyebrow" style={{ marginTop: 24, marginBottom: 10 }}>Your leagues</div>
              {leagues.map(l => (
                <button key={l.id} onClick={() => { setActiveLeagueId(l.id); setTab('teams'); }} style={{
                  display: 'block', width: '100%', textAlign: 'left', padding: '7px 10px',
                  borderRadius: 'var(--r-sm)', fontSize: 12.5, cursor: 'pointer', marginBottom: 2,
                  background: activeLeagueId === l.id ? 'var(--accent-wash)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${activeLeagueId === l.id ? 'var(--accent)' : 'var(--line)'}`,
                  color: activeLeagueId === l.id ? 'var(--accent)' : 'var(--fg-1)',
                }}>{l.name}</button>
              ))}
            </>
          )}
        </aside>

        {/* Main */}
        <main style={{ overflow: 'auto', padding: 32 }}>
          {msg && (
            <div style={{ marginBottom: 16, padding: '10px 14px', borderRadius: 'var(--r-sm)', background: 'var(--accent-wash)', border: '1px solid var(--accent)', color: 'var(--accent)', fontSize: 13 }}>
              {msg}
            </div>
          )}

          {tab === 'league' && (
            <section>
              <h2 style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 22, margin: '0 0 24px', letterSpacing: '-0.01em' }}>League settings</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, maxWidth: 600 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="eyebrow">League name *</span>
                  <input value={lName} onChange={e => setLName(e.target.value)} placeholder="Coastal Premier League" style={inputStyle}/>
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="eyebrow">Season</span>
                  <input value={lSeason} onChange={e => setLSeason(e.target.value)} placeholder="2026 Summer" style={inputStyle}/>
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="eyebrow">Roster size</span>
                  <input type="number" min={1} max={50} value={lRoster} onChange={e => setLRoster(+e.target.value)} style={inputStyle}/>
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="eyebrow">Pick timer (seconds)</span>
                  <input type="number" min={5} max={300} value={lTimer} onChange={e => setLTimer(+e.target.value)} style={inputStyle}/>
                </label>
              </div>
              <Btn kind="primary" style={{ marginTop: 20 }} onClick={createLeague}>Create league →</Btn>
            </section>
          )}

          {tab === 'teams' && (
            <section>
              <h2 style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 22, margin: '0 0 24px', letterSpacing: '-0.01em' }}>Teams</h2>
              {!activeLeagueId && <p style={{ color: 'var(--fg-2)' }}>Create or select a league first.</p>}
              {activeLeagueId && (
                <>
                  <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
                    <input value={tName} onChange={e => setTName(e.target.value)} placeholder="Team name" style={{ ...inputStyle, width: 200 }}/>
                    <input value={tShort} onChange={e => setTShort(e.target.value.toUpperCase())} placeholder="ABR" maxLength={4} style={{ ...inputStyle, width: 80 }}/>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      {TEAM_COLORS.map(c => (
                        <button key={c} onClick={() => setTColor(c)} style={{ width: 24, height: 24, borderRadius: '50%', background: c, border: tColor === c ? '2px solid white' : '2px solid transparent', cursor: 'pointer' }}/>
                      ))}
                    </div>
                    <Btn kind="primary" size="sm" onClick={addTeam}>Add team</Btn>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 500 }}>
                    {teams.map(t => (
                      <div key={t.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 14px', background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)' }}>
                        <div style={{ width: 32, height: 32, borderRadius: 6, background: t.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 11, color: '#fff' }}>{t.short_name}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{t.name}</div>
                          <div className="eyebrow">{t.short_name}</div>
                        </div>
                        <Btn kind="subtle" size="sm" danger onClick={() => removeTeam(t.id)}>✕</Btn>
                      </div>
                    ))}
                    {!teams.length && <p style={{ color: 'var(--fg-3)', fontSize: 13, fontStyle: 'italic' }}>No teams yet — add at least 2.</p>}
                  </div>
                </>
              )}
            </section>
          )}

          {tab === 'players' && (
            <section>
              <h2 style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 22, margin: '0 0 8px', letterSpacing: '-0.01em' }}>Players</h2>
              <p style={{ color: 'var(--fg-2)', fontSize: 13, marginBottom: 20 }}>
                Total: {players.length} · Icons: {iconCount} · Icon rounds needed: {iconRoundsNeeded}
              </p>
              {!activeLeagueId && <p style={{ color: 'var(--fg-2)' }}>Create or select a league first.</p>}
              {activeLeagueId && (
                <>
                  {/* Manual add */}
                  <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <span className="eyebrow">Name *</span>
                      <input value={pName} onChange={e => setPName(e.target.value)} placeholder="Player name" style={{ ...inputStyle, width: 200 }}/>
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <span className="eyebrow">Position</span>
                      <input value={pPos} onChange={e => setPPos(e.target.value)} placeholder="FW / MF / DF / GK" style={{ ...inputStyle, width: 120 }}/>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 2, cursor: 'pointer', userSelect: 'none' }}>
                      <input type="checkbox" checked={pIcon} onChange={e => setPIcon(e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--icon)' }}/>
                      <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--icon)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>★ Icon</span>
                    </label>
                    <Btn kind="primary" size="sm" onClick={addPlayer}>Add player</Btn>
                  </div>

                  {/* CSV import */}
                  <div style={{ marginBottom: 24, padding: 16, background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)' }}>
                    <div className="eyebrow" style={{ marginBottom: 8 }}>CSV import · columns: name, position, is_icon (1/0), image_url</div>
                    <textarea
                      value={csvText}
                      onChange={e => setCsvText(e.target.value)}
                      placeholder={'name,position,is_icon\nRafael Duarte,FW,1\nLuca Bianchi,DF,0'}
                      rows={5}
                      style={{ ...inputStyle, width: '100%', height: 'auto', padding: '8px 12px', resize: 'vertical', lineHeight: 1.5 }}
                    />
                    <Btn kind="ghost" size="sm" style={{ marginTop: 8 }} onClick={importCsv}>Import CSV</Btn>
                  </div>

                  {/* Player list */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 8 }}>
                    {players.map(p => (
                      <div key={p.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '9px 12px', background: p.is_icon ? 'var(--icon-wash)' : 'var(--bg-1)', border: `1px solid ${p.is_icon ? 'rgba(240,230,200,0.3)' : 'var(--line)'}`, borderRadius: 'var(--r-sm)' }}>
                        <div style={{ width: 28, height: 28, borderRadius: 4, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--ff-mono)', fontSize: 9, fontWeight: 700, color: p.is_icon ? 'var(--icon)' : 'var(--fg-2)', letterSpacing: '0.1em' }}>
                          {p.position || '—'}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: p.is_icon ? 'var(--icon)' : 'var(--fg-0)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                          {p.is_icon && <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, color: 'var(--icon)', letterSpacing: '0.12em' }}>★ ICON</div>}
                        </div>
                        <Btn kind="subtle" size="sm" danger onClick={() => removePlayer(p.id)}>✕</Btn>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          )}

          {tab === 'launch' && (
            <section>
              <h2 style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 22, margin: '0 0 24px', letterSpacing: '-0.01em' }}>Launch draft</h2>
              {!activeLeagueId && <p style={{ color: 'var(--fg-2)' }}>Select or create a league first.</p>}
              {activeLeagueId && (
                <div style={{ maxWidth: 500 }}>
                  {(() => {
                    const league = leagues.find(l => l.id === activeLeagueId);
                    return (
                      <>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
                          {[
                            ['League', league?.name],
                            ['Season', league?.season || '—'],
                            ['Teams', teamCount],
                            ['Players', players.length],
                            ['Roster size', league?.roster_size],
                            ['Timer', `${league?.timer_seconds}s`],
                            ['Icons', iconCount],
                            ['Icon rounds', iconRoundsNeeded],
                          ].map(([k, v]) => (
                            <div key={k} style={{ padding: 14, background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)' }}>
                              <div className="eyebrow" style={{ marginBottom: 4 }}>{k}</div>
                              <div className="mono" style={{ fontSize: 18, fontWeight: 700 }}>{v}</div>
                            </div>
                          ))}
                        </div>
                        {teamCount < 2 && <p style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12 }}>⚠ Need at least 2 teams.</p>}
                        {players.length < teamCount && <p style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12 }}>⚠ Need at least {teamCount} players (one per team per round).</p>}
                        <Btn kind="primary" size="lg" onClick={launchDraft} disabled={teamCount < 2 || players.length < teamCount}>
                          Go to moderator console →
                        </Btn>
                      </>
                    );
                  })()}
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
