const sizes = {
  sm: { h: 30, px: 10, fs: 12 },
  md: { h: 38, px: 14, fs: 13 },
  lg: { h: 48, px: 20, fs: 15 },
};
const kinds = {
  primary: { bg: 'var(--accent)',           fg: 'var(--bg-0)', bd: 'var(--accent)',            shadow: '0 0 24px var(--accent-glow)' },
  icon:    { bg: 'var(--icon)',             fg: 'var(--bg-0)', bd: 'var(--icon)',               shadow: '0 0 24px var(--icon-glow)' },
  ghost:   { bg: 'rgba(255,255,255,0.03)',  fg: 'var(--fg-0)', bd: 'var(--line-strong)',        shadow: 'none' },
  subtle:  { bg: 'transparent',             fg: 'var(--fg-1)', bd: 'transparent',              shadow: 'none' },
  danger:  { bg: 'rgba(255,77,94,0.12)',    fg: 'var(--danger)', bd: 'rgba(255,77,94,0.4)',    shadow: 'none' },
};
const disabledStyle = { bg: 'rgba(255,255,255,0.02)', fg: 'var(--fg-3)', bd: 'var(--line)', shadow: 'none' };

export default function Btn({ kind = 'ghost', size = 'md', children, icon, onClick, disabled, danger, full, style = {} }) {
  const s = sizes[size];
  const k = disabled ? disabledStyle : kinds[danger ? 'danger' : kind];
  return (
    <button
      onClick={disabled ? undefined : onClick}
      style={{
        height: s.h, padding: `0 ${s.px}px`,
        background: k.bg, color: k.fg,
        border: `1px solid ${k.bd}`, borderRadius: 'var(--r-sm)',
        fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: s.fs,
        letterSpacing: '0.02em',
        display: 'inline-flex', alignItems: 'center', gap: 8,
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: k.shadow,
        transition: 'all 0.12s',
        width: full ? '100%' : 'auto',
        justifyContent: full ? 'center' : 'flex-start',
        ...style,
      }}
      onMouseEnter={e => !disabled && (e.currentTarget.style.filter = 'brightness(1.12)')}
      onMouseLeave={e => (e.currentTarget.style.filter = '')}
    >
      {icon}{children}
    </button>
  );
}
