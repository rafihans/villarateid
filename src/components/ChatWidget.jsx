import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const WELCOME = {
  role: 'bot',
  text: 'Halo! Saya asisten VillaRate.id 👋 Tanyakan rekomendasi, budget, atau jumlah tamu Anda.',
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  async function sendMessage(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/chatbot', { message: text });
      setMessages((m) => [...m, { role: 'bot', text: res.data.reply, villaId: res.data.villa_id }]);
    } catch {
      setMessages((m) => [...m, { role: 'bot', text: 'Maaf, terjadi kendala. Coba lagi sebentar lagi ya.' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 100 }}>
      {open && (
        <div className="card" style={{
          width: 340, maxWidth: '86vw', height: 440, display: 'flex', flexDirection: 'column',
          marginBottom: 14, overflow: 'hidden',
        }}>
          <div style={{ background: 'var(--color-pine)', color: '#fff', padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Asisten VillaRate.id</div>
              <div style={{ fontSize: '0.72rem', color: '#BFD4C4' }}>Biasanya balas seketika</div>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.2rem', cursor: 'pointer' }} aria-label="Tutup chat">×</button>
          </div>

          <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 6px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div
                  onClick={() => m.villaId && navigate(`/villa/${m.villaId}`)}
                  style={{
                    maxWidth: '82%',
                    padding: '9px 13px',
                    borderRadius: 14,
                    fontSize: '0.86rem',
                    whiteSpace: 'pre-line',
                    lineHeight: 1.45,
                    cursor: m.villaId ? 'pointer' : 'default',
                    background: m.role === 'user' ? 'var(--color-pine)' : 'var(--color-bg-alt)',
                    color: m.role === 'user' ? '#fff' : 'var(--color-text)',
                    borderBottomRightRadius: m.role === 'user' ? 4 : 14,
                    borderBottomLeftRadius: m.role === 'user' ? 14 : 4,
                  }}
                >
                  {m.text}
                  {m.villaId && <div style={{ marginTop: 4, fontSize: '0.72rem', color: 'var(--color-clay)', fontWeight: 600 }}>Lihat detail villa →</div>}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-soft)', fontFamily: 'var(--font-mono)' }}>mengetik…</div>
            )}
          </div>

          <form onSubmit={sendMessage} style={{ display: 'flex', gap: 8, padding: 12, borderTop: '1px solid var(--color-line)' }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pesan…"
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-clay btn-sm" disabled={loading}>Kirim</button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Buka chat"
        style={{
          width: 58, height: 58, borderRadius: '50%', border: 'none', cursor: 'pointer',
          background: 'var(--color-clay)', color: '#fff', fontSize: '1.5rem',
          boxShadow: '0 10px 24px -8px rgba(190,106,58,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginLeft: 'auto',
        }}
      >
        {open ? '×' : '💬'}
      </button>
    </div>
  );
}
