import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiRegister } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import RosLogo from '../components/RosLogo.jsx';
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

export default function RegisterScreen() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('viewer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e?.preventDefault();
    if (!username || !password) { setError('Enter username and password'); return; }
    setLoading(true); setError('');
    try {
      const { token, user: u } = await apiRegister({ username, password, role });
      login(token, u);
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
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <form onSubmit={handleRegister} style={{ width: '100%', maxWidth: 420, padding: '0 24px' }}>
        <div style={{ marginBottom: 28 }}>
          <RosLogo size={28}/>
        </div>
        <div className="eyebrow" style={{ marginBottom: 8 }}>Create account</div>
        <h2 style={{ fontFamily: 'var(--ff-display)', fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 28px' }}>
          Join the draft
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Field label="Username" value={username} onChange={setUsername} placeholder="your_username"/>
          <Field label="Password" value={password} onChange={setPassword} type="password" placeholder="••••••••"/>

          <label style={{ display: 'block' }}>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Role</div>
            <select
              value={role} onChange={e => setRole(e.target.value)}
              style={{
                width: '100%', height: 44, padding: '0 14px',
                background: 'var(--bg-2)', color: 'var(--fg-0)',
                border: '1px solid var(--line-strong)',
                borderRadius: 'var(--r-sm)', fontFamily: 'var(--ff-body)', fontSize: 14, outline: 'none',
              }}
            >
              <option value="viewer">Viewer</option>
              <option value="captain">Captain</option>
              <option value="moderator">Moderator</option>
            </select>
          </label>


        </div>

        {error && (
          <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 'var(--r-sm)', background: 'rgba(255,77,94,0.1)', border: '1px solid rgba(255,77,94,0.4)', color: 'var(--danger)', fontSize: 13 }}>
            {error}
          </div>
        )}

        <Btn kind="primary" size="lg" full style={{ marginTop: 20 }} onClick={handleRegister} disabled={loading}>
          {loading ? 'Creating account…' : 'Create account →'}
        </Btn>

        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 12, color: 'var(--fg-2)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Sign in</Link>
        </div>
      </form>
    </div>
  );
}
