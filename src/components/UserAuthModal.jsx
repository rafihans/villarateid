import React, { useState } from 'react';
import { useUserAuth } from '../context/UserAuthContext.jsx';

export default function UserAuthModal({ onClose }) {
  const { login, register } = useUserAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ nama: '', username: '', email: '', identifier: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.identifier, form.password);
      } else {
        await register(form.nama, form.username, form.email, form.password);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Terjadi kesalahan, coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(18,36,28,0.55)',
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        minHeight: '100vh',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card"
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '28px',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <span className="eyebrow">Akses akun</span>
          <h3 style={{ marginTop: 6, marginBottom: 6 }}>{mode === 'login' ? 'Masuk ke akun Anda' : 'Buat akun baru'}</h3>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-soft)' }}>
            {mode === 'login'
              ? 'Masuk untuk menyimpan villa favorit dan melihat rekomendasi yang lebih personal.'
              : 'Daftar sekarang untuk menyimpan favorit Anda dengan mudah.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <button
            onClick={() => setMode('login')}
            className={mode === 'login' ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
            style={{ flex: 1 }}
          >
            Masuk
          </button>
          <button
            onClick={() => setMode('register')}
            className={mode === 'register' ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
            style={{ flex: 1 }}
          >
            Daftar
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="field">
                <label>Nama</label>
                <input type="text" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} required />
              </div>
              <div className="field">
                <label>Username</label>
                <input
                  type="text" value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })}
                  placeholder="huruf kecil, angka, underscore"
                  pattern="[a-z0-9_]{3,20}"
                  title="3-20 karakter: huruf kecil, angka, underscore"
                  required
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
            </>
          )}
          {mode === 'login' && (
            <div className="field">
              <label>Username atau Email</label>
              <input type="text" value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value })} required />
            </div>
          )}
          <div className="field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
          </div>

          <button type="submit" className="btn btn-clay" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Memproses…' : mode === 'login' ? 'Masuk' : 'Buat Akun'}
          </button>
        </form>

        <button onClick={onClose} className="btn btn-ghost btn-sm" style={{ width: '100%', marginTop: 12 }}>
          Batal
        </button>
      </div>
    </div>
  );
}