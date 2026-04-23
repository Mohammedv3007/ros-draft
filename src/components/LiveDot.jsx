export default function LiveDot({ color = 'var(--danger)', size = 8 }) {
  return (
    <span style={{
      display: 'inline-block', width: size, height: size, borderRadius: '50%',
      background: color, boxShadow: `0 0 8px ${color}`,
      animation: 'pulse-dot 1.4s ease-in-out infinite',
    }}/>
  );
}
