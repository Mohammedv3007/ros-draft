// ROS Draft — Viewer page (logged-in spectator)
function ViewerScreen() {
  const league = window.LEAGUE;
  const teams = window.TEAMS;
  const picks = window.PICKS;
  const currentTeam = teams.find(t => t.id === window.NOW_PICKING);
  const [remaining, setRemaining] = useState(34);

  useEffect(() => {
    const t = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      width: '100%', height: '100%', background: 'var(--bg-0)',
      display: 'grid', gridTemplateRows: 'auto 1fr', overflow: 'hidden',
    }}>
      <header style={{
        display: 'flex', alignItems: 'center', gap: 16,
        padding: '12px 24px', background: 'var(--bg-1)', borderBottom: '1px solid var(--line)',
      }}>
        <RosLogo size={22}/>
        <div style={{ width: 1, height: 22, background: 'var(--line-strong)' }}/>
        <div>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 13 }}>{league.name}</div>
          <div className="eyebrow">Viewing as · harbor_fan</div>
        </div>
        <PhasePill phase="normal" round={league.round} totalRounds={league.rosterSize} iconRounds={league.iconRounds}/>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
          <Btn kind="subtle" size="sm">Follow: Harbor Rangers ★</Btn>
          <Btn kind="ghost" size="sm">Sign out</Btn>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', overflow: 'hidden' }}>
        <main style={{ overflow: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Now picking summary — lighter than captain page */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'auto 1fr auto',
            gap: 24, padding: 20, alignItems: 'center',
            background: 'var(--bg-1)', border: '1px solid var(--line)',
            borderRadius: 'var(--r-lg)',
          }}>
            <TimerRing seconds={remaining} total={60} size={120} label={false}/>
            <div>
              <div className="eyebrow" style={{ color: 'var(--accent)', marginBottom: 6 }}>
                <LiveDot color="var(--accent)" size={7}/> &nbsp;Now picking
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <TeamCrest team={currentTeam} size={48}/>
                <div>
                  <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 26, letterSpacing: '-0.02em' }}>{currentTeam.name}</div>
                  <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 12, color: 'var(--fg-2)' }}>© {currentTeam.captain} · Pick {league.overallPick} of {league.totalPicks}</div>
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="eyebrow">Round</div>
              <div className="mono" style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.03em' }}>{league.round} / {league.rosterSize}</div>
            </div>
          </div>

          {/* Standings-style roster overview */}
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
              <div className="eyebrow">Standings · picks made</div>
              <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 12, color: 'var(--fg-2)' }}>Live · updates instantly</div>
            </div>
            <div style={{
              background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 'var(--r-lg)', overflow: 'hidden',
            }}>
              {teams.map((t, i) => {
                const mine = picks.filter(p => p.teamId === t.id);
                const iconCount = mine.filter(p => p.isIcon).length;
                return (
                  <div key={t.id} style={{
                    display: 'grid', gridTemplateColumns: '28px 36px 1fr auto auto auto',
                    gap: 14, padding: '14px 18px', alignItems: 'center',
                    borderBottom: i < teams.length - 1 ? '1px solid var(--line)' : 'none',
                    background: t.id === window.NOW_PICKING ? 'var(--accent-wash)' : 'transparent',
                  }}>
                    <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)' }}>0{i+1}</span>
                    <TeamCrest team={t} size={36}/>
                    <div>
                      <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 15 }}>{t.name}</div>
                      <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-2)' }}>© {t.captain}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 3 }}>
                      {[...Array(league.rosterSize)].map((_, j) => {
                        const p = mine[j];
                        return (
                          <div key={j} style={{
                            width: 10, height: 24, borderRadius: 2,
                            background: p ? (p.isIcon ? 'var(--icon)' : t.cap) : 'rgba(255,255,255,0.06)',
                          }}/>
                        );
                      })}
                    </div>
                    <div className="mono" style={{ fontSize: 14, fontWeight: 700, width: 50, textAlign: 'right' }}>
                      {mine.length}<span style={{ color: 'var(--fg-3)' }}>/{league.rosterSize}</span>
                    </div>
                    <div style={{ width: 80, textAlign: 'right' }}>
                      {iconCount > 0 && <Badge tone="icon">★ {iconCount}</Badge>}
                      {t.id === window.NOW_PICKING && <Badge tone="accent">On clock</Badge>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent picks */}
          <Panel title="Recent picks" eyebrow="Feed" pad={0}>
            <div style={{ maxHeight: 320, overflow: 'auto' }}>
              {[...picks].reverse().slice(0, 10).map(p => {
                const player = window.PLAYERS.find(x => x.id === p.playerId);
                const team = teams.find(x => x.id === p.teamId);
                return <PickFeedRow key={p.overall} pick={p} player={player} team={team}/>;
              })}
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

window.ViewerScreen = ViewerScreen;
