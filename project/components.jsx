// ROS Draft — shared components (React, Babel-transpiled)
// Exposed globally via window assignment at the bottom.

const { useState, useEffect, useRef, useMemo, useCallback } = React;

/* ─────────────────────────────  LOGO  ───────────────────────────── */
function RosLogo({ size = 28, showWord = true, accent = 'var(--accent)' }) {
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

/* ─────────────────────────────  BADGES  ───────────────────────────── */
function Badge({ tone = 'neutral', children, glow, style }) {
  const tones = {
    neutral: { bg: 'rgba(255,255,255,0.06)', fg: 'var(--fg-1)', bd: 'var(--line-strong)' },
    accent:  { bg: 'var(--accent-wash)',      fg: 'var(--accent)', bd: 'rgba(0,224,164,0.35)' },
    icon:    { bg: 'var(--icon-wash)',        fg: 'var(--icon)',   bd: 'rgba(240,230,200,0.4)' },
    warn:    { bg: 'rgba(255,181,71,0.1)',    fg: 'var(--warn)',   bd: 'rgba(255,181,71,0.4)' },
    danger:  { bg: 'rgba(255,77,94,0.1)',     fg: 'var(--danger)', bd: 'rgba(255,77,94,0.4)' },
    mute:    { bg: 'transparent',             fg: 'var(--fg-2)',   bd: 'var(--line-strong)' },
  };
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

function LiveDot({ color = 'var(--danger)', size = 8 }) {
  return <span style={{
    display: 'inline-block', width: size, height: size, borderRadius: '50%',
    background: color, boxShadow: `0 0 8px ${color}`,
    animation: 'pulse-dot 1.4s ease-in-out infinite',
  }}/>;
}

/* ─────────────────────────────  TEAM CREST  ─────────────────────────────
   Small geometric crest using team color + initials. No hand-drawn flags. */
function TeamCrest({ team, size = 40, flat = false }) {
  if (!team) return null;
  const s = size;
  return (
    <div style={{
      width: s, height: s, borderRadius: s * 0.22,
      background: flat ? team.cap : `linear-gradient(150deg, ${team.cap} 0%, ${team.cap}cc 60%, ${team.cap}55 100%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden',
      boxShadow: flat ? 'none' : 'inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -6px 12px rgba(0,0,0,0.25)',
      flexShrink: 0,
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.2), transparent 50%)`,
      }}/>
      <span style={{
        fontFamily: 'var(--ff-display)', fontWeight: 800,
        fontSize: s * 0.34, letterSpacing: '-0.02em',
        color: '#fff', position: 'relative', textShadow: '0 1px 2px rgba(0,0,0,0.25)',
      }}>{team.short}</span>
    </div>
  );
}

/* ─────────────────────────────  PLAYER AVATAR  ─────────────────────────────
   Diagonally-striped placeholder with initials + position tag. */
function PlayerAvatar({ player, size = 56, rounded = 'md' }) {
  if (!player) return null;
  const initials = player.name.split(' ').map(s => s[0]).slice(0,2).join('');
  const rMap = { sm: 6, md: 10, lg: 14, xl: 18, pill: 999 };
  const s = size;
  return (
    <div style={{
      width: s, height: s, borderRadius: rMap[rounded] ?? rounded,
      position: 'relative', overflow: 'hidden', flexShrink: 0,
      background: `linear-gradient(135deg, ${player.tint}33 0%, ${player.tint}15 100%)`,
      border: '1px solid var(--line-strong)',
    }}>
      {/* diagonal stripes */}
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
          background: 'var(--icon)',
          boxShadow: '0 0 6px var(--icon-glow)',
        }}/>
      )}
    </div>
  );
}

/* ─────────────────────────────  PLAYER CARD  ───────────────────────────── */
function PlayerCard({
  player, onPick, pickable = false, selected = false, rouletteHot = false,
  compact = false, size = 'md',
}) {
  if (!player) return null;
  const icon = player.icon;
  const sizes = {
    sm: { pad: 10, av: 40, name: 13 },
    md: { pad: 14, av: 56, name: 15 },
    lg: { pad: 16, av: 72, name: 18 },
  };
  const sz = sizes[size] || sizes.md;

  return (
    <div
      onClick={pickable ? onPick : undefined}
      style={{
        position: 'relative',
        padding: sz.pad,
        background: icon
          ? 'linear-gradient(180deg, rgba(240,230,200,0.06), rgba(240,230,200,0.02))'
          : 'var(--bg-2)',
        border: `1px solid ${rouletteHot ? 'var(--accent)' : icon ? 'rgba(240,230,200,0.3)' : 'var(--line)'}`,
        borderRadius: 'var(--r-md)',
        cursor: pickable ? 'pointer' : 'default',
        transition: 'all 0.18s cubic-bezier(.2,.7,.3,1)',
        boxShadow: rouletteHot
          ? '0 0 0 2px var(--accent), 0 0 32px var(--accent-glow)'
          : icon
          ? '0 0 0 1px rgba(240,230,200,0.12), 0 4px 16px rgba(0,0,0,0.3)'
          : 'var(--shadow-1)',
        overflow: 'hidden',
      }}
      onMouseEnter={pickable ? e => {
        e.currentTarget.style.borderColor = 'var(--accent)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      } : undefined}
      onMouseLeave={pickable ? e => {
        e.currentTarget.style.borderColor = icon ? 'rgba(240,230,200,0.3)' : 'var(--line)';
        e.currentTarget.style.transform = '';
      } : undefined}
    >
      {icon && (
        <div style={{
          position: 'absolute', top: 0, right: 0, width: 80, height: 80,
          background: 'radial-gradient(circle at top right, var(--icon-glow), transparent 60%)',
          pointerEvents: 'none',
        }}/>
      )}

      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', position: 'relative' }}>
        <PlayerAvatar player={player} size={sz.av} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: 'var(--ff-display)', fontWeight: 600,
            fontSize: sz.name, color: 'var(--fg-0)', letterSpacing: '-0.01em',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>{player.name}</div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 4 }}>
            <span style={{
              fontFamily: 'var(--ff-mono)', fontSize: 10, fontWeight: 700,
              letterSpacing: '0.12em', color: 'var(--fg-1)',
              padding: '2px 6px', borderRadius: 3,
              background: 'rgba(255,255,255,0.05)', border: '1px solid var(--line)',
            }}>{player.position}</span>
            <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-2)' }}>{player.nation}</span>
            <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-2)' }}>· {player.age}</span>
          </div>
          {icon && !compact && (
            <div style={{
              marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 5,
              fontFamily: 'var(--ff-mono)', fontSize: 9.5, fontWeight: 700,
              letterSpacing: '0.16em', color: 'var(--icon)',
            }}>
              <svg width="9" height="9" viewBox="0 0 9 9" fill="var(--icon)"><path d="M4.5 0l1.3 3 3.2.3-2.4 2.1.8 3.1-2.9-1.7-2.9 1.7.8-3.1L0 3.3l3.2-.3z"/></svg>
              ICON PLAYER
            </div>
          )}
        </div>
      </div>

      {pickable && !compact && (
        <button style={{
          marginTop: 12, width: '100%',
          height: 36, borderRadius: 'var(--r-sm)',
          background: 'var(--accent)', color: 'var(--bg-0)',
          fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 13,
          letterSpacing: '0.08em', textTransform: 'uppercase',
          boxShadow: '0 0 20px var(--accent-glow)',
        }}>Pick →</button>
      )}
    </div>
  );
}

/* ─────────────────────────────  TIMER RING  ─────────────────────────────
   Circular timer with state-colored track. props:
     seconds: remaining, total: max, size: px */
function TimerRing({ seconds, total, size = 220, label = true, urgent }) {
  const pct = Math.max(0, Math.min(1, seconds / total));
  const state = seconds <= 10 ? 'danger' : seconds <= 25 ? 'warn' : 'calm';
  const color = state === 'danger' ? 'var(--danger)' : state === 'warn' ? 'var(--warn)' : 'var(--calm)';
  const r = size / 2 - 8;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;
  const dashoff = circ - dash;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--line-strong)" strokeWidth="6"/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circ} strokeDashoffset={dashoff} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.9s linear, stroke 0.3s', filter: `drop-shadow(0 0 8px ${color})` }}/>
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 2,
      }}>
        {label && <div style={{
          fontFamily: 'var(--ff-mono)', fontSize: 10, letterSpacing: '0.2em',
          color: 'var(--fg-2)', textTransform: 'uppercase',
        }}>Pick Clock</div>}
        <div className="mono" style={{
          fontSize: size * 0.34, fontWeight: 700, color,
          animation: state === 'danger' ? 'danger-blink 0.6s ease-in-out infinite' : 'none',
          letterSpacing: '-0.04em', lineHeight: 1,
        }}>{String(Math.max(0, Math.floor(seconds))).padStart(2,'0')}</div>
        {label && <div style={{
          fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-2)',
        }}>seconds</div>}
      </div>
    </div>
  );
}

/* ─────────────────────────────  BUTTONS  ───────────────────────────── */
function Btn({ kind = 'ghost', size = 'md', children, icon, onClick, disabled, danger, full, style = {} }) {
  const sizes = {
    sm: { h: 30, px: 10, fs: 12 },
    md: { h: 38, px: 14, fs: 13 },
    lg: { h: 48, px: 20, fs: 15 },
  };
  const s = sizes[size];
  const kinds = {
    primary: {
      bg: 'var(--accent)', fg: 'var(--bg-0)', bd: 'var(--accent)',
      shadow: '0 0 24px var(--accent-glow)',
    },
    icon: {
      bg: 'var(--icon)', fg: 'var(--bg-0)', bd: 'var(--icon)',
      shadow: '0 0 24px var(--icon-glow)',
    },
    ghost: {
      bg: 'rgba(255,255,255,0.03)', fg: 'var(--fg-0)', bd: 'var(--line-strong)', shadow: 'none',
    },
    subtle: {
      bg: 'transparent', fg: 'var(--fg-1)', bd: 'transparent', shadow: 'none',
    },
    danger: {
      bg: 'rgba(255,77,94,0.12)', fg: 'var(--danger)', bd: 'rgba(255,77,94,0.4)', shadow: 'none',
    },
  };
  const k = disabled ? { bg: 'rgba(255,255,255,0.02)', fg: 'var(--fg-3)', bd: 'var(--line)', shadow: 'none' } : kinds[danger ? 'danger' : kind];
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

/* ─────────────────────────────  PANEL  ───────────────────────────── */
function Panel({ title, eyebrow, right, children, style = {}, pad = 20, accent }) {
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

/* ─────────────────────────────  TEAM ROSTER PANEL  ───────────────────────────── */
function TeamRoster({ team, picks, allPlayers, rosterSize, isCurrent, compact = false }) {
  const myPicks = picks.filter(p => p.teamId === team.id);
  const filledSlots = myPicks.length;
  const emptySlots = rosterSize - filledSlots;

  return (
    <div style={{
      background: isCurrent ? 'linear-gradient(180deg, var(--accent-wash), transparent 60%)' : 'var(--bg-2)',
      border: `1px solid ${isCurrent ? 'var(--accent)' : 'var(--line)'}`,
      borderRadius: 'var(--r-md)',
      padding: 14, position: 'relative', overflow: 'hidden',
      boxShadow: isCurrent ? '0 0 24px var(--accent-glow)' : 'none',
      transition: 'all 0.3s',
    }}>
      {isCurrent && (
        <div style={{
          position: 'absolute', top: 10, right: 10,
          display: 'flex', gap: 6, alignItems: 'center',
        }}>
          <LiveDot color="var(--accent)" />
          <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 9.5, fontWeight: 700, letterSpacing: '0.16em', color: 'var(--accent)' }}>ON CLOCK</span>
        </div>
      )}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
        <TeamCrest team={team} size={36}/>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 14, letterSpacing: '-0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{team.name}</div>
          <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 10.5, color: 'var(--fg-2)', letterSpacing: '0.04em' }}>© {team.captain}</div>
        </div>
        <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: 'var(--fg-1)' }}>{filledSlots}<span style={{ color: 'var(--fg-3)' }}>/{rosterSize}</span></div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {myPicks.map(p => {
          const pl = allPlayers.find(x => x.id === p.playerId);
          return (
            <div key={p.overall} style={{
              display: 'flex', gap: 8, alignItems: 'center', padding: '5px 6px',
              borderRadius: 4, background: p.isIcon ? 'var(--icon-wash)' : 'rgba(255,255,255,0.02)',
              borderLeft: p.isIcon ? '2px solid var(--icon)' : '2px solid transparent',
            }}>
              <span className="mono" style={{ fontSize: 9.5, color: 'var(--fg-3)', width: 22 }}>{String(p.overall).padStart(2,'0')}</span>
              <span style={{
                fontFamily: 'var(--ff-mono)', fontSize: 9.5, fontWeight: 700,
                color: p.isIcon ? 'var(--icon)' : 'var(--fg-2)',
                width: 22,
              }}>{pl.position}</span>
              <span style={{ flex: 1, fontSize: 12, color: 'var(--fg-0)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pl.name}</span>
              {p.auto && <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 8.5, color: 'var(--warn)', letterSpacing: '0.12em' }}>AUTO</span>}
              {p.isIcon && <svg width="9" height="9" viewBox="0 0 9 9" fill="var(--icon)"><path d="M4.5 0l1.3 3 3.2.3-2.4 2.1.8 3.1-2.9-1.7-2.9 1.7.8-3.1L0 3.3l3.2-.3z"/></svg>}
            </div>
          );
        })}
        {[...Array(emptySlots)].map((_, i) => (
          <div key={'e'+i} style={{
            display: 'flex', gap: 8, alignItems: 'center', padding: '5px 6px',
            borderRadius: 4, opacity: 0.4,
          }}>
            <span className="mono" style={{ fontSize: 9.5, color: 'var(--fg-3)', width: 22 }}>{String(filledSlots+i+1).padStart(2,'0')}</span>
            <span style={{ flex: 1, fontSize: 11, color: 'var(--fg-3)', fontStyle: 'italic' }}>— empty —</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────  PICK FEED ROW  ───────────────────────────── */
function PickFeedRow({ pick, player, team, compact }) {
  const mins = Math.round((Date.now() - pick.ts) / 60000);
  return (
    <div style={{
      display: 'flex', gap: 12, alignItems: 'center', padding: compact ? '8px 10px' : '10px 12px',
      background: pick.isIcon ? 'var(--icon-wash)' : 'transparent',
      borderLeft: `3px solid ${pick.isIcon ? 'var(--icon)' : team.cap}`,
      borderRadius: 4,
      animation: 'slide-up 0.4s ease',
    }}>
      <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)', width: 30 }}>#{pick.overall}</span>
      <TeamCrest team={team} size={compact ? 24 : 28} flat/>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 13, color: 'var(--fg-0)' }}>{player.name}</div>
        <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 10.5, color: 'var(--fg-2)' }}>
          {player.position} · {player.nation} → {team.short}
        </div>
      </div>
      {pick.isIcon && <Badge tone="icon">Icon</Badge>}
      {pick.auto && <Badge tone="warn">Auto</Badge>}
      {!compact && <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>{mins}m</span>}
    </div>
  );
}

/* ─────────────────────────────  PHASE PILL  ───────────────────────────── */
function PhasePill({ phase, round, totalRounds, iconRounds }) {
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
      <LiveDot color={color} />
      {label} · R{round}/{totalRounds}
    </div>
  );
}

Object.assign(window, {
  RosLogo, Badge, LiveDot, TeamCrest, PlayerAvatar,
  PlayerCard, TimerRing, Btn, Panel, TeamRoster, PickFeedRow, PhasePill,
});
