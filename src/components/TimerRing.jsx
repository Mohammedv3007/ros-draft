export default function TimerRing({ seconds, total, size = 220, label = true }) {
  const pct = Math.max(0, Math.min(1, seconds / total));
  const state = seconds <= 10 ? 'danger' : seconds <= 25 ? 'warn' : 'calm';
  const color = state === 'danger' ? 'var(--danger)' : state === 'warn' ? 'var(--warn)' : 'var(--calm)';
  const r = size / 2 - 8;
  const circ = 2 * Math.PI * r;
  const dashoff = circ - circ * pct;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line-strong)" strokeWidth="6"/>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circ} strokeDashoffset={dashoff} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.9s linear, stroke 0.3s', filter: `drop-shadow(0 0 8px ${color})` }}/>
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 2,
      }}>
        {label && (
          <div style={{
            fontFamily: 'var(--ff-mono)', fontSize: 10, letterSpacing: '0.2em',
            color: 'var(--fg-2)', textTransform: 'uppercase',
          }}>Pick Clock</div>
        )}
        <div className="mono" style={{
          fontSize: size * 0.34, fontWeight: 700, color,
          animation: state === 'danger' ? 'danger-blink 0.6s ease-in-out infinite' : 'none',
          letterSpacing: '-0.04em', lineHeight: 1,
        }}>{String(Math.max(0, Math.floor(seconds))).padStart(2, '0')}</div>
        {label && (
          <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-2)' }}>seconds</div>
        )}
      </div>
    </div>
  );
}
