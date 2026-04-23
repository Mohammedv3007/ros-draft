import { TEAMS, PLAYERS } from '../data.js';
import RosLogo from '../components/RosLogo.jsx';
import Badge from '../components/Badge.jsx';
import Btn from '../components/Btn.jsx';
import TeamCrest from '../components/TeamCrest.jsx';
import TimerRing from '../components/TimerRing.jsx';
import PhasePill from '../components/PhasePill.jsx';
import PlayerCard from '../components/PlayerCard.jsx';

function Section({ title, children }) {
  return (
    <div style={{ marginTop: 44 }}>
      <div className="eyebrow" style={{ marginBottom: 12 }}>{title}</div>
      {children}
    </div>
  );
}
function TypeRow({ label, children, style }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 20, alignItems: 'center' }}>
      <div className="eyebrow">{label}</div>
      <div style={style}>{children}</div>
    </div>
  );
}
function Labeled({ label, children }) {
  return (
    <div style={{ textAlign: 'center' }}>
      {children}
      <div className="eyebrow" style={{ marginTop: 10 }}>{label}</div>
    </div>
  );
}

export default function SystemSheet() {
  return (
    <div style={{ padding: 40, background: 'var(--bg-0)', color: 'var(--fg-0)', minHeight: '100%' }}>
      <RosLogo size={28}/>
      <h1 style={{ fontFamily: 'var(--ff-display)', fontWeight: 700, fontSize: 40, letterSpacing: '-0.03em', marginTop: 20 }}>
        Visual system
      </h1>
      <p style={{ color: 'var(--fg-1)', maxWidth: 700, fontSize: 15, lineHeight: 1.5 }}>
        A dark, broadcast-grade aesthetic tuned for live event legibility. Mint-teal drives action,
        champagne reserves itself for icon players, mono numerics anchor every timer and pick index.
      </p>

      <Section title="Color">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {[
            ['--bg-0', 'App base', '#07090D'],
            ['--bg-1', 'Panel', '#0B0E14'],
            ['--bg-2', 'Elevated', '#11151D'],
            ['--bg-3', 'Deepest', '#171C27'],
            ['--accent', 'Primary (mint)', '#00E0A4'],
            ['--icon', 'Icon players', '#F0E6C8'],
            ['--warn', 'Warn', '#FFB547'],
            ['--danger', 'Danger', '#FF4D5E'],
          ].map(([tk, name, hex]) => (
            <div key={tk} style={{ border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden' }}>
              <div style={{ height: 80, background: `var(${tk})` }}/>
              <div style={{ padding: 10 }}>
                <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 13 }}>{name}</div>
                <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-2)' }}>{tk}</div>
                <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-3)' }}>{hex}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          {TEAMS.map(t => (
            <div key={t.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 10, border: '1px solid var(--line)', borderRadius: 8 }}>
              <TeamCrest team={t} size={32}/>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{t.name}</div>
                <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, color: 'var(--fg-2)' }}>{t.cap}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Type">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TypeRow label="Display · H1" style={{ fontFamily: 'var(--ff-display)', fontSize: 56, fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1 }}>
            Now picking — Harbor Rangers.
          </TypeRow>
          <TypeRow label="Display · H2" style={{ fontFamily: 'var(--ff-display)', fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em' }}>
            The draft, broadcast-ready.
          </TypeRow>
          <TypeRow label="Body · 15" style={{ fontSize: 15, color: 'var(--fg-1)', lineHeight: 1.5 }}>
            Space Grotesk carries headlines and UI. Neutral enough for dense moderator consoles
            but sharp enough for a hero "now picking" moment.
          </TypeRow>
          <TypeRow label="Mono · Timer" style={{ fontFamily: 'var(--ff-mono)', fontSize: 56, fontWeight: 700, color: 'var(--accent)', letterSpacing: '-0.04em' }}>
            00:34
          </TypeRow>
          <TypeRow label="Eyebrow" style={{ fontFamily: 'var(--ff-mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--fg-2)' }}>
            ON THE CLOCK · PICK 17
          </TypeRow>
        </div>
      </Section>

      <Section title="Badges & states">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Badge tone="accent">◉ Live</Badge>
          <Badge tone="icon">★ Icon player</Badge>
          <Badge tone="warn">⟲ Auto-pick</Badge>
          <Badge tone="danger">! 0:00 expired</Badge>
          <Badge tone="neutral">On deck</Badge>
          <Badge tone="mute">Drafted</Badge>
        </div>
      </Section>

      <Section title="Buttons">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Btn kind="primary">Start draft</Btn>
          <Btn kind="primary" size="lg">Pick →</Btn>
          <Btn kind="ghost">Undo last</Btn>
          <Btn kind="subtle">Details</Btn>
          <Btn kind="ghost" danger>Reset draft</Btn>
          <Btn kind="primary" disabled>Waiting…</Btn>
        </div>
      </Section>

      <Section title="Timer states">
        <div style={{ display: 'flex', gap: 32 }}>
          <Labeled label="Calm · >25s"><TimerRing seconds={48} total={60} size={140} label={false}/></Labeled>
          <Labeled label="Warn · ≤25s"><TimerRing seconds={18} total={60} size={140} label={false}/></Labeled>
          <Labeled label="Danger · ≤10s"><TimerRing seconds={6} total={60} size={140} label={false}/></Labeled>
        </div>
      </Section>

      <Section title="Phase pills">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <PhasePill phase="pending" round={0} totalRounds={10} iconRounds={2}/>
          <PhasePill phase="icon" round={2} totalRounds={10} iconRounds={2}/>
          <PhasePill phase="normal" round={4} totalRounds={10} iconRounds={2}/>
          <PhasePill phase="paused" round={4} totalRounds={10} iconRounds={2}/>
          <PhasePill phase="complete" round={10} totalRounds={10} iconRounds={2}/>
        </div>
      </Section>

      <Section title="Player cards">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, maxWidth: 760 }}>
          <PlayerCard player={PLAYERS[0]} pickable/>
          <PlayerCard player={PLAYERS[8]} pickable rouletteHot/>
          <PlayerCard player={PLAYERS[9]} compact/>
        </div>
      </Section>
    </div>
  );
}
