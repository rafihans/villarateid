import React, { useEffect, useMemo, useState } from 'react';
import api from '../../api/axios';
import AdminLayout from '../../components/AdminLayout.jsx';
import Loader from '../../components/Loader.jsx';

const KATEGORI_PRESET = ['Fasilitas Umum', 'Layanan Hotel', 'Makanan & Minuman'];
const emptyForm = { nama: '', icon: '', kategori: KATEGORI_PRESET[0] };

export default function FasilitasManage() {
  const [list, setList] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  function load() {
    api.get('/fasilitas').then((res) => setList(res.data)).catch(() => setError('Gagal memuat data fasilitas.'));
  }
  useEffect(() => { load(); }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEdit(f) {
    setEditingId(f.id);
    setForm({ nama: f.nama || '', icon: f.icon || '', kategori: f.kategori || KATEGORI_PRESET[0] });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setSuccess(''); setSaving(true);
    try {
      if (editingId) {
        await api.put(`/fasilitas/${editingId}`, form);
        setSuccess('Fasilitas berhasil diperbarui.');
      } else {
        await api.post('/fasilitas', form);
        setSuccess('Fasilitas berhasil ditambahkan.');
      }
      resetForm();
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan fasilitas.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Hapus fasilitas ini? Fasilitas ini juga akan hilang dari semua villa yang memilikinya.')) return;
    try {
      await api.delete('/fasilitas/' + id);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus fasilitas.');
    }
  }

  const kategoriTersedia = useMemo(() => {
    const set = new Set(KATEGORI_PRESET);
    (list || []).forEach((f) => f.kategori && set.add(f.kategori));
    return Array.from(set);
  }, [list]);

  const grouped = useMemo(() => {
    const map = {};
    (list || []).forEach((f) => {
      const k = f.kategori || 'Fasilitas Umum';
      if (!map[k]) map[k] = [];
      map[k].push(f);
    });
    return map;
  }, [list]);

  return (
    <AdminLayout title="Kelola Fasilitas" subtitle="Daftar master fasilitas beserta kategorinya, dipakai untuk semua villa.">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ padding: 24, marginBottom: 32 }}>
        <h3>{editingId ? 'Ubah Fasilitas' : 'Tambah Fasilitas'}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 14, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="field" style={{ marginBottom: 0, flex: 2, minWidth: 180 }}>
            <label>Nama Fasilitas</label>
            <input
              type="text" value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              placeholder="Contoh: WiFi" required
            />
          </div>
          <div className="field" style={{ marginBottom: 0, flex: 1, minWidth: 100 }}>
            <label>Ikon (emoji, opsional)</label>
            <input
              type="text" value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              placeholder="📶"
            />
          </div>
          <div className="field" style={{ marginBottom: 0, flex: 1, minWidth: 180 }}>
            <label>Kategori</label>
            <input
              type="text" value={form.kategori} list="kategori-list"
              onChange={(e) => setForm({ ...form, kategori: e.target.value })}
              placeholder="Fasilitas Umum" required
            />
            <datalist id="kategori-list">
              {kategoriTersedia.map((k) => <option key={k} value={k} />)}
            </datalist>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Menyimpan…' : editingId ? 'Simpan Perubahan' : 'Tambah'}
            </button>
            {editingId && <button type="button" className="btn btn-ghost" onClick={resetForm}>Batal</button>}
          </div>
        </form>
      </div>

      {!list && <Loader />}
      {list && Object.keys(grouped).sort().map((kategori) => (
        <div key={kategori} className="card" style={{ overflow: 'hidden', marginBottom: 20 }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--color-line)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <strong>{kategori}</strong>
            <span className="badge">{grouped[kategori].length}</span>
          </div>
          <table>
            <thead><tr><th>Ikon</th><th>Nama Fasilitas</th><th></th></tr></thead>
            <tbody>
              {grouped[kategori].map((f) => (
                <tr key={f.id}>
                  <td style={{ fontSize: '1.2rem' }}>{f.icon || '—'}</td>
                  <td style={{ fontWeight: 600 }}>{f.nama}</td>
                  <td style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => startEdit(f)}>Ubah</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(f.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      {list && list.length === 0 && (
        <p style={{ color: 'var(--color-text-soft)' }}>Belum ada fasilitas. Tambahkan di atas.</p>
      )}
    </AdminLayout>
  );
}
