import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import VillaCard from '../../components/VillaCard.jsx';
import Loader from '../../components/Loader.jsx';
import useFavorit from '../../hooks/useFavorit.js';
import UserAuthModal from '../../components/UserAuthModal.jsx';

export default function VillaList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [villaList, setVillaList] = useState(null);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState({
    hargaMax: 4000000,
    ratingMin: 0,
    kamarMin: 0,
    kategori: searchParams.get('kategori') || '',
    fasilitas: [],
  });
  const [error, setError] = useState('');
  const [fasilitasList, setFasilitasList] = useState([]);
  const { isFavorited, toggleFavorit } = useFavorit();
  const [showAuthModal, setShowAuthModal] = useState(false);

  async function handleToggleFavorit(villaId) {
    const res = await toggleFavorit(villaId);
    if (res.needLogin) setShowAuthModal(true);
    else if (res.error) alert(res.error);
  }

  useEffect(() => {
    api.get('/villa')
      .then((res) => setVillaList(res.data))
      .catch(() => setError('Gagal memuat daftar villa.'));

    api.get('/fasilitas')
      .then((res) => setFasilitasList(res.data || []))
      .catch(() => setFasilitasList([]));
  }, []);

  // kalau URL berubah (mis. klik link "Cari" dari beranda lagi), sinkronkan ulang form filter
  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    const kategoriParam = searchParams.get('kategori') || '';
    setQuery(qParam);
    setFilters((prev) => ({ ...prev, kategori: kategoriParam }));
  }, [searchParams]);

  const filtered = useMemo(() => {
    if (!villaList) return [];
    const q = query.toLowerCase();
    return villaList.filter((v) => {
      const matchesQ = (v.nama_villa || '').toLowerCase().includes(q) || (v.alamat || '').toLowerCase().includes(q);
      const matchesHarga = Number(v.harga_mulai || 0) <= Number(filters.hargaMax || 0);
      const ratingPakai = Number(v.google_rating || v.rating_rata || 0);
      const matchesRating = ratingPakai >= Number(filters.ratingMin || 0);
      const matchesKamar = Number(v.jumlah_kamar || 0) >= Number(filters.kamarMin || 0);
      const matchesKategori = !filters.kategori || (v.kategori || '').toLowerCase() === filters.kategori.toLowerCase();
      const matchesFasilitas = filters.fasilitas.length === 0 || filters.fasilitas.every((f) => (v.fasilitas_list || '').split(',').includes(f));
      return matchesQ && matchesHarga && matchesRating && matchesKamar && matchesKategori && matchesFasilitas;
    });
  }, [villaList, query, filters]);

  const toggleFasilitas = (nama) => {
    setFilters((prev) => ({
      ...prev,
      fasilitas: prev.fasilitas.includes(nama)
        ? prev.fasilitas.filter((item) => item !== nama)
        : [...prev.fasilitas, nama],
    }));
  };

  return (
    <div className="container" style={{ padding: '56px 24px' }}>
      <span className="eyebrow">Semua Alternatif</span>
      <h1 style={{ marginTop: 8, marginBottom: 24 }}>Daftar Villa di Kawasan Puncak</h1>

      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <div className="filter-grid">
          <div className="field">
            <label>Cari villa</label>
            <input type="text" placeholder="Nama villa atau alamat..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="field">
            <label>Budget maksimal</label>
            <input type="number" min="500000" step="500000" value={filters.hargaMax} onChange={(e) => setFilters({ ...filters, hargaMax: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label>Minimal rating (Google Maps, jika ada)</label>
            <input type="number" min="0" max="5" step="0.1" value={filters.ratingMin} onChange={(e) => setFilters({ ...filters, ratingMin: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label>Minimal kamar</label>
            <input type="number" min="0" value={filters.kamarMin} onChange={(e) => setFilters({ ...filters, kamarMin: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label>Kategori</label>
            <select value={filters.kategori} onChange={(e) => setFilters({ ...filters, kategori: e.target.value })}>
              <option value="">Semua</option>
              <option value="Murah">Murah</option>
              <option value="Keluarga">Keluarga</option>
              <option value="Private Pool">Private Pool</option>
              <option value="Mewah">Mewah</option>
            </select>
          </div>
        </div>

        {fasilitasList.length > 0 && (
          <div className="field">
            <label>Fasilitas</label>
            <div className="filter-chip-group">
              {fasilitasList.map((f) => (
                <button type="button" key={f.id} className={`filter-chip ${filters.fasilitas.includes(f.nama) ? 'active' : ''}`} onClick={() => toggleFasilitas(f.nama)}>
                  {f.nama}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {!villaList && !error && <Loader />}

      {villaList && (
        <>
          <p style={{ marginBottom: 20 }}>{filtered.length} villa ditemukan.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 22 }}>
            {filtered.map((v) => <VillaCard key={v.id} villa={v} isFavorited={isFavorited(v.id)} onToggleFavorite={handleToggleFavorit} />)}
          </div>
        </>
      )}

      {showAuthModal && <UserAuthModal onClose={() => setShowAuthModal(false)} />}
    </div>
  );
}
