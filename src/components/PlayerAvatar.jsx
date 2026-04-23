const rMap = { sm: 6, md: 10, lg: 14, xl: 18, pill: 999 };

export default function PlayerAvatar({ player, size = 56, rounded = 'md' }) {
  if (!player) return null;
  const initials = player.name.split(' ').map(s => s[0]).slice(0, 2).join('');
  const s = size;
  const br = rMap[rounded] ?? rounded;
  return (
    <div style={{
      width: s, height: s, borderRadius: br,
      position: 'relative', overflow: 'hidden', flexShrink: 0,
      background: `linear-gradient(135deg, ${player.tint}33 0%, ${player.tint}15 100%)`,
      border: '1px solid var(--line-strong)',
    }}>
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.25,
        backgroundImage: `repeating-linear-gradient(135deg, ${player.tint} 0 2px, transparent 2px 8px)`,
      }}/>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: s * 0.32, color: 'var(--fg-0)',
        letterSpacing: '-0.02em',
      }}>{initials}</div>
      {player.icon && (
        <span style={{
          position: 'absolute', top: 4, right: 4,
          width: 10, height: 10, borderRadius: '50%',
          background: 'var(--icon)', boxShadow: '0 0 6px var(--icon-glow)',
        }}/>
      )}
    </div>
  );
}
