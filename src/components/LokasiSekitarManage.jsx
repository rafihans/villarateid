import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const KATEGORI = [
  { key: 'wisata', label: 'Tempat Wisata', icon: '🏞️' },
  { key: 'kafe', label: 'Kafe', icon: '☕' },
  { key: 'restoran', label: 'Restoran', icon: '🍽️' },
];

const emptyForm = { kategori: 'wisata', nama: '', jarak_km: '', google_maps_url: '' };

export default function LokasiSekitarManage({ villaId }) {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showManual, setShowManual] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function load() {
    api.get(`/lokasi-sekitar/villa/${villaId}`).then((res) => setList(res.data)).catch(() => setList([]));
  }
  useEffect(() => { if (villaId) load(); }, [villaId]);

  async function handleCariOtomatis() {
    setSearching(true); setError(''); setSuccess('');
    try {
      const res = await api.post(`/lokasi-sekitar/villa/${villaId}/cari-otomatis`);
      setSuccess(res.data.message);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mencari lokasi sekitar otomatis.');
    } finally {
      setSearching(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.nama.trim()) return;
    setSaving(true); setError(''); setSuccess('');
    try {
      await api.post('/lokasi-sekitar', { ...form, villa_id: villaId });
      setSuccess('Lokasi berhasil ditambahkan.');
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menambahkan lokasi.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Hapus lokasi ini?')) return;
    try {
      await api.delete(`/lokasi-sekitar/${id}`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus lokasi.');
    }
  }

  return (
    <div className="card" style={{ padding: 24, marginBottom: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 4 }}>
        <h3 style={{ margin: 0 }}>Lokasi Sekitar (Wisata / Kafe / Restoran)</h3>
        <button type="button" className="btn btn-clay btn-sm" onClick={handleCariOtomatis} disabled={searching}>
          {searching ? 'Mencari…' : '🔄 Cari Otomatis'}
        </button>
      </div>
      <p style={{ fontSize: '0.82rem', color: 'var(--color-text-soft)', marginTop: 6, marginBottom: 16 }}>
        Klik <strong>Cari Otomatis</strong> — sistem akan mencari tempat wisata, kafe, dan restoran dalam radius 3&nbsp;km
        dari koordinat villa ini secara otomatis. Villa harus sudah punya latitude/longitude yang terisi
        (isi lewat kotak "Cari Koordinat dari Alamat" di atas kalau belum).
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {KATEGORI.map((k) => {
        const items = list.filter((l) => l.kategori === k.key);
        if (items.length === 0) return null;
        return (
          <div key={k.key} style={{ marginBottom: 16 }}>
            <span className="eyebrow">{k.icon} {k.label}</span>
            <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
              {items.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', border: '1px solid var(--color-line)', borderRadius: 8 }}>
                  <div>
                    <strong style={{ fontSize: '0.9rem' }}>{item.nama}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-soft)', marginLeft: 8 }}>
                      {item.jarak_km ? `${item.jarak_km} km` : ''}
                    </span>
                    {item.sumber === 'manual' && (
                      <span className="badge" style={{ marginLeft: 8, fontSize: '0.68rem' }}>manual</span>
                    )}
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(item.id)} style={{ color: 'var(--color-clay)' }}>Hapus</button>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {list.length === 0 && (
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-soft)' }}>
          Belum ada lokasi sekitar. Klik "Cari Otomatis" di atas, atau tambah manual di bawah.
        </p>
      )}

      <button
        type="button"
        onClick={() => setShowManual((v) => !v)}
        style={{ background: 'none', border: 'none', color: 'var(--color-clay)', fontSize: '0.85rem', cursor: 'pointer', padding: 0, marginTop: 8 }}
      >
        {showManual ? '− Sembunyikan tambah manual' : '+ Tambah manual (kalau tempatnya tidak ketemu otomatis)'}
      </button>

      {showManual && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap', marginTop: 14, paddingTop: 14, borderTop: '1px dashed var(--color-line)' }}>
          <div className="field" style={{ marginBottom: 0, minWidth: 140 }}>
            <label>Kategori</label>
            <select value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })}>
              {KATEGORI.map((k) => <option key={k.key} value={k.key}>{k.icon} {k.label}</option>)}
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0, flex: 2, minWidth: 180 }}>
            <label>Nama Tempat</label>
            <input type="text" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Contoh: Taman Safari Indonesia" required />
          </div>
          <div className="field" style={{ marginBottom: 0, width: 110 }}>
            <label>Jarak (km)</label>
            <input type="number" min="0" step="0.1" value={form.jarak_km} onChange={(e) => setForm({ ...form, jarak_km: e.target.value })} placeholder="2.5" />
          </div>
          <div className="field" style={{ marginBottom: 0, flex: 2, minWidth: 220 }}>
            <label>Link Google Maps</label>
            <input type="url" value={form.google_maps_url} onChange={(e) => setForm({ ...form, google_maps_url: e.target.value })} placeholder="https://maps.app.goo.gl/..." />
          </div>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? 'Menyimpan…' : 'Tambah'}
          </button>
        </form>
      )}
    </div>
  );
}
