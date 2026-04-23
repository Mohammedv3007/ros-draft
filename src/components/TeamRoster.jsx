import TeamCrest from './TeamCrest.jsx';
import LiveDot from './LiveDot.jsx';

export default function TeamRoster({ team, picks, allPlayers, rosterSize, isCurrent, compact = false }) {
  const myPicks = picks.filter(p => p.teamId === team.id);
  const filledSlots = myPicks.length;
  const emptySlots = rosterSize - filledSlots;

  return (
    <div style={{
      background: isCurrent ? 'linear-gradient(180deg, var(--accent-wash), transparent 60%)' : 'var(--bg-2)',
      border: `1px solid ${isCurrent ? 'var(--accent)' : 'var(--line)'}`,
      borderRadius: 'var(--r-md)',
      padding: 14, position: 'relative', overflow: 'hidden',
      boxShadow: isCurrent ? '0 0 24px var(--accent-glow)' : 'none',
      transition: 'all 0.3s',
    }}>
      {isCurrent && (
        <div style={{ position: 'absolute', top: 10, right: 10, display: 'flex', gap: 6, alignItems: 'center' }}>
          <LiveDot color="var(--accent)"/>
          <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 9.5, fontWeight: 700, letterSpacing: '0.16em', color: 'var(--accent)' }}>ON CLOCK</span>
        </div>
      )}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
        <TeamCrest team={team} size={36}/>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 14, letterSpacing: '-0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{team.name}</div>
          <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 10.5, color: 'var(--fg-2)', letterSpacing: '0.04em' }}>© {team.captain}</div>
        </div>
        <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: 'var(--fg-1)' }}>
          {filledSlots}<span style={{ color: 'var(--fg-3)' }}>/{rosterSize}</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {myPicks.map(p => {
          const pl = allPlayers.find(x => x.id === p.playerId);
          return (
            <div key={p.overall} style={{
              display: 'flex', gap: 8, alignItems: 'center', padding: '5px 6px',
              borderRadius: 4,
              background: p.isIcon ? 'var(--icon-wash)' : 'rgba(255,255,255,0.02)',
              borderLeft: p.isIcon ? '2px solid var(--icon)' : '2px solid transparent',
            }}>
              <span className="mono" style={{ fontSize: 9.5, color: 'var(--fg-3)', width: 22 }}>{String(p.overall).padStart(2, '0')}</span>
              <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 9.5, fontWeight: 700, color: p.isIcon ? 'var(--icon)' : 'var(--fg-2)', width: 22 }}>{pl.position}</span>
              <span style={{ flex: 1, fontSize: 12, color: 'var(--fg-0)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pl.name}</span>
              {p.auto && <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 8.5, color: 'var(--warn)', letterSpacing: '0.12em' }}>AUTO</span>}
              {p.isIcon && <svg width="9" height="9" viewBox="0 0 9 9" fill="var(--icon)"><path d="M4.5 0l1.3 3 3.2.3-2.4 2.1.8 3.1-2.9-1.7-2.9 1.7.8-3.1L0 3.3l3.2-.3z"/></svg>}
            </div>
          );
        })}
        {[...Array(emptySlots)].map((_, i) => (
          <div key={'e' + i} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '5px 6px', borderRadius: 4, opacity: 0.4 }}>
            <span className="mono" style={{ fontSize: 9.5, color: 'var(--fg-3)', width: 22 }}>{String(filledSlots + i + 1).padStart(2, '0')}</span>
            <span style={{ flex: 1, fontSize: 11, color: 'var(--fg-3)', fontStyle: 'italic' }}>— empty —</span>
          </div>
        ))}
      </div>
    </div>
  );
}
