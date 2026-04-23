import TeamCrest from './TeamCrest.jsx';
import Badge from './Badge.jsx';

export default function PickFeedRow({ pick, player, team, compact }) {
  const mins = Math.round((Date.now() - pick.ts) / 60000);
  return (
    <div style={{
      display: 'flex', gap: 12, alignItems: 'center', padding: compact ? '8px 10px' : '10px 12px',
      background: pick.isIcon ? 'var(--icon-wash)' : 'transparent',
      borderLeft: `3px solid ${pick.isIcon ? 'var(--icon)' : team.cap}`,
      borderRadius: 4,
      animation: 'slide-up 0.4s ease',
    }}>
      <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)', width: 30 }}>#{pick.overall}</span>
      <TeamCrest team={team} size={compact ? 24 : 28} flat/>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 13, color: 'var(--fg-0)' }}>{player.name}</div>
        <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 10.5, color: 'var(--fg-2)' }}>
          {player.position} · {player.nation} → {team.short}
        </div>
      </div>
      {pick.isIcon && <Badge tone="icon">Icon</Badge>}
      {pick.auto && <Badge tone="warn">Auto</Badge>}
      {!compact && <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>{mins}m</span>}
    </div>
  );
}
