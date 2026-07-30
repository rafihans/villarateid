import React, { useState } from 'react';
import { useUserAuth } from '../context/UserAuthContext.jsx';
import UserAuthModal from './UserAuthModal.jsx';

// Membungkus halaman yang butuh login user (bukan admin), misalnya Favorit & Riwayat Pencarian.
// Kalau belum login, tampilkan ajakan masuk (bukan redirect paksa) supaya pengunjung tidak bingung "halaman hilang".
export default function UserProtectedRoute({ children }) {
  const { isLoggedIn } = useUserAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  if (isLoggedIn) return children;

  return (
    <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
      <span className="eyebrow">Perlu Login</span>
      <h2 style={{ marginTop: 8 }}>Masuk ke akun Anda dulu</h2>
      <p style={{ color: 'var(--color-text-soft)', maxWidth: 420, margin: '0 auto 24px' }}>
        Halaman ini hanya untuk pengguna yang sudah login.
      </p>
      <button className="btn btn-clay" onClick={() => setShowAuthModal(true)}>Masuk / Daftar</button>
      {showAuthModal && <UserAuthModal onClose={() => setShowAuthModal(false)} />}
    </div>
  );
}
