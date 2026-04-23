// ROS Draft — Moderator dashboard
function ModeratorScreen() {
  const league = window.LEAGUE;
  const teams = window.TEAMS;
  const picks = window.PICKS;
  const currentTeam = teams.find(t => t.id === window.NOW_PICKING);
  const onDeckTeam = teams.find(t => t.id === window.ON_DECK);
  const [timerVal, setTimerVal] = useState(league.pickSeconds);
  const [paused, setPaused] = useState(false);

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'grid', gridTemplateRows: 'auto 1fr', overflow: 'hidden' }}>
      {/* Top bar */}
      <header style={{
        display: 'flex', alignItems: 'center', gap: 20, padding: '12px 24px',
        background: 'var(--bg-1)', borderBottom: '1px solid var(--line)',
      }}>
        <RosLogo size={24}/>
        <div style={{ width: 1, height: 22, background: 'var(--line-strong)' }}/>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 14 }}>{league.name}</div>
          <div className="eyebrow">{league.season} · Moderator console</div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
          <PhasePill phase={paused ? 'paused' : 'normal'} round={league.round} totalRounds={league.rosterSize} iconRounds={league.iconRounds}/>
          <Btn kind="ghost" size="sm" icon={<span>🖥</span>}>Open live board</Btn>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 10px 4px 4px', background: 'var(--bg-2)', borderRadius: 999, border: '1px solid var(--line)' }}>
            <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--accent)', color: 'var(--bg-0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>RM</div>
            <span style={{ fontSize: 12.5 }}>ref_mike</span>
          </div>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 340px', height: '100%', overflow: 'hidden' }}>
        {/* Left rail — nav */}
        <aside style={{ background: 'var(--bg-1)', borderRight: '1px solid var(--line)', padding: 16, overflow: 'auto' }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Control</div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[
              ['◉ Draft console', true],
              ['⛃ Teams', false],
              ['⚽ Players', false],
              ['⇅ Draft order', false],
              ['⌨ Users', false],
              ['↥ CSV import', false],
              ['⚙ League settings', false],
              ['⏱ Timer rules', false],
              ['◷ Event log', false],
            ].map(([label, active]) => (
              <button key={label} style={{
                padding: '9px 11px', borderRadius: 'var(--r-sm)',
                textAlign: 'left', fontSize: 13.5,
                background: active ? 'var(--accent-wash)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--fg-1)',
                border: `1px solid ${active ? 'rgba(0,224,164,0.25)' : 'transparent'}`,
              }}>{label}</button>
            ))}
          </nav>

          <div className="eyebrow" style={{ marginTop: 22, marginBottom: 10 }}>Snake order · R{league.round}</div>
          <OrderList teams={teams} currentId={window.NOW_PICKING} onDeckId={window.ON_DECK} round={league.round}/>
        </aside>

        {/* Center — main controls */}
        <main style={{ padding: 20, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* On-clock bar */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 20,
            padding: 20, borderRadius: 'var(--r-lg)',
            background: 'linear-gradient(90deg, var(--accent-wash), transparent 60%), var(--bg-1)',
            border: '1px solid rgba(0,224,164,0.28)', boxShadow: '0 0 32px var(--accent-glow)', alignItems: 'center',
          }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <TeamCrest team={currentTeam} size={64}/>
              <div>
                <div className="eyebrow" style={{ color: 'var(--accent)', marginBottom: 4 }}>◉ On the clock · Pick {league.overallPick}</div>
                <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 24, letterSpacing: '-0.02em' }}>{currentTeam.name}</div>
                <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 12, color: 'var(--fg-2)' }}>© {currentTeam.captain} · On deck: {onDeckTeam.name}</div>
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <TimerRing seconds={timerVal} total={league.pickSeconds} size={130} label={false}/>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Btn kind="primary" size="md" onClick={() => setPaused(p => !p)} icon={paused ? <span>▶</span> : <span>❚❚</span>}>
                {paused ? 'Resume draft' : 'Pause draft'}
              </Btn>
              <div style={{ display: 'flex', gap: 6 }}>
                <Btn kind="ghost" size="sm" icon={<span>↺</span>}>Undo last</Btn>
                <Btn kind="ghost" size="sm" icon={<span>⇥</span>}>Skip turn</Btn>
              </div>
              <Btn kind="ghost" size="sm" danger icon={<span>⚠</span>}>Reset draft</Btn>
            </div>
          </div>

          {/* Status grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              ['Round', `${league.round} / ${league.rosterSize}`, 'Snake · reverse dir'],
              ['Pick', `${league.overallPick} / ${league.totalPicks}`, `${league.totalPicks - league.overallPick + 1} remaining`],
              ['Phase', 'Snake Draft', `Icon rounds: 1–${league.iconRounds} ✓`],
              ['Auto-picks', '1', 'Round 2 · SAL'],
            ].map(([k, v, sub]) => (
              <div key={k} style={{ padding: 14, background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)' }}>
                <div className="eyebrow" style={{ marginBottom: 6 }}>{k}</div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.03em' }}>{v}</div>
                <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-2)', marginTop: 2 }}>{sub}</div>
              </div>
            ))}
          </div>

          {/* Timer + order controls */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Panel title="Pick timer" eyebrow="Set globally or this round only">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10 }}>
                <div className="mono" style={{ fontSize: 36, fontWeight: 700, color: 'var(--accent)', letterSpacing: '-0.04em' }}>{timerVal}<span style={{ fontSize: 14, color: 'var(--fg-2)', marginLeft: 4 }}>sec</span></div>
                <div style={{ flex: 1 }}>
                  <input type="range" min="15" max="180" step="5" value={timerVal}
                    onChange={e => setTimerVal(+e.target.value)}
                    style={{ width: '100%', accentColor: 'var(--accent)' }}/>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--ff-mono)', fontSize: 10, color: 'var(--fg-3)', marginTop: 4 }}>
                    <span>15s</span><span>60s</span><span>180s</span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {[30, 45, 60, 90, 120].map(v => (
                  <Btn key={v} kind="ghost" size="sm" onClick={() => setTimerVal(v)}
                    style={{ background: timerVal === v ? 'var(--accent-wash)' : undefined, borderColor: timerVal === v ? 'var(--accent)' : undefined }}>{v}s</Btn>
                ))}
              </div>
            </Panel>

            <Panel title="Quick actions" eyebrow="Mid-draft overrides">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <Btn kind="ghost" size="md" icon={<span>⛭</span>}>Next batch</Btn>
                <Btn kind="ghost" size="md" icon={<span>✎</span>}>Manual pick…</Btn>
                <Btn kind="ghost" size="md" icon={<span>⇄</span>}>Swap order</Btn>
                <Btn kind="ghost" size="md" icon={<span>✦</span>}>Force auto-pick</Btn>
              </div>
            </Panel>
          </div>

          {/* Recent picks */}
          <Panel
            title="Recent picks"
            eyebrow={`Log · ${picks.length} of ${league.totalPicks}`}
            right={<Btn kind="subtle" size="sm">View all ↗</Btn>}
            pad={0}
          >
            <div style={{ maxHeight: 240, overflow: 'auto' }}>
              {[...picks].reverse().slice(0, 10).map(p => {
                const player = window.PLAYERS.find(x => x.id === p.playerId);
                const team = teams.find(x => x.id === p.teamId);
                return <PickFeedRow key={p.overall} pick={p} player={player} team={team}/>;
              })}
            </div>
          </Panel>
        </main>

        {/* Right rail — live roster overview */}
        <aside style={{ background: 'var(--bg-1)', borderLeft: '1px solid var(--line)', padding: 16, overflow: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div className="eyebrow">Live rosters</div>
            <Btn kind="subtle" size="sm">Expand ↗</Btn>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {teams.map(t => (
              <TeamRoster key={t.id} team={t} picks={picks} allPlayers={window.PLAYERS}
                rosterSize={league.rosterSize} isCurrent={t.id === window.NOW_PICKING}/>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

function OrderList({ teams, currentId, onDeckId, round }) {
  // R4 = even → reverse
  const seq = round % 2 === 0 ? [...teams].reverse() : teams;
  const curIdx = seq.findIndex(t => t.id === currentId);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {seq.map((t, i) => {
        const state = i < curIdx ? 'done' : t.id === currentId ? 'current' : t.id === onDeckId ? 'ondeck' : 'upcoming';
        return (
          <div key={t.id} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6,
            background: state === 'current' ? 'var(--accent-wash)' : 'transparent',
            border: `1px solid ${state === 'current' ? 'var(--accent)' : 'transparent'}`,
            opacity: state === 'done' ? 0.4 : 1,
          }}>
            <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)', width: 14 }}>{i+1}</span>
            <TeamCrest team={t} size={22} flat/>
            <span style={{ flex: 1, fontSize: 12.5, fontWeight: state === 'current' ? 700 : 500 }}>{t.name}</span>
            {state === 'current' && <LiveDot color="var(--accent)" size={6}/>}
            {state === 'ondeck' && <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, color: 'var(--fg-2)', letterSpacing: '0.1em' }}>DECK</span>}
            {state === 'done' && <span style={{ fontSize: 11, color: 'var(--fg-3)' }}>✓</span>}
          </div>
        );
      })}
      <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 10, color: 'var(--fg-2)', marginTop: 6, padding: '6px 8px', background: 'rgba(255,255,255,0.02)', borderRadius: 4 }}>
        ↻ Reverses next round
      </div>
    </div>
  );
}

window.ModeratorScreen = ModeratorScreen;
