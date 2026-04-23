const tones = {
  neutral: { bg: 'rgba(255,255,255,0.06)', fg: 'var(--fg-1)', bd: 'var(--line-strong)' },
  accent:  { bg: 'var(--accent-wash)',      fg: 'var(--accent)', bd: 'rgba(0,224,164,0.35)' },
  icon:    { bg: 'var(--icon-wash)',        fg: 'var(--icon)',   bd: 'rgba(240,230,200,0.4)' },
  warn:    { bg: 'rgba(255,181,71,0.1)',    fg: 'var(--warn)',   bd: 'rgba(255,181,71,0.4)' },
  danger:  { bg: 'rgba(255,77,94,0.1)',     fg: 'var(--danger)', bd: 'rgba(255,77,94,0.4)' },
  mute:    { bg: 'transparent',             fg: 'var(--fg-2)',   bd: 'var(--line-strong)' },
};

export default function Badge({ tone = 'neutral', children, glow, style }) {
  const t = tones[tone] || tones.neutral;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '3px 8px', borderRadius: 999,
      fontFamily: 'var(--ff-mono)', fontSize: 10.5, fontWeight: 600,
      letterSpacing: '0.1em', textTransform: 'uppercase',
      background: t.bg, color: t.fg, border: `1px solid ${t.bd}`,
      boxShadow: glow ? `0 0 16px ${t.bd}` : 'none',
      ...style,
    }}>{children}</span>
  );
}
