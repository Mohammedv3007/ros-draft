import PlayerAvatar from './PlayerAvatar.jsx';

const sizes = {
  sm: { pad: 10, av: 40, name: 13 },
  md: { pad: 14, av: 56, name: 15 },
  lg: { pad: 16, av: 72, name: 18 },
};

export default function PlayerCard({
  player, onPick, pickable = false, selected = false, rouletteHot = false,
  compact = false, size = 'md',
}) {
  if (!player) return null;
  const icon = player.icon;
  const sz = sizes[size] || sizes.md;

  return (
    <div
      onClick={pickable ? onPick : undefined}
      style={{
        position: 'relative', padding: sz.pad,
        background: icon
          ? 'linear-gradient(180deg, rgba(240,230,200,0.06), rgba(240,230,200,0.02))'
          : 'var(--bg-2)',
        border: `1px solid ${rouletteHot ? 'var(--accent)' : icon ? 'rgba(240,230,200,0.3)' : 'var(--line)'}`,
        borderRadius: 'var(--r-md)',
        cursor: pickable ? 'pointer' : 'default',
        transition: 'all 0.18s cubic-bezier(.2,.7,.3,1)',
        boxShadow: rouletteHot
          ? '0 0 0 2px var(--accent), 0 0 32px var(--accent-glow)'
          : icon
          ? '0 0 0 1px rgba(240,230,200,0.12), 0 4px 16px rgba(0,0,0,0.3)'
          : 'var(--shadow-1)',
        overflow: 'hidden',
      }}
      onMouseEnter={pickable ? e => {
        e.currentTarget.style.borderColor = 'var(--accent)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      } : undefined}
      onMouseLeave={pickable ? e => {
        e.currentTarget.style.borderColor = icon ? 'rgba(240,230,200,0.3)' : 'var(--line)';
        e.currentTarget.style.transform = '';
      } : undefined}
    >
      {icon && (
        <div style={{
          position: 'absolute', top: 0, right: 0, width: 80, height: 80,
          background: 'radial-gradient(circle at top right, var(--icon-glow), transparent 60%)',
          pointerEvents: 'none',
        }}/>
      )}

      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', position: 'relative' }}>
        <PlayerAvatar player={player} size={sz.av}/>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: 'var(--ff-display)', fontWeight: 600,
            fontSize: sz.name, color: 'var(--fg-0)', letterSpacing: '-0.01em',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>{player.name}</div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 4 }}>
            <span style={{
              fontFamily: 'var(--ff-mono)', fontSize: 10, fontWeight: 700,
              letterSpacing: '0.12em', color: 'var(--fg-1)',
              padding: '2px 6px', borderRadius: 3,
              background: 'rgba(255,255,255,0.05)', border: '1px solid var(--line)',
            }}>{player.position}</span>
            <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-2)' }}>{player.nation}</span>
            <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-2)' }}>· {player.age}</span>
          </div>
          {icon && !compact && (
            <div style={{
              marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 5,
              fontFamily: 'var(--ff-mono)', fontSize: 9.5, fontWeight: 700,
              letterSpacing: '0.16em', color: 'var(--icon)',
            }}>
              <svg width="9" height="9" viewBox="0 0 9 9" fill="var(--icon)"><path d="M4.5 0l1.3 3 3.2.3-2.4 2.1.8 3.1-2.9-1.7-2.9 1.7.8-3.1L0 3.3l3.2-.3z"/></svg>
              ICON PLAYER
            </div>
          )}
        </div>
      </div>

      {pickable && !compact && (
        <button style={{
          marginTop: 12, width: '100%',
          height: 36, borderRadius: 'var(--r-sm)',
          background: 'var(--accent)', color: 'var(--bg-0)',
          fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 13,
          letterSpacing: '0.08em', textTransform: 'uppercase',
          boxShadow: '0 0 20px var(--accent-glow)',
          border: 'none', cursor: 'pointer',
        }}>Pick →</button>
      )}
    </div>
  );
}
