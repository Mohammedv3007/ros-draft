export default function FilterChip({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '5px 11px', borderRadius: 999,
        background: active ? 'var(--accent-wash)' : 'transparent',
        border: `1px solid ${active ? 'var(--accent)' : 'var(--line-strong)'}`,
        color: active ? 'var(--accent)' : 'var(--fg-1)',
        fontFamily: 'var(--ff-mono)', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em',
        cursor: 'pointer',
      }}
    >{children}</button>
  );
}
