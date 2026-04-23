export default function TeamCrest({ team, size = 40, flat = false }) {
  if (!team) return null;
  const s = size;
  return (
    <div style={{
      width: s, height: s, borderRadius: s * 0.22,
      background: flat
        ? team.cap
        : `linear-gradient(150deg, ${team.cap} 0%, ${team.cap}cc 60%, ${team.cap}55 100%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden', flexShrink: 0,
      boxShadow: flat ? 'none' : 'inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -6px 12px rgba(0,0,0,0.25)',
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.2), transparent 50%)',
      }}/>
      <span style={{
        fontFamily: 'var(--ff-display)', fontWeight: 800,
        fontSize: s * 0.34, letterSpacing: '-0.02em',
        color: '#fff', position: 'relative', textShadow: '0 1px 2px rgba(0,0,0,0.25)',
      }}>{team.short}</span>
    </div>
  );
}
