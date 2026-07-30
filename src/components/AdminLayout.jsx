import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/villa', label: 'Data Villa' },
  { to: '/admin/kriteria', label: 'Kriteria' },
  { to: '/admin/nilai', label: 'Matriks Nilai' },
  { to: '/admin/hasil', label: 'Hasil Perhitungan' },
  { to: '/admin/fasilitas', label: 'Fasilitas' },
  { to: '/admin/ulasan', label: 'Ulasan & Rating' },
  { to: '/admin/users', label: 'Kelola User' },
  { to: '/admin/pengaturan', label: 'Pengaturan' },
];

export default function AdminLayout({ children, title, subtitle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 72px)' }}>
      <aside style={{ width: 230, background: 'var(--color-pine-dark)', color: '#DCE5DC', padding: '28px 18px', flexShrink: 0 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#8FA695', marginBottom: 4 }}>MASUK SEBAGAI</div>
        <div style={{ color: '#fff', fontWeight: 600, marginBottom: 26 }}>{user?.nama || user?.username}</div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              style={({ isActive }) => ({
                padding: '10px 12px',
                borderRadius: 8,
                fontSize: '0.9rem',
                fontWeight: 600,
                background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                color: isActive ? '#fff' : '#B7C7BB',
              })}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{ marginTop: 32, width: '100%', color: '#E7C4A8', borderColor: 'rgba(255,255,255,0.2)' }}>
          Logout
        </button>
      </aside>

      <main style={{ flex: 1, padding: '36px 40px', background: 'var(--color-bg)' }}>
        {title && (
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ marginBottom: 4 }}>{title}</h2>
            {subtitle && <p style={{ margin: 0 }}>{subtitle}</p>}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
