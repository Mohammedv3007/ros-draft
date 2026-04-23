export default function RosLogo({ size = 28, showWord = true, accent = 'var(--accent)' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
        <rect x="1" y="1" width="30" height="30" rx="8" stroke={accent} strokeWidth="1.5"/>
        <path d="M8 22V10h7a4 4 0 0 1 1.5 7.7L20 22h-3.3l-3-4h-2.7v4H8z" fill={accent}/>
        <path d="M11 13v2h3.5a1 1 0 0 0 0-2H11z" fill="var(--bg-0)"/>
        <circle cx="24" cy="10" r="1.6" fill={accent}/>
      </svg>
      {showWord && (
        <div style={{ lineHeight: 1 }}>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: size * 0.55, letterSpacing: '0.04em' }}>
            ROS <span style={{ color: accent }}>DRAFT</span>
          </div>
        </div>
      )}
    </div>
  );
}
