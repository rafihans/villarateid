import React, { useEffect, useState } from 'react';
import api, { IMAGE_BASE_URL } from '../api/axios';
import { StarDisplay } from './StarRating.jsx';

export default function VillaGaleriUlasan({ villaId }) {
  const [galeri, setGaleri] = useState([]);
  const [ulasan, setUlasan] = useState([]);
  const [files, setFiles] = useState(null);
  const [kategoriUpload, setKategoriUpload] = useState('villa');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const KATEGORI_FOTO = [
    { key: 'villa', label: 'Villa (Umum)' },
    { key: 'kamar_tidur', label: 'Kamar Tidur' },
    { key: 'kamar_mandi', label: 'Kamar Mandi' },
    { key: 'fasilitas', label: 'Fasilitas' },
  ];

  function load() {
    api.get(`/villa/${villaId}`).then((res) => setGaleri(res.data.galeri || []));
    api.get(`/villa/${villaId}/ulasan`).then((res) => setUlasan(res.data));
  }

  useEffect(() => { if (villaId) load(); }, [villaId]);

  async function handleUpload(e) {
    e.preventDefault();
    if (!files || files.length === 0) return;
    setUploading(true); setError(''); setSuccess('');
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('gambar', f));
      fd.append('kategori', kategoriUpload);
      await api.post(`/villa/${villaId}/gambar`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess('Foto berhasil ditambahkan ke galeri.');
      setFiles(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteGambar(gambarId) {
    if (!window.confirm('Hapus foto ini dari galeri?')) return;
    try {
      await api.delete(`/villa/gambar/${gambarId}`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus foto.');
    }
  }

  async function handleDeleteUlasan(ulasanId) {
    if (!window.confirm('Hapus ulasan ini? Biasanya dipakai untuk membersihkan spam.')) return;
    try {
      await api.delete(`/villa/ulasan/${ulasanId}`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus ulasan.');
    }
  }

  return (
    <div className="card" style={{ padding: 24, marginBottom: 32 }}>
      <h3>Galeri Foto &amp; Ulasan</h3>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <span className="eyebrow">Galeri Foto Tambahan</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: '10px 0 16px' }}>
        {galeri.length === 0 && <p style={{ color: 'var(--color-text-soft)', fontSize: '0.85rem' }}>Belum ada foto tambahan.</p>}
        {galeri.map((g) => (
          <div key={g.id} style={{ position: 'relative' }}>
            <img src={`${IMAGE_BASE_URL}${g.url}`} alt="" style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 8 }} />
            <span style={{
              position: 'absolute', bottom: 4, left: 4, right: 4, textAlign: 'center',
              background: 'rgba(18,36,28,0.72)', color: '#fff', fontSize: '0.62rem',
              padding: '2px 4px', borderRadius: 5,
            }}>
              {KATEGORI_FOTO.find((k) => k.key === g.kategori)?.label || 'Villa'}
            </span>
            <button
              onClick={() => handleDeleteGambar(g.id)}
              aria-label="Hapus foto"
              style={{
                position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: '50%',
                border: 'none', background: 'var(--color-danger)', color: '#fff', cursor: 'pointer', fontSize: '0.8rem',
              }}
            >×</button>
          </div>
        ))}
      </div>

      <form onSubmit={handleUpload} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 28, flexWrap: 'wrap' }}>
        <select value={kategoriUpload} onChange={(e) => setKategoriUpload(e.target.value)} style={{ width: 160 }}>
          {KATEGORI_FOTO.map((k) => <option key={k.key} value={k.key}>{k.label}</option>)}
        </select>
        <input type="file" accept="image/*" multiple onChange={(e) => setFiles(e.target.files)} />
        <button type="submit" className="btn btn-primary btn-sm" disabled={uploading}>
          {uploading ? 'Mengunggah…' : 'Tambah ke Galeri'}
        </button>
      </form>

      <span className="eyebrow">Moderasi Ulasan ({ulasan.length})</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
        {ulasan.length === 0 && <p style={{ color: 'var(--color-text-soft)', fontSize: '0.85rem' }}>Belum ada ulasan untuk villa ini.</p>}
        {ulasan.map((u) => (
          <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--color-line)', paddingBottom: 10 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <strong>{u.nama_reviewer}</strong>
                <StarDisplay rating={u.rating} size={13} />
              </div>
              {u.komentar && <p style={{ margin: '4px 0 0', fontSize: '0.88rem' }}>{u.komentar}</p>}
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUlasan(u.id)}>Hapus</button>
          </div>
        ))}
      </div>
    </div>
  );
}