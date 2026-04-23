import LiveDot from './LiveDot.jsx';

export default function PhasePill({ phase, round, totalRounds, iconRounds }) {
  const isIcon = round <= iconRounds;
  const color = phase === 'paused' ? 'var(--warn)'
    : phase === 'complete' ? 'var(--fg-2)'
    : isIcon ? 'var(--icon)'
    : 'var(--accent)';
  const label = phase === 'paused' ? 'PAUSED'
    : phase === 'complete' ? 'COMPLETE'
    : phase === 'pending' ? 'PRE-DRAFT'
    : isIcon ? 'ICON ROUND' : 'SNAKE DRAFT';
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 10,
      padding: '6px 12px 6px 10px', borderRadius: 999,
      background: `color-mix(in oklab, ${color} 12%, transparent)`,
      border: `1px solid ${color}`, color,
      fontFamily: 'var(--ff-mono)', fontWeight: 700, fontSize: 11,
      letterSpacing: '0.14em', textTransform: 'uppercase',
    }}>
      <LiveDot color={color}/>
      {label} · R{round}/{totalRounds}
    </div>
  );
}
