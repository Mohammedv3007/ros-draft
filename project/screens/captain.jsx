// ROS Draft — Captain draft page (the main interactive prototype)
function CaptainScreen({ myTeamId = 'GLF', timerSeconds, rosterSize }) {
  const league = window.LEAGUE;
  const teams = window.TEAMS;
  const picks = window.PICKS;
  const me = teams.find(t => t.id === myTeamId);
  const pickSeconds = timerSeconds ?? league.pickSeconds;
  const roster = rosterSize ?? league.rosterSize;

  const [currentTeamId, setCurrentTeamId] = useState(window.NOW_PICKING);
  const [myPicks, setMyPicks] = useState(picks);
  const [batch, setBatch] = useState(window.CURRENT_BATCH);
  const [remaining, setRemaining] = useState(pickSeconds);
  const [paused, setPaused] = useState(false);
  const [hoverId, setHover] = useState(null);
  const [chatOpen, setChatOpen] = useState(true);
  const [announcing, setAnnouncing] = useState(null); // { player, team, auto }
  const [rouletteIdx, setRouletteIdx] = useState(null);

  const isMyTurn = currentTeamId === myTeamId;
  const currentTeam = teams.find(t => t.id === currentTeamId);

  // Reset when timer prop changes via tweaks
  useEffect(() => setRemaining(pickSeconds), [pickSeconds]);

  // Timer
  useEffect(() => {
    if (paused || announcing) return;
    const t = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, [paused, announcing]);

  // Auto-pick when timer hits zero
  useEffect(() => {
    if (remaining === 0 && !announcing && batch.length) {
      doAutoPick();
    }
  }, [remaining]);

  const advanceTurn = () => {
    // simple ring rotation through snake order
    const order = teams.map(t => t.id);
    const idx = order.indexOf(currentTeamId);
    const next = order[(idx + 1) % order.length];
    setCurrentTeamId(next);
    setRemaining(pickSeconds);
  };

  const commitPick = (player, auto = false) => {
    const newPick = {
      overall: myPicks.length + 1,
      round: league.round,
      inRound: 3,
      teamId: currentTeamId,
      playerId: player.id,
      isIcon: player.icon,
      auto,
      ts: Date.now(),
    };
    setAnnouncing({ player, team: currentTeam, auto });
    setTimeout(() => {
      setMyPicks(p => [...p, newPick]);
      setBatch(b => b.filter(x => x.id !== player.id));
      setAnnouncing(null);
      advanceTurn();
    }, 2200);
  };

  const doAutoPick = () => {
    // roulette cycle for 2.5s, then land
    let i = 0;
    const total = batch.length;
    const target = Math.floor(Math.random() * total);
    let elapsed = 0;
    const tick = () => {
      elapsed += 1;
      const slowdown = Math.min(300, 60 + elapsed * 12);
      setRouletteIdx(i % total);
      i++;
      if (elapsed < 26 || i % total !== target) {
        setTimeout(tick, slowdown);
      } else {
        setTimeout(() => {
          setRouletteIdx(null);
          commitPick(batch[target], true);
        }, 450);
      }
    };
    tick();
  };

  return (
    <div style={{
      width: '100%', height: '100%', background: 'var(--bg-0)',
      display: 'grid',
      gridTemplateColumns: chatOpen ? '1fr 320px' : '1fr 0px',
      gridTemplateRows: 'auto 1fr',
      overflow: 'hidden', transition: 'grid-template-columns .25s',
    }}>
      {/* Top bar — full width */}
      <header style={{
        gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 16,
        padding: '12px 24px', background: 'var(--bg-1)', borderBottom: '1px solid var(--line)', zIndex: 3,
      }}>
        <RosLogo size={22} showWord={true}/>
        <div style={{ width: 1, height: 22, background: 'var(--line-strong)' }}/>
        <div>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 13 }}>{league.name}</div>
          <div className="eyebrow">You are · {me.name}</div>
        </div>
        <PhasePill phase={paused ? 'paused' : 'normal'} round={league.round} totalRounds={roster} iconRounds={league.iconRounds}/>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 12px 4px 4px', background: 'var(--bg-2)', borderRadius: 999, border: '1px solid var(--line)' }}>
            <TeamCrest team={me} size={26}/>
            <span style={{ fontSize: 12.5, fontWeight: 600 }}>{me.captain}</span>
          </div>
          <Btn kind="subtle" size="sm" icon={<span>💬</span>} onClick={() => setChatOpen(o => !o)}>{chatOpen ? 'Hide chat' : 'Chat'}</Btn>
        </div>
      </header>

      {/* Main stage */}
      <main style={{ overflow: 'auto', padding: 20, position: 'relative', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Hero strip — whose turn + timer */}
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
          transition: 'all .3s',
          overflow: 'hidden',
        }}>
          {/* left — on clock */}
          <div>
            <div className="eyebrow" style={{ color: isMyTurn ? 'var(--accent)' : 'var(--fg-2)', marginBottom: 8 }}>
              <LiveDot color={isMyTurn ? 'var(--accent)' : 'var(--fg-2)'} size={7}/> &nbsp;On the clock
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <TeamCrest team={currentTeam} size={56}/>
              <div>
                <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 32, letterSpacing: '-0.03em', lineHeight: 1 }}>
                  {isMyTurn ? (
                    <><span style={{ color: 'var(--accent)' }}>You&apos;re up.</span></>
                  ) : currentTeam.name}
                </div>
                <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 12, color: 'var(--fg-2)', marginTop: 6 }}>
                  Pick {myPicks.length + 1} of {league.totalPicks} · Round {league.round}
                </div>
              </div>
            </div>
          </div>

          {/* center — timer ring */}
          <div>
            <TimerRing seconds={remaining} total={pickSeconds} size={170}/>
          </div>

          {/* right — actions / waiting state */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
            {isMyTurn ? (
              <>
                <div className="eyebrow" style={{ color: 'var(--accent)' }}>Your move</div>
                <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 15, color: 'var(--fg-1)', textAlign: 'right' }}>
                  Choose from the batch below.<br/>
                  <span style={{ color: 'var(--fg-2)', fontSize: 13 }}>We&apos;ll auto-pick at 0:00.</span>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <Btn kind="ghost" size="sm" onClick={() => setPaused(p => !p)}>{paused ? '▶ Resume' : '❚❚ Pause'}</Btn>
                  <Btn kind="ghost" size="sm" onClick={doAutoPick}>✦ Auto-pick now</Btn>
                </div>
              </>
            ) : (
              <>
                <div className="eyebrow">You&apos;re on deck</div>
                <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 16, color: 'var(--fg-1)', textAlign: 'right' }}>
                  Keep scouting —<br/>
                  <span style={{ color: 'var(--fg-2)' }}>your pick is in 2 turns.</span>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span className="eyebrow">Queue:</span>
                  <Badge tone="neutral">Ndiaye</Badge>
                  <Badge tone="neutral">Bouchard</Badge>
                  <Badge tone="mute">+2</Badge>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Available batch */}
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
            <div>
              <div className="eyebrow">Current batch · {batch.length} available</div>
              <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 18, letterSpacing: '-0.01em', marginTop: 2 }}>
                Pick a player
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <FilterChip active>All</FilterChip>
              <FilterChip>GK</FilterChip>
              <FilterChip>DF</FilterChip>
              <FilterChip>MF</FilterChip>
              <FilterChip>FW</FilterChip>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
            {batch.map((p, i) => (
              <PlayerCard
                key={p.id}
                player={p}
                pickable={isMyTurn && !announcing}
                rouletteHot={rouletteIdx !== null && rouletteIdx === i}
                onPick={() => commitPick(p)}
              />
            ))}
          </div>
        </div>

        {/* All rosters strip */}
        <div>
          <div className="eyebrow" style={{ marginBottom: 10 }}>League rosters</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
            {teams.map(t => (
              <TeamRoster key={t.id} team={t} picks={myPicks} allPlayers={window.PLAYERS}
                rosterSize={roster} isCurrent={t.id === currentTeamId}/>
            ))}
          </div>
        </div>

        {/* Announce overlay */}
        {announcing && <PickAnnouncement {...announcing}/>}
      </main>

      {/* Chat rail */}
      {chatOpen && (
        <aside style={{ gridRow: '2', background: 'var(--bg-1)', borderLeft: '1px solid var(--line)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <ChatPanel/>
        </aside>
      )}
    </div>
  );
}

function FilterChip({ children, active }) {
  return (
    <button style={{
      padding: '5px 11px', borderRadius: 999,
      background: active ? 'var(--accent-wash)' : 'transparent',
      border: `1px solid ${active ? 'var(--accent)' : 'var(--line-strong)'}`,
      color: active ? 'var(--accent)' : 'var(--fg-1)',
      fontFamily: 'var(--ff-mono)', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em',
    }}>{children}</button>
  );
}

function PickAnnouncement({ player, team, auto }) {
  return (
    <div style={{
      position: 'absolute', inset: 0, background: 'rgba(7,9,13,0.85)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10,
      animation: 'slide-up 0.3s',
    }}>
      <div style={{
        padding: '32px 48px', background: 'var(--bg-1)',
        border: `2px solid ${player.icon ? 'var(--icon)' : 'var(--accent)'}`,
        borderRadius: 'var(--r-xl)',
        boxShadow: player.icon ? '0 0 80px var(--icon-glow)' : '0 0 80px var(--accent-glow)',
        textAlign: 'center', minWidth: 440,
      }}>
        <div className="eyebrow" style={{ color: player.icon ? 'var(--icon)' : 'var(--accent)', marginBottom: 10 }}>
          {auto ? '⟲ Auto-pick' : '◉ Pick confirmed'}{player.icon && ' · ICON PLAYER'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, marginBottom: 14 }}>
          <PlayerAvatar player={player} size={80} rounded="lg"/>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 30, letterSpacing: '-0.02em' }}>{player.name}</div>
            <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 12, color: 'var(--fg-2)' }}>{player.position} · {player.nation} · Age {player.age}</div>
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

function ChatPanel() {
  const [text, setText] = useState('');
  const [msgs, setMsgs] = useState(window.CHAT);
  const send = () => {
    if (!text.trim()) return;
    setMsgs(m => [...m, { id: Date.now(), user: 'gulf_boss', role: 'captain', text, mins: 0 }]);
    setText('');
  };
  return (
    <>
      <header style={{ padding: '14px 16px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 14 }}>Public chat</div>
          <div className="eyebrow">34 online</div>
        </div>
        <LiveDot color="var(--accent)" size={8}/>
      </header>
      <div style={{ flex: 1, overflow: 'auto', padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {msgs.map(m => {
          const color = m.role === 'mod' ? 'var(--warn)' : m.role === 'captain' ? 'var(--accent)' : 'var(--fg-2)';
          return (
            <div key={m.id} style={{ fontSize: 13, lineHeight: 1.4 }}>
              <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 10.5, color, fontWeight: 700, marginRight: 6, letterSpacing: '0.04em' }}>{m.user}</span>
              {m.role === 'mod' && <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, color: 'var(--warn)', border: '1px solid var(--warn)', padding: '1px 5px', borderRadius: 3, marginRight: 6 }}>MOD</span>}
              <span style={{ color: 'var(--fg-1)' }}>{m.text}</span>
              <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 10, color: 'var(--fg-3)', marginTop: 2 }}>{m.mins}m ago</div>
            </div>
          );
        })}
      </div>
      <div style={{ padding: 12, borderTop: '1px solid var(--line)', display: 'flex', gap: 8 }}>
        <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Say something…"
          style={{ flex: 1, height: 36, padding: '0 12px', background: 'var(--bg-2)', border: '1px solid var(--line-strong)', borderRadius: 'var(--r-sm)', color: 'var(--fg-0)', fontSize: 13, outline: 'none' }}/>
        <Btn kind="primary" size="sm" onClick={send}>↵</Btn>
      </div>
    </>
  );
}

window.CaptainScreen = CaptainScreen;
