import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DraftProvider, useDraft } from '../context/DraftContext.jsx';
import RosLogo from '../components/RosLogo.jsx';
import TeamCrest from '../components/TeamCrest.jsx';

const REVEAL_DELAY = 600;

function OrderDrawInner() {
  const { leagueId } = useParams();
  const navigate = useNavigate();
  const { teams, state } = useDraft();

  const [revealed, setRevealed] = useState([]);
  const [started, setStarted] = useState(false);
  const timerRef = useRef(null);

  const orderedTeams = [...teams].sort((a, b) => (a.draft_order ?? 99) - (b.draft_order ?? 99));

  const startReveal = () => {
    if (started) return;
    setStarted(true);
    let i = 0;
    const next = () => {
      if (i >= orderedTeams.length) return;
      setRevealed(prev => [...prev, orderedTeams[i].id]);
      i++;
      timerRef.current = setTimeout(next, REVEAL_DELAY + i * 80);
    };
    timerRef.current = setTimeout(next, 300);
  };

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  const allRevealed = revealed.length === orderedTeams.length && orderedTeams.length > 0;

  if (!state || teams.length === 0) {
    return (
      <div style={{ width: '100vw', height: '100vh', background: 'var(--bg-0)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg-2)', fontFamily: 'var(--ff-mono)', fontSize: 13 }}>
        Loading…
      </div>
    );
  }

  return (
    <div style={{
      width: '100vw', height: '100vh', background: 'var(--bg-0)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden', position: 'relative',
    }}>
      {/* Background glow */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(60% 60% at 50% 50%, rgba(0,224,164,0.1), transparent 70%)',
      }}/>

      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: 720, padding: '0 24px' }}>
        <div style={{ marginBottom: 32 }}>
          <RosLogo size={32} style={{ marginBottom: 16 }}/>
          <div className="eyebrow" style={{ color: 'var(--accent)', marginBottom: 10 }}>Draft order</div>
          <h1 style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 48, letterSpacing: '-0.035em', lineHeight: 1, margin: 0 }}>
            The draw is set.
          </h1>
          <p style={{ color: 'var(--fg-2)', marginTop: 12, fontSize: 15 }}>
            Snake draft · odd rounds = this order · even rounds = reverse
          </p>
        </div>

        {/* Cards */}
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 40 }}>
          {orderedTeams.map((t, i) => {
            const isRevealed = revealed.includes(t.id);
            return (
              <div
                key={t.id}
                style={{
                  width: 130, padding: '20px 16px',
                  background: isRevealed ? 'var(--bg-1)' : 'var(--bg-2)',
                  border: `1px solid ${isRevealed ? 'var(--accent)' : 'var(--line)'}`,
                  borderRadius: 'var(--r-lg)',
                  boxShadow: isRevealed ? '0 0 24px var(--accent-glow)' : 'none',
                  textAlign: 'center',
                  transform: isRevealed ? 'translateY(-4px)' : 'translateY(0)',
                  opacity: started && !isRevealed ? 0.35 : 1,
                  transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
              >
                <div style={{
                  fontFamily: 'var(--ff-mono)', fontWeight: 700, fontSize: 28,
                  color: isRevealed ? 'var(--accent)' : 'var(--fg-3)',
                  letterSpacing: '-0.04em', marginBottom: 12,
                  transition: 'color 0.3s',
                }}>
                  {isRevealed ? i + 1 : '?'}
                </div>
                {isRevealed ? (
                  <div style={{ animation: 'slide-up 0.3s' }}>
                    <TeamCrest team={t} size={48} style={{ margin: '0 auto 10px' }}/>
                    <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 13, letterSpacing: '-0.01em' }}>{t.name}</div>
                  </div>
                ) : (
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--bg-3)', margin: '0 auto 10px', border: '1px solid var(--line-strong)' }}/>
                )}
              </div>
            );
          })}
        </div>

        {/* CTA */}
        {!started && (
          <button
            onClick={startReveal}
            style={{
              padding: '14px 40px', borderRadius: 'var(--r-lg)',
              background: 'var(--accent)', color: 'var(--bg-0)',
              fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 16,
              border: 'none', cursor: 'pointer',
              boxShadow: '0 0 32px var(--accent-glow)',
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            🎲 Reveal the order
          </button>
        )}

        {allRevealed && (
          <div style={{ animation: 'fade-in 0.4s', display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button
              onClick={() => navigate(`/moderator/${leagueId}`)}
              style={{
                padding: '12px 32px', borderRadius: 'var(--r-lg)',
                background: 'var(--accent)', color: 'var(--bg-0)',
                fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 15,
                border: 'none', cursor: 'pointer',
              }}
            >
              Back to moderator console →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrderDrawScreen() {
  const { leagueId } = useParams();
  return <DraftProvider leagueId={leagueId}><OrderDrawInner/></DraftProvider>;
}
