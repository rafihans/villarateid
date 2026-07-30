import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import VillaCard from '../../components/VillaCard.jsx';
import Loader from '../../components/Loader.jsx';
import useFavorit from '../../hooks/useFavorit.js';

export default function Favorit() {
  const [villaList, setVillaList] = useState(null);
  const [error, setError] = useState('');
  const { isFavorited, toggleFavorit } = useFavorit();

  function load() {
    api.get('/favorit')
      .then((res) => setVillaList(res.data))
      .catch(() => setError('Gagal memuat villa favorit Anda.'));
  }
  useEffect(() => { load(); }, []);

  async function handleToggleFavorit(villaId) {
    await toggleFavorit(villaId);
    setVillaList((prev) => (prev || []).filter((v) => v.id !== villaId));
  }

  return (
    <div className="container" style={{ padding: '56px 24px 80px' }}>
      <span className="eyebrow">Tersimpan</span>
      <h1 style={{ marginTop: 8 }}>Villa Favorit Saya</h1>
      <p style={{ maxWidth: 640, marginBottom: 28 }}>
        Villa yang Anda simpan untuk dilihat lagi nanti.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {!villaList && !error && <Loader />}

      {villaList && villaList.length === 0 && (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--color-text-soft)', marginBottom: 16 }}>
            Anda belum menyimpan villa apa pun. Klik ikon hati (🤍) di kartu villa mana pun untuk menyimpannya di sini.
          </p>
          <Link to="/villa" className="btn btn-clay">Jelajahi Villa</Link>
        </div>
      )}

      {villaList && villaList.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 22 }}>
          {villaList.map((v) => (
            <VillaCard key={v.id} villa={v} isFavorited={isFavorited(v.id)} onToggleFavorite={handleToggleFavorit} />
          ))}
        </div>
      )}
    </div>
  );
}
