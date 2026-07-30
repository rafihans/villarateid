import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { IMAGE_BASE_URL } from '../../api/axios';
import Loader from '../../components/Loader.jsx';

const LABEL_PRIORITAS = { H: 'Budget hemat', F: 'Fasilitas lengkap' };

export default function RiwayatPencarian() {
  const [riwayat, setRiwayat] = useState(null);
  const [error, setError] = useState('');

  function load() {
    api.get('/riwayat')
      .then((res) => setRiwayat(res.data))
      .catch(() => setError('Gagal memuat riwayat pencarian.'));
  }
  useEffect(() => { load(); }, []);

  async function handleHapus(id) {
    if (!window.confirm('Hapus riwayat pencarian ini?')) return;
    try {
      await api.delete(`/riwayat/${id}`);
      setRiwayat((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      alert('Gagal menghapus riwayat.');
    }
  }

  return (
    <div className="container" style={{ padding: '56px 24px 80px' }}>
      <span className="eyebrow">Riwayat Anda</span>
      <h1 style={{ marginTop: 8 }}>Riwayat Pencarian</h1>
      <p style={{ maxWidth: 640, marginBottom: 28 }}>
        Preferensi pencarian rekomendasi villa yang pernah Anda buat, tersimpan otomatis setiap kali Anda menghitung rekomendasi saat login.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {!riwayat && !error && <Loader />}

      {riwayat && riwayat.length === 0 && (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--color-text-soft)', marginBottom: 16 }}>
            Belum ada riwayat pencarian. Coba hitung rekomendasi di halaman Rekomendasi sambil login.
          </p>
          <Link to="/rekomendasi" className="btn btn-clay">Ke Halaman Rekomendasi</Link>
        </div>
      )}

      {riwayat && riwayat.length > 0 && (
        <div style={{ display: 'grid', gap: 14 }}>
          {riwayat.map((r) => {
            const pref = typeof r.preferensi === 'string' ? JSON.parse(r.preferensi) : r.preferensi;
            return (
              <div key={r.id} className="card" style={{ padding: 20, display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', flex: 1, minWidth: 260 }}>
                  {r.gambar ? (
                    <img src={`${IMAGE_BASE_URL}${r.gambar}`} alt="" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 10 }} />
                  ) : (
                    <div style={{ width: 64, height: 64, borderRadius: 10, background: 'var(--color-bg-alt)' }} />
                  )}
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-text-soft)', marginBottom: 4 }}>
                      {new Date(r.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                      {pref?.budget && <span className="badge">Budget ≤ Rp{Number(pref.budget).toLocaleString('id-ID')}</span>}
                      {pref?.rating && <span className="badge">Rating ≥ {pref.rating}</span>}
                      {pref?.prioritas && <span className="badge">Prioritas: {LABEL_PRIORITAS[pref.prioritas] || pref.prioritas}</span>}
                      {pref?.lokasi && <span className="badge">📍 {pref.lokasi}</span>}
                    </div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-soft)' }}>
                      {r.jumlah_hasil} villa cocok{r.nama_villa ? ` · Teratas: ${r.nama_villa}` : ''}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {r.villa_id && (
                    <Link to={`/villa/${r.villa_id}`} className="btn btn-ghost btn-sm">Lihat Villa</Link>
                  )}
                  <button className="btn btn-ghost btn-sm" onClick={() => handleHapus(r.id)} style={{ color: 'var(--color-clay)' }}>Hapus</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
