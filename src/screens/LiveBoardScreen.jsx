import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { DraftProvider, useDraft } from '../context/DraftContext.jsx';
import RosLogo from '../components/RosLogo.jsx';
import PhasePill from '../components/PhasePill.jsx';
import TeamCrest from '../components/TeamCrest.jsx';
import TimerRing from '../components/TimerRing.jsx';
import LiveDot from '../components/LiveDot.jsx';
import Badge from '../components/Badge.jsx';
import Panel from '../components/Panel.jsx';
import PlayerCard from '../components/PlayerCard.jsx';
import PickFeedRow from '../components/PickFeedRow.jsx';

function MiniRoster({ team, picks, rosterSize, isCurrent }) {
  const mine = picks.filter(p => p.team_id === team.id);
  return (
    <div style={{
      padding: '10px 12px',
      background: isCurrent ? 'var(--accent-wash)' : 'var(--bg-2)',
      border: `1px solid ${isCurrent ? 'var(--accent)' : 'var(--line)'}`,
      borderRadius: 'var(--r-md)',
      boxShadow: isCurrent ? '0 0 16px var(--accent-glow)' : 'none',
    }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
        <TeamCrest team={team} size={28}/>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{team.name}</div>
        </div>
        <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>{mine.length}<span style={{ color: 'var(--fg-3)' }}>/{rosterSize}</span></span>
      </div>
      <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        {[...Array(rosterSize)].map((_, i) => {
          const p = mine[i];
          return (
            <div key={i} style={{
              width: 20, height: 4, borderRadius: 2,
              background: p ? (p.is_icon ? 'var(--icon)' : (team.color || '#888')) : 'rgba(255,255,255,0.08)',
            }}/>
          );
        })}
      </div>
    </div>
  );
}

function LiveBoardInner() {
  const { league, teams, state, picks, available, batch, timerRemaining, currentTeam } = useDraft();

  const onDeckTeam = (() => {
    if (!state || !teams.length) return null;
    const round = state.current_round || 1;
    const sorted = round % 2 === 0
      ? [...teams].sort((a, b) => b.draft_order - a.draft_order)
      : [...teams].sort((a, b) => a.draft_order - b.draft_order);
    const idx = sorted.findIndex(t => t.id === state.current_team_id);
    return sorted[idx + 1] || null;
  })();

  const roster = league?.roster_size ?? 10;
  const totalPicks = teams.length * roster;

  if (!state) {
    return (
      <div style={{ width: '100vw', height: '100vh', background: 'var(--bg-0)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg-2)' }}>
        <div style={{ textAlign: 'center' }}>
          <RosLogo size={40} style={{ marginBottom: 20 }}/>
          <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 13 }}>Connecting to draft…</div>
        </div>
      </div>
    );
  }

  if (state.status === 'complete') {
    return (
      <div style={{ width: '100vw', height: '100vh', background: 'var(--bg-0)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🏆</div>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 36, letterSpacing: '-0.03em' }}>Draft Complete!</div>
          <div style={{ color: 'var(--fg-2)', marginTop: 10 }}>{league?.name} · {picks.length} picks made</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      width: '100vw', height: '100vh', background: 'var(--bg-0)',
      display: 'grid', gridTemplateRows: 'auto auto 1fr auto',
      position: 'relative', overflow: 'hidden',
    }}>
      <div aria-hidden style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(60% 40% at 50% 0%, rgba(0,224,164,0.12), transparent 60%), radial-gradient(50% 30% at 50% 100%, rgba(240,230,200,0.06), transparent 60%)',
      }}/>

      {/* Broadcast header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 36px', borderBottom: '1px solid var(--line)',
        background: 'var(--bg-1)', position: 'relative', zIndex: 1,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <RosLogo size={36}/>
          <div style={{ width: 1, height: 34, background: 'var(--line-strong)' }}/>
          <div>
            <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em' }}>{league?.name}</div>
            <div className="eyebrow" style={{ fontSize: 12 }}>{league?.season} · LIVE</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <PhasePill phase={state.status} round={state.current_round} totalRounds={roster} iconRounds={state.icon_rounds_total}/>
          {['icon', 'draft'].includes(state.status) && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 14px', borderRadius: 999,
              background: 'rgba(255,77,94,0.1)', border: '1px solid rgba(255,77,94,0.4)',
            }}>
              <LiveDot color="var(--danger)"/>
              <span style={{ fontFamily: 'var(--ff-mono)', fontWeight: 700, fontSize: 12, letterSpacing: '0.18em', color: 'var(--danger)' }}>ON AIR</span>
            </div>
          )}
          {state.status === 'paused' && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 14px', borderRadius: 999,
              background: 'rgba(255,181,71,0.1)', border: '1px solid rgba(255,181,71,0.4)',
            }}>
              <span style={{ fontFamily: 'var(--ff-mono)', fontWeight: 700, fontSize: 12, letterSpacing: '0.12em', color: 'var(--warn)' }}>❚❚ PAUSED</span>
            </div>
          )}
        </div>
      </header>

      {/* Now picking hero */}
      {currentTeam && (
        <section style={{
          display: 'grid', gridTemplateColumns: '1fr auto 1fr',
          gap: 32, padding: '32px 40px', alignItems: 'center',
          background: 'linear-gradient(90deg, rgba(0,224,164,0.12), transparent 40%, transparent 60%, rgba(0,224,164,0.12))',
          borderBottom: '1px solid var(--line)', position: 'relative', zIndex: 1,
        }}>
          <div>
            <div className="eyebrow" style={{ color: 'var(--accent)', marginBottom: 10, fontSize: 13 }}>
              <LiveDot color="var(--accent)" size={9}/>&nbsp; NOW PICKING · Pick {(state.overall_pick ?? 0) + 1}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <TeamCrest team={currentTeam} size={96}/>
              <div>
                <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 58, letterSpacing: '-0.035em', lineHeight: 0.95 }}>{currentTeam.name}</div>
                {currentTeam.captain_name && (
                  <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 14, color: 'var(--fg-1)', marginTop: 6 }}>© {currentTeam.captain_name}</div>
                )}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <TimerRing seconds={timerRemaining ?? 0} total={state.timer_seconds} size={260}/>
          </div>

          <div style={{ textAlign: 'right' }}>
            {onDeckTeam ? (
              <>
                <div className="eyebrow" style={{ marginBottom: 10, fontSize: 13 }}>ON DECK</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, justifyContent: 'flex-end' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 34, letterSpacing: '-0.03em', lineHeight: 1, color: 'var(--fg-1)' }}>{onDeckTeam.name}</div>
                    <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 13, color: 'var(--fg-2)', marginTop: 6 }}>Round {state.current_round}</div>
                  </div>
                  <TeamCrest team={onDeckTeam} size={64}/>
                </div>
                <div style={{ marginTop: 18, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                  <Badge tone="mute">{totalPicks - (state.overall_pick ?? 0)} picks left</Badge>
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--fg-2)', fontSize: 14 }}>Last pick of the round</div>
            )}
          </div>
        </section>
      )}

      {/* Main stage */}
      <section style={{
        display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 24,
        padding: 28, overflow: 'hidden', position: 'relative', zIndex: 1,
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <div className="eyebrow" style={{ fontSize: 12 }}>Available · Round {state.current_round}</div>
              <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em', marginTop: 2 }}>The board</div>
            </div>
            <div className="mono" style={{ fontSize: 13, color: 'var(--fg-2)' }}>
              {batch.length} on screen · {available.length} total
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, overflow: 'auto', flex: 1 }}>
            {batch.map(p => <PlayerCard key={p.id} player={p} compact size="sm"/>)}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateRows: '1fr auto', gap: 16, minHeight: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <div className="eyebrow" style={{ marginBottom: 10, fontSize: 12 }}>Team rosters</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, overflow: 'auto' }}>
              {teams.map(t => (
                <MiniRoster key={t.id} team={t} picks={picks} rosterSize={roster} isCurrent={t.id === state.current_team_id}/>
              ))}
            </div>
          </div>

          <Panel title="Recent picks" eyebrow="Feed" pad={0} style={{ maxHeight: 220 }}>
            <div style={{ overflow: 'auto', maxHeight: 180 }}>
              {[...picks].reverse().slice(0, 6).map(p => {
                const player = available.find(x => x.id === p.player_id) || { id: p.player_id, name: '(drafted)', position: '', nation: '' };
                const team = teams.find(x => x.id === p.team_id);
                if (!team) return null;
                return <PickFeedRow key={p.id} pick={p} player={{ ...player, name: player.name || '(drafted)' }} team={team} compact/>;
              })}
            </div>
          </Panel>
        </div>
      </section>

      {/* Ticker footer */}
      {picks.length > 0 && (
        <footer style={{
          borderTop: '1px solid var(--line)', background: 'var(--bg-1)',
          padding: '10px 0', overflow: 'hidden', position: 'relative', zIndex: 1,
        }}>
          <div style={{
            display: 'flex', gap: 48, whiteSpace: 'nowrap',
            fontFamily: 'var(--ff-mono)', fontSize: 12, letterSpacing: '0.1em', color: 'var(--fg-1)',
            animation: 'ticker 40s linear infinite',
          }}>
            {[...picks, ...picks].slice(0, 20).map((p, idx) => {
              const player = available.find(x => x.id === p.player_id) || { name: '(player)', is_icon: false };
              const team = teams.find(x => x.id === p.team_id);
              if (!team) return null;
              return (
                <span key={`${p.id}-${idx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: 'var(--fg-3)' }}>#{idx + 1}</span>
                  <span style={{ color: team.color || '#888', fontWeight: 700 }}>{team.name.slice(0, 4).toUpperCase()}</span>
                  <span>◇</span>
                  <span style={{ color: player.is_icon ? 'var(--icon)' : 'var(--fg-0)', fontWeight: 600 }}>{player.name}</span>
                  {p.is_auto && <span style={{ color: 'var(--warn)' }}>[AUTO]</span>}
                  {player.is_icon && <span style={{ color: 'var(--icon)' }}>★</span>}
                </span>
              );
            })}
            {currentTeam && <span style={{ color: 'var(--accent)', fontWeight: 700 }}>◉ LIVE · {currentTeam.name} ON THE CLOCK</span>}
          </div>
        </footer>
      )}
    </div>
  );
}

export default function LiveBoardScreen() {
  const { leagueId } = useParams();
  return <DraftProvider leagueId={leagueId}><LiveBoardInner/></DraftProvider>;
}
