import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { apiMakePick } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { DraftProvider, useDraft } from '../context/DraftContext.jsx';
import RosLogo from '../components/RosLogo.jsx';
import PhasePill from '../components/PhasePill.jsx';
import TeamCrest from '../components/TeamCrest.jsx';
import PlayerCard from '../components/PlayerCard.jsx';
import PlayerAvatar from '../components/PlayerAvatar.jsx';
import TeamRoster from '../components/TeamRoster.jsx';
import TimerRing from '../components/TimerRing.jsx';
import FilterChip from '../components/FilterChip.jsx';
import LiveDot from '../components/LiveDot.jsx';
import Btn from '../components/Btn.jsx';
import ChatPanel from '../components/ChatPanel.jsx';

const POSITIONS = ['All', 'GK', 'DF', 'MF', 'FW'];

function PickAnnouncement({ player, team, auto, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2400);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{
      position: 'absolute', inset: 0, background: 'rgba(7,9,13,0.88)',
      backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
      justifyContent: 'center', zIndex: 10, animation: 'fade-in 0.25s',
    }}>
      <div style={{
        padding: '32px 48px', background: 'var(--bg-1)',
        border: `2px solid ${player.is_icon ? 'var(--icon)' : 'var(--accent)'}`,
        borderRadius: 'var(--r-xl)',
        boxShadow: player.is_icon ? '0 0 80px var(--icon-glow)' : '0 0 80px var(--accent-glow)',
        textAlign: 'center', minWidth: 440, animation: 'slide-up 0.3s',
      }}>
        <div className="eyebrow" style={{ color: player.is_icon ? 'var(--icon)' : 'var(--accent)', marginBottom: 10 }}>
          {auto ? '⟲ Auto-pick' : '◉ Pick confirmed'}{player.is_icon && ' · ICON PLAYER'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, marginBottom: 14 }}>
          <PlayerAvatar player={player} size={80} rounded="lg"/>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 30, letterSpacing: '-0.02em' }}>{player.name}</div>
            <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 12, color: 'var(--fg-2)' }}>{player.position}{player.nation ? ` · ${player.nation}` : ''}</div>
          </div>
        </div>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 10,
          padding: '10px 16px', borderRadius: 999,
          background: 'var(--bg-2)', border: '1px solid var(--line-strong)',
        }}>
          <TeamCrest team={team} size={26} flat/>
          <span style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 14 }}>→ {team.name}</span>
        </div>
      </div>
    </div>
  );
}

function CaptainInner() {
  const { leagueId } = useParams();
  const { token, user } = useAuth();
  const { league, teams, state, picks, available, batch, timerRemaining, autopickInfo, currentTeam } = useDraft();

  const [announcing, setAnnouncing] = useState(null);
  const [rouletteIdx, setRouletteIdx] = useState(null);
  const [posFilter, setPosFilter] = useState('All');
  const [chatOpen, setChatOpen] = useState(true);
  const [err, setErr] = useState('');
  const rouletteRef = useRef(null);

  const myTeam = teams.find(t => t.id === user?.team_id);
  const isMyTurn = state?.current_team_id === user?.team_id;
  const roster = league?.roster_size ?? 10;

  const filteredBatch = posFilter === 'All' ? batch : batch.filter(p => p.position === posFilter);

  // Handle autopick animation triggered by server
  useEffect(() => {
    if (!autopickInfo) return;
    const targetIdx = batch.findIndex(p => p.id === autopickInfo.playerId);
    if (targetIdx < 0) return;

    let i = 0;
    const total = batch.length;
    let elapsed = 0;

    const tick = () => {
      elapsed++;
      const slowdown = Math.min(300, 60 + elapsed * 12);
      setRouletteIdx(i % total);
      i++;
      if (elapsed < 20 || i % total !== targetIdx) {
        rouletteRef.current = setTimeout(tick, slowdown);
      } else {
        rouletteRef.current = setTimeout(() => {
          setRouletteIdx(null);
          const player = batch[targetIdx];
          const team = teams.find(t => t.id === autopickInfo.teamId);
          if (player && team) setAnnouncing({ player, team, auto: true });
        }, 450);
      }
    };
    tick();

    return () => { if (rouletteRef.current) clearTimeout(rouletteRef.current); };
  }, [autopickInfo]);

  const makePick = async (player) => {
    if (!isMyTurn || announcing) return;
    try {
      await apiMakePick(leagueId, player.id, token);
      setAnnouncing({ player, team: myTeam, auto: false });
    } catch (e) {
      setErr(e.message);
    }
  };

  if (!state || !myTeam) {
    return <div style={{ padding: 40, color: 'var(--fg-2)' }}>Loading draft…</div>;
  }

  return (
    <div style={{
      width: '100vw', height: '100vh', background: 'var(--bg-0)',
      display: 'grid',
      gridTemplateColumns: chatOpen ? '1fr 320px' : '1fr',
      gridTemplateRows: 'auto 1fr',
      overflow: 'hidden', transition: 'grid-template-columns .25s',
    }}>
      <header style={{
        gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 16,
        padding: '12px 24px', background: 'var(--bg-1)', borderBottom: '1px solid var(--line)', zIndex: 3,
      }}>
        <RosLogo size={22}/>
        <div style={{ width: 1, height: 22, background: 'var(--line-strong)' }}/>
        <div>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 13 }}>{league?.name}</div>
          <div className="eyebrow">You are · {myTeam.name}</div>
        </div>
        <PhasePill phase={state.status} round={state.current_round} totalRounds={roster} iconRounds={state.icon_rounds_total}/>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 12px 4px 4px', background: 'var(--bg-2)', borderRadius: 999, border: '1px solid var(--line)' }}>
            <TeamCrest team={myTeam} size={26}/>
            <span style={{ fontSize: 12.5, fontWeight: 600 }}>{myTeam.name}</span>
          </div>
          <Btn kind="subtle" size="sm" icon={<span>💬</span>} onClick={() => setChatOpen(o => !o)}>
            {chatOpen ? 'Hide chat' : 'Chat'}
          </Btn>
        </div>
      </header>

      <main style={{ overflow: 'auto', padding: 20, position: 'relative', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {err && (
          <div style={{ padding: '8px 14px', background: 'rgba(255,77,94,0.12)', border: '1px solid rgba(255,77,94,0.4)', borderRadius: 'var(--r-sm)', color: 'var(--danger)', fontSize: 13 }}>
            {err} <button onClick={() => setErr('')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', marginLeft: 8 }}>✕</button>
          </div>
        )}

        {/* Hero strip */}
        <div style={{
          position: 'relative',
          display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 24,
          padding: '24px 28px', alignItems: 'center',
          background: isMyTurn
            ? 'linear-gradient(120deg, rgba(0,224,164,0.18), rgba(0,224,164,0.04) 50%, transparent), var(--bg-1)'
            : 'linear-gradient(120deg, rgba(255,255,255,0.04), transparent 50%), var(--bg-1)',
          border: `1px solid ${isMyTurn ? 'var(--accent)' : 'var(--line)'}`,
          borderRadius: 'var(--r-lg)',
          boxShadow: isMyTurn ? '0 0 40px var(--accent-glow)' : 'var(--shadow-2)',
          transition: 'all .3s', overflow: 'hidden',
        }}>
          <div>
            <div className="eyebrow" style={{ color: isMyTurn ? 'var(--accent)' : 'var(--fg-2)', marginBottom: 8 }}>
              <LiveDot color={isMyTurn ? 'var(--accent)' : 'var(--fg-2)'} size={7}/>&nbsp; On the clock
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <TeamCrest team={currentTeam} size={56}/>
              <div>
                <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 32, letterSpacing: '-0.03em', lineHeight: 1 }}>
                  {isMyTurn ? <span style={{ color: 'var(--accent)' }}>You're up.</span> : currentTeam?.name}
                </div>
                <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 12, color: 'var(--fg-2)', marginTop: 6 }}>
                  Pick {(state.overall_pick ?? 0) + 1} · Round {state.current_round ?? 1}
                </div>
              </div>
            </div>
          </div>

          <TimerRing seconds={timerRemaining ?? 0} total={state.timer_seconds} size={170}/>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
            {isMyTurn ? (
              <>
                <div className="eyebrow" style={{ color: 'var(--accent)' }}>Your move</div>
                <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 15, color: 'var(--fg-1)', textAlign: 'right' }}>
                  Choose from the batch below.<br/>
                  <span style={{ color: 'var(--fg-2)', fontSize: 13 }}>We'll auto-pick at 0:00.</span>
                </div>
              </>
            ) : (
              <>
                <div className="eyebrow">Waiting…</div>
                <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 16, color: 'var(--fg-1)', textAlign: 'right' }}>
                  Keep scouting —<br/>
                  <span style={{ color: 'var(--fg-2)' }}>your turn is coming.</span>
                </div>
              </>
            )}
          </div>
        </div>

        {state.status === 'pending' && (
          <div style={{ padding: 24, background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 'var(--r-lg)', textAlign: 'center', color: 'var(--fg-2)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>⏳</div>
            <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 18 }}>Draft hasn't started yet</div>
            <div style={{ fontSize: 14, marginTop: 6 }}>The moderator will start the draft shortly.</div>
          </div>
        )}

        {state.status === 'paused' && (
          <div style={{ padding: 16, background: 'rgba(255,181,71,0.08)', border: '1px solid rgba(255,181,71,0.3)', borderRadius: 'var(--r-md)', color: 'var(--warn)', textAlign: 'center', fontFamily: 'var(--ff-mono)', fontSize: 13 }}>
            ❚❚ Draft is paused — waiting for moderator to resume
          </div>
        )}

        {/* Available batch */}
        {['icon', 'draft'].includes(state.status) && (
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
              <div>
                <div className="eyebrow">Current batch · {filteredBatch.length} shown</div>
                <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 18, letterSpacing: '-0.01em', marginTop: 2 }}>
                  {isMyTurn ? 'Pick a player' : 'Available players'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {POSITIONS.map(pos => (
                  <FilterChip key={pos} active={posFilter === pos} onClick={() => setPosFilter(pos)}>{pos}</FilterChip>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
              {filteredBatch.map((p, i) => (
                <PlayerCard
                  key={p.id}
                  player={p}
                  pickable={isMyTurn && !announcing}
                  rouletteHot={rouletteIdx !== null && rouletteIdx === i}
                  onPick={() => makePick(p)}
                />
              ))}
              {filteredBatch.length === 0 && (
                <div style={{ gridColumn: '1/-1', padding: 24, textAlign: 'center', color: 'var(--fg-3)', fontSize: 14 }}>
                  No players match this filter.
                </div>
              )}
            </div>
          </div>
        )}

        {/* League rosters */}
        <div>
          <div className="eyebrow" style={{ marginBottom: 10 }}>League rosters</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
            {teams.map(t => (
              <TeamRoster key={t.id} team={t} picks={picks} allPlayers={available} rosterSize={roster} isCurrent={t.id === state.current_team_id}/>
            ))}
          </div>
        </div>

        {announcing && (
          <PickAnnouncement
            {...announcing}
            onDone={() => setAnnouncing(null)}
          />
        )}
      </main>

      {chatOpen && (
        <aside style={{ gridRow: '2', background: 'var(--bg-1)', borderLeft: '1px solid var(--line)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <ChatPanel/>
        </aside>
      )}
    </div>
  );
}

export default function CaptainScreen() {
  const { leagueId } = useParams();
  return <DraftProvider leagueId={leagueId}><CaptainInner/></DraftProvider>;
}
