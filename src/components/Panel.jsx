export default function Panel({ title, eyebrow, right, children, style = {}, pad = 20, accent }) {
  return (
    <section style={{
      background: 'var(--bg-1)',
      border: `1px solid ${accent ? 'rgba(0,224,164,0.25)' : 'var(--line)'}`,
      borderRadius: 'var(--r-lg)',
      boxShadow: 'var(--shadow-2)',
      overflow: 'hidden',
      ...style,
    }}>
      {(title || eyebrow || right) && (
        <header style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: `14px ${pad}px`, borderBottom: '1px solid var(--line)',
          background: accent ? 'var(--accent-wash)' : 'transparent',
        }}>
          <div>
            {eyebrow && <div className="eyebrow" style={{ marginBottom: 2 }}>{eyebrow}</div>}
            {title && <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 15, letterSpacing: '-0.01em' }}>{title}</div>}
          </div>
          {right}
        </header>
      )}
      <div style={{ padding: pad }}>{children}</div>
    </section>
  );
}
