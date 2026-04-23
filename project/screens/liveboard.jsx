// ROS Draft — Public live board (projector/broadcast)
function LiveBoardScreen() {
  const league = window.LEAGUE;
  const teams = window.TEAMS;
  const picks = window.PICKS;
  const currentTeam = teams.find(t => t.id === window.NOW_PICKING);
  const onDeckTeam = teams.find(t => t.id === window.ON_DECK);
  const [remaining, setRemaining] = useState(34);

  useEffect(() => {
    const t = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      width: '100%', height: '100%', background: 'var(--bg-0)',
      display: 'grid', gridTemplateRows: 'auto auto 1fr auto',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* grain + side glows */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(60% 40% at 50% 0%, rgba(0,224,164,0.12), transparent 60%), radial-gradient(50% 30% at 50% 100%, rgba(240,230,200,0.06), transparent 60%)',
      }}/>

      {/* broadcast header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 36px', borderBottom: '1px solid var(--line)',
        background: 'var(--bg-1)', position: 'relative', zIndex: 1,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <RosLogo size={36}/>
          <div style={{ width: 1, height: 34, background: 'var(--line-strong)' }}/>
          <div>
            <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em' }}>{league.name}</div>
            <div className="eyebrow" style={{ fontSize: 12 }}>{league.season} · LIVE</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <PhasePill phase="normal" round={league.round} totalRounds={league.rosterSize} iconRounds={league.iconRounds}/>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '8px 14px', borderRadius: 999,
            background: 'rgba(255,77,94,0.1)', border: '1px solid rgba(255,77,94,0.4)',
          }}>
            <LiveDot color="var(--danger)"/>
            <span style={{ fontFamily: 'var(--ff-mono)', fontWeight: 700, fontSize: 12, letterSpacing: '0.18em', color: 'var(--danger)' }}>ON AIR</span>
          </div>
        </div>
      </header>

      {/* Now picking hero */}
      <section style={{
        display: 'grid', gridTemplateColumns: '1fr auto 1fr',
        gap: 32, padding: '32px 40px', alignItems: 'center',
        background: 'linear-gradient(90deg, rgba(0,224,164,0.12), transparent 40%, transparent 60%, rgba(0,224,164,0.12))',
        borderBottom: '1px solid var(--line)', position: 'relative', zIndex: 1,
      }}>
        {/* left — now picking */}
        <div>
          <div className="eyebrow" style={{ color: 'var(--accent)', marginBottom: 10, fontSize: 13 }}>
            <LiveDot color="var(--accent)" size={9}/> &nbsp;NOW PICKING · Pick {league.overallPick}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <TeamCrest team={currentTeam} size={96}/>
            <div>
              <div style={{
                fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 58,
                letterSpacing: '-0.035em', lineHeight: 0.95, color: 'var(--fg-0)',
              }}>{currentTeam.name}</div>
              <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 14, color: 'var(--fg-1)', marginTop: 6 }}>
                © {currentTeam.captain}
              </div>
            </div>
          </div>
        </div>

        {/* center — big timer */}
        <div style={{ textAlign: 'center' }}>
          <TimerRing seconds={remaining} total={60} size={260}/>
        </div>

        {/* right — on deck */}
        <div style={{ textAlign: 'right' }}>
          <div className="eyebrow" style={{ marginBottom: 10, fontSize: 13 }}>ON DECK</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, justifyContent: 'flex-end' }}>
            <div>
              <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 34, letterSpacing: '-0.03em', lineHeight: 1, color: 'var(--fg-1)' }}>
                {onDeckTeam.name}
              </div>
              <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 13, color: 'var(--fg-2)', marginTop: 6 }}>
                Round {league.round} · snake reverses next
              </div>
            </div>
            <TeamCrest team={onDeckTeam} size={64}/>
          </div>
          <div style={{ marginTop: 18, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Badge tone="mute">↯ Reverse direction</Badge>
            <Badge tone="mute">{50 - league.overallPick + 1} picks left</Badge>
          </div>
        </div>
      </section>

      {/* Main stage — available players + rosters */}
      <section style={{
        display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 24,
        padding: 28, overflow: 'hidden', position: 'relative', zIndex: 1,
      }}>
        {/* Available players */}
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <div className="eyebrow" style={{ fontSize: 12 }}>Available · Round {league.round}</div>
              <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em', marginTop: 2 }}>
                The board
              </div>
            </div>
            <div className="mono" style={{ fontSize: 13, color: 'var(--fg-2)' }}>
              {window.CURRENT_BATCH.length} on screen · {window.AVAILABLE_PLAYERS.length} total
            </div>
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10,
            overflow: 'auto', flex: 1,
          }}>
            {window.CURRENT_BATCH.map(p => (
              <PlayerCard key={p.id} player={p} compact size="sm"/>
            ))}
          </div>
        </div>

        {/* Right — rosters + recent feed */}
        <div style={{ display: 'grid', gridTemplateRows: '1fr auto', gap: 16, minHeight: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <div className="eyebrow" style={{ marginBottom: 10, fontSize: 12 }}>Team rosters</div>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 8, overflow: 'auto',
            }}>
              {teams.map(t => (
                <MiniRoster key={t.id} team={t} picks={picks}
                  rosterSize={league.rosterSize} isCurrent={t.id === window.NOW_PICKING}/>
              ))}
            </div>
          </div>

          <Panel title="Recent picks" eyebrow="Feed" pad={0} style={{ maxHeight: 220 }}>
            <div style={{ overflow: 'auto', maxHeight: 180 }}>
              {[...picks].reverse().slice(0, 6).map(p => {
                const player = window.PLAYERS.find(x => x.id === p.playerId);
                const team = teams.find(x => x.id === p.teamId);
                return <PickFeedRow key={p.overall} pick={p} player={player} team={team} compact/>;
              })}
            </div>
          </Panel>
        </div>
      </section>

      {/* Ticker footer */}
      <footer style={{
        borderTop: '1px solid var(--line)', background: 'var(--bg-1)',
        padding: '10px 0', overflow: 'hidden', position: 'relative', zIndex: 1,
      }}>
        <div style={{
          display: 'flex', gap: 48, whiteSpace: 'nowrap',
          fontFamily: 'var(--ff-mono)', fontSize: 12, letterSpacing: '0.1em', color: 'var(--fg-1)',
          animation: 'ticker 40s linear infinite',
        }}>
          {[...picks].slice(-10).map(p => {
            const player = window.PLAYERS.find(x => x.id === p.playerId);
            const team = teams.find(x => x.id === p.teamId);
            return (
              <span key={p.overall} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: 'var(--fg-3)' }}>#{p.overall}</span>
                <span style={{ color: team.cap, fontWeight: 700 }}>{team.short}</span>
                <span>◇</span>
                <span style={{ color: p.isIcon ? 'var(--icon)' : 'var(--fg-0)', fontWeight: 600 }}>{player.name}</span>
                {p.auto && <span style={{ color: 'var(--warn)' }}>[AUTO]</span>}
                {p.isIcon && <span style={{ color: 'var(--icon)' }}>★</span>}
              </span>
            );
          })}
          <span style={{ color: 'var(--accent)', fontWeight: 700 }}>◉ LIVE · {currentTeam.name} ON THE CLOCK</span>
        </div>
      </footer>

      <style>{`
        @keyframes ticker {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

function MiniRoster({ team, picks, rosterSize, isCurrent }) {
  const mine = picks.filter(p => p.teamId === team.id);
  const filled = mine.length;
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
        <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>{filled}<span style={{ color: 'var(--fg-3)' }}>/{rosterSize}</span></span>
      </div>
      <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        {[...Array(rosterSize)].map((_, i) => {
          const p = mine[i];
          return (
            <div key={i} style={{
              width: 20, height: 4, borderRadius: 2,
              background: p ? (p.isIcon ? 'var(--icon)' : team.cap) : 'rgba(255,255,255,0.08)',
            }}/>
          );
        })}
      </div>
    </div>
  );
}

window.LiveBoardScreen = LiveBoardScreen;
