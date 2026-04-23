// ROS Draft — Login page
function LoginScreen() {
  const [role, setRole] = useState('captain');
  const [user, setUser] = useState('');
  const [pw, setPw] = useState('');

  const roles = [
    { id: 'mod', label: 'Moderator', sub: 'Run the draft' },
    { id: 'captain', label: 'Captain', sub: 'Make your picks' },
    { id: 'viewer', label: 'Viewer', sub: 'Watch & chat' },
  ];

  return (
    <div style={{
      width: '100%', height: '100%', background: 'var(--bg-0)',
      display: 'grid', gridTemplateColumns: '1fr 1fr', position: 'relative', overflow: 'hidden',
    }}>
      {/* Left — broadcast hero */}
      <div style={{
        position: 'relative', padding: 48,
        background: 'radial-gradient(120% 80% at 10% 0%, rgba(0,224,164,0.14), transparent 55%), radial-gradient(80% 60% at 90% 100%, rgba(240,230,200,0.08), transparent 55%), var(--bg-1)',
        borderRight: '1px solid var(--line)',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      }}>
        <RosLogo size={32}/>

        <div>
          <div className="eyebrow" style={{ marginBottom: 14 }}>2026 Summer Draft · Live at 19:00 GMT</div>
          <h1 style={{
            fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 56,
            letterSpacing: '-0.03em', lineHeight: 0.98, margin: 0, textWrap: 'balance',
          }}>
            The draft, <span style={{ color: 'var(--accent)' }}>broadcast-ready</span>.
          </h1>
          <p style={{
            marginTop: 18, maxWidth: 440, fontSize: 16, lineHeight: 1.5, color: 'var(--fg-1)',
          }}>
            Snake draft, icon rounds, live timer, auto-pick, public board, chat — everything
            you need to run a serious live event, without a spreadsheet in sight.
          </p>

          <div style={{ display: 'flex', gap: 28, marginTop: 40 }}>
            {[
              ['50', 'picks queued'],
              ['5', 'captains standing by'],
              ['02:14', 'time to kickoff'],
            ].map(([k, v]) => (
              <div key={v}>
                <div className="mono" style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.03em' }}>{k}</div>
                <div className="eyebrow" style={{ marginTop: 2 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{
          display: 'flex', gap: 10, alignItems: 'center', fontFamily: 'var(--ff-mono)',
          fontSize: 11, letterSpacing: '0.14em', color: 'var(--fg-2)', textTransform: 'uppercase',
        }}>
          <LiveDot color="var(--accent)"/> Live board open to spectators — no login required
          <a style={{ marginLeft: 'auto', color: 'var(--accent)', textDecoration: 'none' }}>
            Open public board →
          </a>
        </div>
      </div>

      {/* Right — form */}
      <div style={{ padding: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Sign in · Coastal Premier League</div>
          <h2 style={{ fontFamily: 'var(--ff-display)', fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>
            Enter the war room
          </h2>

          {/* Role selector */}
          <div style={{ marginTop: 28 }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>I&apos;m signing in as</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {roles.map(r => {
                const active = role === r.id;
                return (
                  <button key={r.id} onClick={() => setRole(r.id)} style={{
                    padding: 14, textAlign: 'left',
                    background: active ? 'var(--accent-wash)' : 'var(--bg-2)',
                    border: `1px solid ${active ? 'var(--accent)' : 'var(--line-strong)'}`,
                    borderRadius: 'var(--r-md)',
                    boxShadow: active ? '0 0 18px var(--accent-glow)' : 'none',
                    transition: 'all .15s',
                  }}>
                    <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 13, color: active ? 'var(--accent)' : 'var(--fg-0)' }}>{r.label}</div>
                    <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 10.5, color: 'var(--fg-2)', marginTop: 2 }}>{r.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fields */}
          <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Field label="Username" value={user} onChange={setUser} placeholder={role === 'mod' ? 'auctioneer' : role === 'captain' ? 'harbor_cap' : 'fan01'} />
            <Field label="Password" value={pw} onChange={setPw} type="password" placeholder="••••••••" />
          </div>

          <Btn kind="primary" size="lg" full style={{ marginTop: 20 }}>
            Sign in →
          </Btn>

          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--fg-2)' }}>
            <a style={{ color: 'var(--fg-1)', textDecoration: 'none' }}>Forgot password</a>
            <a style={{ color: 'var(--fg-1)', textDecoration: 'none' }}>Request access ↗</a>
          </div>

          <div style={{
            marginTop: 32, padding: 14, borderRadius: 'var(--r-md)',
            background: 'rgba(255,255,255,0.02)', border: '1px dashed var(--line-strong)',
            display: 'flex', gap: 10, alignItems: 'center',
          }}>
            <span style={{ fontSize: 18 }}>📺</span>
            <div style={{ flex: 1, fontSize: 12.5, color: 'var(--fg-1)', lineHeight: 1.4 }}>
              Just watching? <a style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Open the live board</a> — no sign-in needed.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }) {
  const [focus, setFocus] = useState(false);
  return (
    <label style={{ display: 'block' }}>
      <div className="eyebrow" style={{ marginBottom: 6 }}>{label}</div>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={{
          width: '100%', height: 44, padding: '0 14px',
          background: 'var(--bg-2)', color: 'var(--fg-0)',
          border: `1px solid ${focus ? 'var(--accent)' : 'var(--line-strong)'}`,
          borderRadius: 'var(--r-sm)',
          fontFamily: 'var(--ff-body)', fontSize: 14,
          outline: 'none',
          boxShadow: focus ? '0 0 0 3px var(--accent-wash)' : 'none',
          transition: 'all .15s',
        }}
      />
    </label>
  );
}

window.LoginScreen = LoginScreen;
