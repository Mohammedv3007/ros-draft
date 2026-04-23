import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useDraft } from '../context/DraftContext.jsx';
import LiveDot from './LiveDot.jsx';
import Btn from './Btn.jsx';

export default function ChatPanel() {
  const { user } = useAuth();
  const { chatMessages, sendChat } = useDraft();
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const send = () => {
    const trimmed = text.trim();
    if (!trimmed || !user) return;
    sendChat(trimmed);
    setText('');
  };

  const roleColor = (role) => {
    if (role === 'moderator' || role === 'auctioneer') return 'var(--warn)';
    if (role === 'captain') return 'var(--accent)';
    return 'var(--fg-2)';
  };

  return (
    <>
      <header style={{ padding: '14px 16px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: 'var(--ff-display)', fontWeight: 600, fontSize: 14 }}>Public chat</div>
          <div className="eyebrow">{chatMessages.length} messages</div>
        </div>
        <LiveDot color="var(--accent)" size={8}/>
      </header>
      <div style={{ flex: 1, overflow: 'auto', padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {chatMessages.map(m => {
          const color = roleColor(m.role);
          const isMod = m.role === 'moderator' || m.role === 'auctioneer';
          return (
            <div key={m.id} style={{ fontSize: 13, lineHeight: 1.4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
                <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 10.5, color, fontWeight: 700, letterSpacing: '0.04em' }}>{m.username}</span>
                {isMod && (
                  <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, color: 'var(--warn)', border: '1px solid var(--warn)', padding: '1px 4px', borderRadius: 3 }}>MOD</span>
                )}
                <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 10, color: 'var(--fg-3)', marginLeft: 'auto' }}>
                  {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <span style={{ color: 'var(--fg-1)' }}>{m.message}</span>
            </div>
          );
        })}
        {chatMessages.length === 0 && (
          <div style={{ color: 'var(--fg-3)', fontFamily: 'var(--ff-mono)', fontSize: 11, textAlign: 'center', marginTop: 20 }}>
            No messages yet.<br/>Be the first!
          </div>
        )}
        <div ref={bottomRef}/>
      </div>
      <div style={{ padding: 12, borderTop: '1px solid var(--line)', display: 'flex', gap: 8 }}>
        {user ? (
          <>
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Say something…"
              style={{
                flex: 1, height: 36, padding: '0 12px',
                background: 'var(--bg-2)', border: '1px solid var(--line-strong)',
                borderRadius: 'var(--r-sm)', color: 'var(--fg-0)', fontSize: 13, outline: 'none',
              }}
            />
            <Btn kind="primary" size="sm" onClick={send}>↵</Btn>
          </>
        ) : (
          <div style={{ flex: 1, textAlign: 'center', color: 'var(--fg-3)', fontFamily: 'var(--ff-mono)', fontSize: 11, padding: '8px 0' }}>
            Sign in to chat
          </div>
        )}
      </div>
    </>
  );
}
