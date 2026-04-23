import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { DraftProvider, useDraft } from '../context/DraftContext.jsx';
import RosLogo from '../components/RosLogo.jsx';
import PhasePill from '../components/PhasePill.jsx';
import TeamCrest from '../components/TeamCrest.jsx';
import TimerRing from '../components/TimerRing.jsx';
import LiveDot from '../components/LiveDot.jsx';
import Badge from '../components/Badge.jsx';
import Btn from '../components/Btn.jsx';
import Panel from '../components/Panel.jsx';
import PickFeedRow from '../components/PickFeedRow.jsx';
import ChatPanel from '../components/ChatPanel.jsx';

function ViewerInner() {
  const { leagueId } = useParams();
  const { user, logout } = useAuth();
  const { league, teams, state, picks, available, timerRemaining, currentTeam } = useDraft();

  const roster = league?.roster_size ?? 10;
  const totalPicks = teams.length * roster;

  if (!state) {
    return (
      <div style={{ width: '100vw', height: '100vh', background: 'var(--bg-0)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg-2)', fontFamily: 'var(--ff-mono)', fontSize: 13 }}>
        Connecting…
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', background: 'var(--bg-0)', display: 'grid', gridTemplateRows: 'auto 1fr', overflow: 'hidden' }}>
      <header style={{
        display: 'flex', alignItems: 'center', gap: 16,
        padding: '12px 24px', background: 'var(--bg-1)', borderBottom: '1px solid var(--line)',
      }}>
        <RosLogo size={22}/>
        <div style={{ width: 1, height: 22, background: 'var(--line-strong)' }}/>
        <div>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 13 }}>{league?.name}</div>
          <div className="eyebrow">{user ? `Viewing as · ${user.username}` : 'Live viewer'}</div>
        </div>
        <PhasePill phase={state.status} round={state.current_round} totalRounds={roster} iconRounds={state.icon_rounds_total}/>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
          <Btn kind="ghost" size="sm" onClick={() => window.open(`/draft/${leagueId}/live`, '_blank')}>🖥 Full board</Btn>
          {user ? (
            <Btn kind="subtle" size="sm" onClick={logout}>Sign out</Btn>
          ) : (
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <Btn kind="subtle" size="sm">Sign in</Btn>
            </Link>
          )}
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', overflow: 'hidden' }}>
        <main style={{ overflow: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Now picking summary */}
          {currentTeam && ['icon', 'draft'].includes(state.status) && (
            <div style={{
              display: 'grid', gridTemplateColumns: 'auto 1fr auto',
              gap: 24, padding: 20, alignItems: 'center',
              background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 'var(--r-lg)',
            }}>
              <TimerRing seconds={timerRemaining ?? 0} total={state.timer_seconds} size={120} label={false}/>
              <div>
                <div className="eyebrow" style={{ color: 'var(--accent)', marginBottom: 6 }}>
                  <LiveDot color="var(--accent)" size={7}/>&nbsp; Now picking
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <TeamCrest team={currentTeam} size={48}/>
                  <div>
                    <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 26, letterSpacing: '-0.02em' }}>{currentTeam.name}</div>
                    <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 12, color: 'var(--fg-2)' }}>Pick {(state.overall_pick ?? 0) + 1} of {totalPicks}</div>
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="eyebrow">Round</div>
                <div className="mono" style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.03em' }}>{state.current_round} <span style={{ color: 'var(--fg-3)', fontSize: 20 }}>/ {roster}</span></div>
              </div>
            </div>
          )}

          {state.status === 'pending' && (
            <div style={{ padding: 32, background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 'var(--r-lg)', textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
              <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 22 }}>Draft hasn't started yet</div>
              <div style={{ color: 'var(--fg-2)', marginTop: 8 }}>Waiting for the moderator to begin.</div>
            </div>
          )}

          {state.status === 'paused' && (
            <div style={{ padding: 16, background: 'rgba(255,181,71,0.08)', border: '1px solid rgba(255,181,71,0.3)', borderRadius: 'var(--r-md)', color: 'var(--warn)', textAlign: 'center', fontFamily: 'var(--ff-mono)', fontSize: 13 }}>
              ❚❚ Draft paused
            </div>
          )}

          {state.status === 'complete' && (
            <div style={{ padding: 32, background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 'var(--r-lg)', textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🏆</div>
              <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 28 }}>Draft Complete!</div>
            </div>
          )}

          {/* Standings table */}
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
              <div className="eyebrow">Standings · picks made</div>
              <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 12, color: 'var(--fg-2)' }}>Live · updates instantly</div>
            </div>
            <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 'var(--r-lg)', overflow: 'hidden' }}>
              {teams.map((t, i) => {
                const mine = picks.filter(p => p.team_id === t.id);
                const iconCount = mine.filter(p => p.is_icon).length;
                const isCurrent = t.id === state.current_team_id;
                return (
                  <div key={t.id} style={{
                    display: 'grid', gridTemplateColumns: '28px 36px 1fr auto auto auto',
                    gap: 14, padding: '14px 18px', alignItems: 'center',
                    borderBottom: i < teams.length - 1 ? '1px solid var(--line)' : 'none',
                    background: isCurrent ? 'var(--accent-wash)' : 'transparent',
                  }}>
                    <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)' }}>{String(i + 1).padStart(2, '0')}</span>
                    <TeamCrest team={t} size={36}/>
                    <div>
                      <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 15 }}>{t.name}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 3 }}>
                      {[...Array(roster)].map((_, j) => {
                        const p = mine[j];
                        return (
                          <div key={j} style={{ width: 10, height: 24, borderRadius: 2, background: p ? (p.is_icon ? 'var(--icon)' : (t.color || '#888')) : 'rgba(255,255,255,0.06)' }}/>
                        );
                      })}
                    </div>
                    <div className="mono" style={{ fontSize: 14, fontWeight: 700, width: 50, textAlign: 'right' }}>
                      {mine.length}<span style={{ color: 'var(--fg-3)' }}>/{roster}</span>
                    </div>
                    <div style={{ width: 80, textAlign: 'right' }}>
                      {iconCount > 0 && <Badge tone="icon">★ {iconCount}</Badge>}
                      {isCurrent && <Badge tone="accent">On clock</Badge>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent picks */}
          <Panel title="Recent picks" eyebrow="Feed" pad={0}>
            <div style={{ maxHeight: 320, overflow: 'auto' }}>
              {[...picks].reverse().slice(0, 12).map(p => {
                const player = available.find(x => x.id === p.player_id) || { id: p.player_id, name: '(drafted)', position: '', is_icon: p.is_icon };
                const team = teams.find(x => x.id === p.team_id);
                if (!team) return null;
                return <PickFeedRow key={p.id} pick={p} player={{ ...player, name: player.name || '(drafted)' }} team={team}/>;
              })}
              {picks.length === 0 && (
                <div style={{ padding: '20px 16px', color: 'var(--fg-3)', textAlign: 'center', fontFamily: 'var(--ff-mono)', fontSize: 12 }}>No picks yet</div>
              )}
            </div>
          </Panel>
        </main>

        <aside style={{ background: 'var(--bg-1)', borderLeft: '1px solid var(--line)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <ChatPanel/>
        </aside>
      </div>
    </div>
  );
}

export default function ViewerScreen() {
  const { leagueId } = useParams();
  return <DraftProvider leagueId={leagueId}><ViewerInner/></DraftProvider>;
}
