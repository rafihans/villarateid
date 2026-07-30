import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import { useUserAuth } from '../context/UserAuthContext.jsx';
import UserAuthModal from './UserAuthModal.jsx';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/villa', label: 'Villa' },
  { to: '/rekomendasi', label: 'Rekomendasi' },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, isLoggedIn, logout } = useUserAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 40,
      background: 'var(--color-bg)', opacity: 0.98, backdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--color-line)',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 76 }}>
        <NavLink to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
            <path d="M4 28 L14 12 L20 20 L26 10 L36 28 Z" fill="var(--color-pine)" />
            <path d="M4 28 L14 12 L20 20 L26 10 L36 28 Z" stroke="var(--color-clay)" strokeWidth="1.2" fill="none" transform="translate(0,3)" opacity="0.6" />
          </svg>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1.2rem', color: 'var(--color-pine-dark)' }}>
            VillaRateBogor<span style={{ color: 'var(--color-clay)' }}>.id</span>
          </span>
        </NavLink>

        <nav className="nav-desktop" style={{ display: 'flex', gap: 32 }}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              style={({ isActive }) => ({
                fontSize: '0.94rem',
                fontWeight: 600,
                color: isActive ? 'var(--color-pine)' : 'var(--color-text-soft)',
                borderBottom: isActive ? '2px solid var(--color-clay)' : '2px solid transparent',
                paddingBottom: 4,
              })}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={toggleTheme}
            aria-label="Ganti mode gelap/terang"
            className="btn btn-ghost btn-sm"
            style={{ width: 38, padding: 0 }}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {isLoggedIn ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <NavLink to="/favorit" className="btn btn-ghost btn-sm" title="Villa Favorit Saya">🤍 Favorit</NavLink>
              <NavLink to="/riwayat" className="btn btn-ghost btn-sm" title="Riwayat Pencarian">Riwayat</NavLink>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-soft)' }}>Hai, {user?.nama?.split(' ')[0]}</span>
              <button onClick={logout} className="btn btn-ghost btn-sm">Keluar</button>
            </div>
          ) : (
            <button onClick={() => setShowAuthModal(true)} className="btn btn-ghost btn-sm">Login / Daftar</button>
          )}

          <NavLink to="/villa" className="btn btn-clay btn-sm">Cari Villa</NavLink>
        </div>

        <button
          className="navbar-mobile-toggle btn btn-ghost btn-sm"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Buka menu"
          style={{ width: 40 }}
        >
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {mobileOpen && (
        <div style={{ borderTop: '1px solid var(--color-line)', padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setMobileOpen(false)} style={{ fontWeight: 600 }}>
              {l.label}
            </NavLink>
          ))}
          {isLoggedIn && (
            <>
              <NavLink to="/favorit" onClick={() => setMobileOpen(false)} style={{ fontWeight: 600 }}>🤍 Favorit Saya</NavLink>
              <NavLink to="/riwayat" onClick={() => setMobileOpen(false)} style={{ fontWeight: 600 }}>Riwayat Pencarian</NavLink>
            </>
          )}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button onClick={toggleTheme} className="btn btn-ghost btn-sm">
              {theme === 'dark' ? '☀️ Mode Terang' : '🌙 Mode Gelap'}
            </button>
            {isLoggedIn ? (
              <button onClick={logout} className="btn btn-ghost btn-sm">Keluar ({user?.nama?.split(' ')[0]})</button>
            ) : (
              <button onClick={() => { setShowAuthModal(true); setMobileOpen(false); }} className="btn btn-ghost btn-sm">Masuk / Daftar</button>
            )}
          </div>
        </div>
      )}

      {showAuthModal && <UserAuthModal onClose={() => setShowAuthModal(false)} />}
    </header>
  );
}