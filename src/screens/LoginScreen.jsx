import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiLogin } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import RosLogo from '../components/RosLogo.jsx';
import LiveDot from '../components/LiveDot.jsx';
import Btn from '../components/Btn.jsx';

function Field({ label, value, onChange, placeholder, type = 'text' }) {
  const [focus, setFocus] = useState(false);
  return (
    <label style={{ display: 'block' }}>
      <div className="eyebrow" style={{ marginBottom: 6 }}>{label}</div>
      <input
        type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={{
          width: '100%', height: 44, padding: '0 14px',
          background: 'var(--bg-2)', color: 'var(--fg-0)',
          border: `1px solid ${focus ? 'var(--accent)' : 'var(--line-strong)'}`,
          borderRadius: 'var(--r-sm)', fontFamily: 'var(--ff-body)', fontSize: 14, outline: 'none',
          boxShadow: focus ? '0 0 0 3px var(--accent-wash)' : 'none', transition: 'all .15s',
        }}
      />
    </label>
  );
}

export default function LoginScreen() {
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Already logged in
  if (user) {
    const dest = user.role === 'captain' ? '/draft'
      : user.role === 'moderator' || user.role === 'auctioneer' ? '/draft'
      : '/draft';
    navigate(dest, { replace: true });
  }

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!username || !password) { setError('Enter username and password'); return; }
    setLoading(true); setError('');
    try {
      const { token, user: u } = await apiLogin(username, password);
      login(token, u);
      // Route based on role
      if (u.role === 'moderator' || u.role === 'auctioneer') navigate('/setup');
      else navigate('/draft');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      width: '100vw', height: '100vh', background: 'var(--bg-0)',
      display: 'grid', gridTemplateColumns: '1fr 1fr', overflow: 'hidden',
    }}>
      {/* Left — brand hero */}
      <div style={{
        position: 'relative', padding: 48,
        background: 'radial-gradient(120% 80% at 10% 0%, rgba(0,224,164,0.14), transparent 55%), radial-gradient(80% 60% at 90% 100%, rgba(240,230,200,0.08), transparent 55%), var(--bg-1)',
        borderRight: '1px solid var(--line)',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      }}>
        <RosLogo size={32}/>
        <div>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Live Draft Platform</div>
          <h1 style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 52, letterSpacing: '-0.03em', lineHeight: 0.98, margin: 0 }}>
            The draft,{' '}<span style={{ color: 'var(--accent)' }}>broadcast-ready</span>.
          </h1>
          <p style={{ marginTop: 18, maxWidth: 400, fontSize: 15, lineHeight: 1.5, color: 'var(--fg-1)' }}>
            Snake draft, icon rounds, live timer, auto-pick, real-time board, public chat —
            everything to run a serious live event.
          </p>
          <div style={{ display: 'flex', gap: 28, marginTop: 36 }}>
            {[['5', 'roles'], ['∞', 'leagues'], ['60s', 'default timer']].map(([k, v]) => (
              <div key={v}>
                <div className="mono" style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.03em' }}>{k}</div>
                <div className="eyebrow" style={{ marginTop: 2 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontFamily: 'var(--ff-mono)', fontSize: 11, letterSpacing: '0.12em', color: 'var(--fg-2)', textTransform: 'uppercase' }}>
          <LiveDot color="var(--accent)"/> Real-time draft for every connected user
        </div>
      </div>

      {/* Right — form */}
      <div style={{ padding: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <form onSubmit={handleLogin} style={{ width: '100%', maxWidth: 400 }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Sign in</div>
          <h2 style={{ fontFamily: 'var(--ff-display)', fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 28px' }}>
            Enter the war room
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Field label="Username" value={username} onChange={setUsername} placeholder="your_username"/>
            <Field label="Password" value={password} onChange={setPassword} type="password" placeholder="••••••••"/>
          </div>

          {error && (
            <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 'var(--r-sm)', background: 'rgba(255,77,94,0.1)', border: '1px solid rgba(255,77,94,0.4)', color: 'var(--danger)', fontSize: 13 }}>
              {error}
            </div>
          )}

          <Btn kind="primary" size="lg" full style={{ marginTop: 20 }} onClick={handleLogin} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in →'}
          </Btn>

          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--fg-2)' }}>
            <span>First time?{' '}
              <Link to="/register" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Create account</Link>
            </span>
          </div>

          <div style={{ marginTop: 28, padding: 14, borderRadius: 'var(--r-md)', background: 'rgba(255,255,255,0.02)', border: '1px dashed var(--line-strong)', display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 18 }}>📺</span>
            <div style={{ flex: 1, fontSize: 12.5, color: 'var(--fg-1)', lineHeight: 1.4 }}>
              Just watching? <Link to="/live" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Open the live board</Link> — no sign-in needed.
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
