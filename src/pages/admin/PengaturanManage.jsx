import React, { useEffect, useState } from 'react';
import api, { IMAGE_BASE_URL } from '../../api/axios';
import AdminLayout from '../../components/AdminLayout.jsx';
import Loader from '../../components/Loader.jsx';

export default function PengaturanManage() {
  const [pengaturan, setPengaturan] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [resolusiWarning, setResolusiWarning] = useState('');

  function load() {
    api.get('/pengaturan').then((res) => setPengaturan(res.data)).catch(() => setError('Gagal memuat pengaturan.'));
  }
  useEffect(() => { load(); }, []);

  function handleFile(e) {
    const f = e.target.files[0];
    setFile(f);
    setResolusiWarning('');
    if (!f) { setPreview(null); return; }

    const url = URL.createObjectURL(f);
    setPreview(url);

    const img = new Image();
    img.onload = () => {
      if (img.width < 1600) {
        setResolusiWarning(
          `Lebar foto ini ${img.width}px — di bawah rekomendasi 1600px. Foto akan diregangkan mengisi layar lebar dan bisa terlihat buram/pecah. Sebaiknya pakai foto beresolusi lebih besar.`
        );
      }
    };
    img.src = url;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) return;
    setSaving(true); setError(''); setSuccess('');
    try {
      const fd = new FormData();
      fd.append('hero_image', file);
      await api.put('/pengaturan', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess('Gambar latar beranda berhasil diperbarui.');
      setFile(null);
      setPreview(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan gambar.');
    } finally {
      setSaving(false);
    }
  }

  if (!pengaturan) return <AdminLayout title="Pengaturan" subtitle="Pengaturan tampilan situs."><Loader /></AdminLayout>;

  const currentUrl = pengaturan.hero_image ? `${IMAGE_BASE_URL}${pengaturan.hero_image}` : null;

  return (
    <AdminLayout title="Pengaturan" subtitle="Atur tampilan gambar latar (hero) di halaman Beranda.">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ padding: 24, maxWidth: 640 }}>
        <h3 style={{ marginTop: 0 }}>Gambar Latar Beranda</h3>
        <p style={{ color: 'var(--color-text-soft)', fontSize: '0.88rem' }}>
          Gambar ini akan tampil sebagai latar belakang penuh lebar di bagian paling atas halaman Beranda
          (tempat judul besar dan kotak pencarian villa). Disarankan foto villa/pemandangan berorientasi
          lanskap (mendatar), minimal lebar 1600px, agar tidak pecah.
        </p>

        <div style={{ marginBottom: 16 }}>
          <span className="eyebrow">Saat ini terpasang</span>
          <div style={{ marginTop: 8, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--color-line)', minHeight: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1F3A2E' }}>
            {currentUrl ? (
              <img src={currentUrl} alt="Latar beranda saat ini" style={{ width: '100%', maxHeight: 240, objectFit: 'cover' }} />
            ) : (
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', padding: 24 }}>
                Belum ada gambar — beranda memakai latar hijau bawaan.
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Ganti dengan gambar baru</label>
            <input type="file" accept="image/*" onChange={handleFile} />
          </div>

          {preview && (
            <div style={{ marginBottom: 16 }}>
              <span className="eyebrow">Preview</span>
              <img src={preview} alt="Preview" style={{ width: '100%', maxHeight: 240, objectFit: 'cover', borderRadius: 12, marginTop: 8 }} />
              {resolusiWarning && (
                <p style={{ color: 'var(--color-clay)', fontSize: '0.82rem', marginTop: 8 }}>⚠️ {resolusiWarning}</p>
              )}
            </div>
          )}

          <button type="submit" className="btn btn-clay" disabled={!file || saving}>
            {saving ? 'Menyimpan…' : 'Simpan Gambar'}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}
