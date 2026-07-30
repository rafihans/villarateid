import React from 'react';
import { Link } from 'react-router-dom';
import { IMAGE_BASE_URL } from '../api/axios';
import { StarDisplay } from './StarRating.jsx';
import HeartIcon from './HeartIcon.jsx';

function formatRupiah(n) {
  if (!n) return '-';
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
}

export default function VillaCard({ villa, rank, matchPercent, jarak, isFavorited, onToggleFavorite }) {
  const imgSrc = villa.gambar ? `${IMAGE_BASE_URL}${villa.gambar}` : null;

  function handleFavoritClick(e) {
    e.preventDefault();
    e.stopPropagation();
    onToggleFavorite?.(villa.id);
  }

  return (
    <Link to={`/villa/${villa.id}`} className="card" style={{ display: 'block', overflow: 'hidden', transition: 'transform 0.18s ease' }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-4px)')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
    >
      <div style={{ position: 'relative', height: 180, background: 'var(--color-bg-alt)' }}>
        {imgSrc ? (
          <img src={imgSrc} alt={villa.nama_villa} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-fog)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
            Belum ada foto
          </div>
        )}
        {rank && (
          <span className={`badge ${rank === 1 ? 'badge-rank-1' : ''}`} style={{ position: 'absolute', top: 12, left: 12 }}>
            {rank === 1 ? 'Rekomendasi #1' : `Peringkat #${rank}`}
          </span>
        )}
        {onToggleFavorite && (
          <button
            onClick={handleFavoritClick}
            aria-label={isFavorited ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            style={{
              position: 'absolute', top: 12, right: 12, width: 34, height: 34, borderRadius: '50%',
              border: 'none', background: 'rgba(255,255,255,0.92)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem',
              boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            }}
          >
            {isFavorited ? <HeartIcon filled size={17} /> : <HeartIcon size={17} />}
          </button>
        )}
        {jarak !== undefined && jarak !== null && (
          <span className="badge" style={{ position: 'absolute', top: onToggleFavorite ? 54 : 12, right: 12, background: 'rgba(255,255,255,0.92)' }}>
            📍 {jarak} km dari Anda
          </span>
        )}
      </div>
      <div style={{ padding: 18 }}>
        <h3 style={{ marginBottom: 4 }}>{villa.nama_villa}</h3>

        {villa.google_rating ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <StarDisplay rating={Number(villa.google_rating)} size={13} />
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-soft)' }}>{villa.google_rating} · Google</span>
          </div>
        ) : villa.rating_rata ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <StarDisplay rating={Number(villa.rating_rata)} size={13} />
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-soft)' }}>({villa.jumlah_ulasan})</span>
          </div>
        ) : (
          <p style={{ fontSize: '0.78rem', color: 'var(--color-text-soft)', margin: '0 0 8px' }}>Belum ada ulasan</p>
        )}

        <p style={{ fontSize: '0.85rem', margin: '0 0 10px' }}>{villa.alamat}</p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, color: 'var(--color-clay)' }}>
            {formatRupiah(villa.harga_mulai)}<span style={{ color: 'var(--color-text-soft)', fontWeight: 400 }}>/malam</span>
          </span>
          {matchPercent !== undefined && matchPercent !== null && !Number.isNaN(matchPercent) && (
            <span className="badge" title="Tingkat kesesuaian dengan preferensi umum">{matchPercent}% cocok</span>
          )}
        </div>
      </div>
    </Link>
  );
}