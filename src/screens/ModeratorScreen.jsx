import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  apiOrderDraw, apiStartDraft, apiPauseDraft, apiResumeDraft,
  apiUndoPick, apiSkipTurn, apiForceAutoPick, apiSetTimer, apiResetDraft,
} from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { DraftProvider, useDraft } from '../context/DraftContext.jsx';
import RosLogo from '../components/RosLogo.jsx';
import PhasePill from '../components/PhasePill.jsx';
import TeamCrest from '../components/TeamCrest.jsx';
import TimerRing from '../components/TimerRing.jsx';
import LiveDot from '../components/LiveDot.jsx';
import Btn from '../components/Btn.jsx';
import Panel from '../components/Panel.jsx';
import TeamRoster from '../components/TeamRoster.jsx';
import PickFeedRow from '../components/PickFeedRow.jsx';

function OrderList({ teams, currentId, onDeckId, round }) {
  const seq = round % 2 === 0 ? [...teams].reverse() : [...teams];
  const curIdx = seq.findIndex(t => t.id === currentId);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {seq.map((t, i) => {
        const st = i < curIdx ? 'done' : t.id === currentId ? 'current' : t.id === onDeckId ? 'ondeck' : 'upcoming';
        return (
          <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, background: st === 'current' ? 'var(--accent-wash)' : 'transparent', border: `1px solid ${st === 'current' ? 'var(--accent)' : 'transparent'}`, opacity: st === 'done' ? 0.4 : 1 }}>
            <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)', width: 14 }}>{i + 1}</span>
            <TeamCrest team={t} size={22} flat/>
            <span style={{ flex: 1, fontSize: 12.5, fontWeight: st === 'current' ? 700 : 500 }}>{t.name}</span>
            {st === 'current' && <LiveDot color="var(--accent)" size={6}/>}
            {st === 'ondeck' && <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, color: 'var(--fg-2)', letterSpacing: '0.1em' }}>DECK</span>}
            {st === 'done' && <span style={{ fontSize: 11, color: 'var(--fg-3)' }}>✓</span>}
          </div>
        );
      })}
      <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 10, color: 'var(--fg-2)', marginTop: 6, padding: '6px 8px', background: 'rgba(255,255,255,0.02)', borderRadius: 4 }}>
        ↻ Reverses next round
      </div>
    </div>
  );
}

function ModeratorInner() {
  const { leagueId } = useParams();
  const { token, logout } = useAuth();
  const { league, teams, state, picks, available, timerRemaining, currentTeam } = useDraft();
  const [timerVal, setTimerVal] = useState(30);
  const [err, setErr] = useState('');

  const notify = (fn) => fn.catch(e => setErr(e.message));
  const call = (fn) => notify(fn(leagueId, token));

  const onDeckTeam = (() => {
    if (!state || !teams.length) return null;
    const round = state.current_round || 1;
    const sorted = round % 2 === 0 ? [...teams].sort((a,b) => b.draft_order - a.draft_order) : [...teams].sort((a,b) => a.draft_order - b.draft_order);
    const idx = sorted.findIndex(t => t.id === state.current_team_id);
    return sorted[idx + 1] || null;
  })();

  if (!state) return <div style={{ padding: 40, color: 'var(--fg-2)' }}>Loading draft state…</div>;

  const roster = league?.roster_size ?? 10;
  const totalPicks = teams.length * roster;

  return (
    <div style={{ width: '100vw', height: '100vh', background: 'var(--bg-0)', display: 'grid', gridTemplateRows: 'auto 1fr', overflow: 'hidden' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '12px 24px', background: 'var(--bg-1)', borderBottom: '1px solid var(--line)' }}>
        <RosLogo size={24}/>
        <div style={{ width: 1, height: 22, background: 'var(--line-strong)' }}/>
        <div>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 14 }}>{league?.name}</div>
          <div className="eyebrow">{league?.season} · Moderator console</div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
          <PhasePill phase={state.status} round={state.current_round} totalRounds={roster} iconRounds={state.icon_rounds_total}/>
          <Btn kind="ghost" size="sm" onClick={() => window.open(`/draft/${leagueId}/live`, '_blank')}>🖥 Live board</Btn>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 10px 4px 4px', background: 'var(--bg-2)', borderRadius: 999, border: '1px solid var(--line)' }}>
            <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--accent)', color: 'var(--bg-0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
              {(teams[0]?.name || '?')[0]}
            </div>
            <span style={{ fontSize: 12.5 }}>Moderator</span>
          </div>
          <Btn kind="subtle" size="sm" onClick={logout}>Sign out</Btn>
        </div>
      </header>

      {err && <div style={{ padding: '8px 24px', background: 'rgba(255,77,94,0.15)', color: 'var(--danger)', fontSize: 13 }}>{err} <button onClick={() => setErr('')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', marginLeft: 8 }}>✕</button></div>}

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr 320px', overflow: 'hidden' }}>
        {/* Left rail */}
        <aside style={{ background: 'var(--bg-1)', borderRight: '1px solid var(--line)', padding: 16, overflow: 'auto' }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Draft status</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {state.status === 'pending' && (
              <>
                <Btn kind="ghost" size="md" icon={<span>🎲</span>} onClick={() => call(apiOrderDraw)}>Random order draw</Btn>
                <Btn kind="primary" size="md" onClick={() => call(apiStartDraft)}>▶ Start draft</Btn>
              </>
            )}
            {['icon','draft'].includes(state.status) && (
              <Btn kind="primary" size="md" onClick={() => call(apiPauseDraft)}>❚❚ Pause draft</Btn>
            )}
            {state.status === 'paused' && (
              <Btn kind="primary" size="md" onClick={() => call(apiResumeDraft)}>▶ Resume draft</Btn>
            )}
          </div>

          <div className="eyebrow" style={{ marginBottom: 10 }}>Snake order · R{state.current_round || 1}</div>
          <OrderList teams={teams} currentId={state.current_team_id} onDeckId={onDeckTeam?.id} round={state.current_round || 1}/>
        </aside>

        {/* Center */}
        <main style={{ padding: 20, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* On-clock bar */}
          {currentTeam && (
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 20, padding: 20, borderRadius: 'var(--r-lg)', background: 'linear-gradient(90deg, var(--accent-wash), transparent 60%), var(--bg-1)', border: '1px solid rgba(0,224,164,0.28)', boxShadow: '0 0 32px var(--accent-glow)', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <TeamCrest team={currentTeam} size={64}/>
                <div>
                  <div className="eyebrow" style={{ color: 'var(--accent)', marginBottom: 4 }}>◉ On the clock · Pick {state.overall_pick + 1}</div>
                  <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em' }}>{currentTeam.name}</div>
                  {onDeckTeam && <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 12, color: 'var(--fg-2)' }}>On deck: {onDeckTeam.name}</div>}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <TimerRing seconds={timerRemaining ?? 0} total={state.timer_seconds} size={120} label={false}/>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Btn kind="ghost" size="sm" icon={<span>↺</span>} onClick={() => call(apiUndoPick)}>Undo</Btn>
                  <Btn kind="ghost" size="sm" icon={<span>⇥</span>} onClick={() => call(apiSkipTurn)}>Skip</Btn>
                </div>
                <Btn kind="ghost" size="sm" icon={<span>✦</span>} onClick={() => call(apiForceAutoPick)}>Force auto-pick</Btn>
                <Btn kind="ghost" size="sm" danger icon={<span>⚠</span>} onClick={() => { if (confirm('Reset entire draft?')) call(apiResetDraft); }}>Reset draft</Btn>
              </div>
            </div>
          )}

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              ['Round', `${state.current_round || 0} / ${roster}`, ''],
              ['Pick', `${state.overall_pick} / ${totalPicks}`, `${totalPicks - state.overall_pick} remaining`],
              ['Phase', state.status.toUpperCase(), `Icon rounds: ${state.icon_rounds_done}/${state.icon_rounds_total}`],
              ['Available', available.length, `${picks.length} drafted`],
            ].map(([k, v, sub]) => (
              <div key={k} style={{ padding: 14, background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)' }}>
                <div className="eyebrow" style={{ marginBottom: 6 }}>{k}</div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 700 }}>{v}</div>
                {sub && <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-2)', marginTop: 2 }}>{sub}</div>}
              </div>
            ))}
          </div>

          {/* Timer control */}
          <Panel title="Pick timer" eyebrow="Change for all future picks">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10 }}>
              <div className="mono" style={{ fontSize: 32, fontWeight: 700, color: 'var(--accent)', letterSpacing: '-0.04em', minWidth: 70 }}>
                {timerVal}<span style={{ fontSize: 13, color: 'var(--fg-2)', marginLeft: 4 }}>s</span>
              </div>
              <div style={{ flex: 1 }}>
                <input type="range" min="5" max="300" step="5" value={timerVal}
                  onChange={e => setTimerVal(+e.target.value)}
                  style={{ width: '100%', accentColor: 'var(--accent)' }}/>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--ff-mono)', fontSize: 10, color: 'var(--fg-3)', marginTop: 4 }}>
                  <span>5s</span><span>60s</span><span>300s</span>
                </div>
              </div>
              <Btn kind="primary" size="sm" onClick={() => apiSetTimer(leagueId, timerVal, token).catch(e => setErr(e.message))}>Apply</Btn>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {[15, 30, 45, 60, 90].map(v => (
                <Btn key={v} kind="ghost" size="sm" onClick={() => { setTimerVal(v); apiSetTimer(leagueId, v, token).catch(e => setErr(e.message)); }}
                  style={{ background: timerVal === v ? 'var(--accent-wash)' : undefined, borderColor: timerVal === v ? 'var(--accent)' : undefined }}>{v}s</Btn>
              ))}
            </div>
          </Panel>

          {/* Recent picks */}
          <Panel title="Recent picks" eyebrow={`${picks.length} of ${totalPicks}`} right={<span className="mono" style={{ fontSize: 11, color: 'var(--fg-2)' }}>{((picks.length / totalPicks) * 100).toFixed(0)}% complete</span>} pad={0}>
            <div style={{ maxHeight: 280, overflow: 'auto' }}>
              {[...picks].reverse().slice(0, 15).map(p => {
                const player = available.find(x => x.id === p.player_id) || { id: p.player_id, name: '(drafted)', position: '', nation: '' };
                const team = teams.find(x => x.id === p.team_id);
                if (!team) return null;
                return <PickFeedRow key={p.id} pick={p} player={{ ...player, name: player.name || '(drafted)' }} team={team}/>;
              })}
            </div>
          </Panel>
        </main>

        {/* Right rail */}
        <aside style={{ background: 'var(--bg-1)', borderLeft: '1px solid var(--line)', padding: 16, overflow: 'auto' }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Live rosters</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {teams.map(t => (
              <TeamRoster key={t.id} team={t} picks={picks} allPlayers={available} rosterSize={roster} isCurrent={t.id === state.current_team_id}/>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function ModeratorScreen() {
  const { leagueId } = useParams();
  return <DraftProvider leagueId={leagueId}><ModeratorInner/></DraftProvider>;
}
