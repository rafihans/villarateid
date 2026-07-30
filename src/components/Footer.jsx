import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--color-pine-dark)', color: '#DCE5DC', marginTop: 80 }}>
      <div className="container" style={{ padding: '52px 24px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 32 }}>
        <div style={{ maxWidth: 360 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: '#fff', marginBottom: 10 }}>VillaRateBogor.id</div>
          <p style={{ color: '#A9BBAE', fontSize: '0.9rem' }}>
            Kami membantu Anda menemukan villa yang paling sesuai kebutuhan di
            kawasan Daerah, Bogor dibandingkan secara objektif berdasarkan
            harga, lokasi, fasilitas, dan ulasan tamu.
          </p>
        </div>
        <div style={{ fontSize: '0.88rem', color: '#A9BBAE' }}>
          <div className="eyebrow" style={{ color: '#E7C4A8', marginBottom: 10 }}>Jelajahi</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Link to="/villa" style={{ color: '#DCE5DC' }}>Daftar Villa</Link>
            <Link to="/rekomendasi" style={{ color: '#DCE5DC' }}>Rekomendasi Terbaik</Link>
          </div>
        </div>
      </div>
      <div style={{
        borderTop: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        padding: '16px', fontSize: '0.78rem', color: '#7E9384',
      }}>
        <span>© {new Date().getFullYear()} VillaRateBogor.id.</span>
        <Link to="/admin/login" aria-label="Admin" style={{ color: '#4E5F55', fontSize: '0.7rem' }}>·</Link>
      </div>
    </footer>
  );
}
