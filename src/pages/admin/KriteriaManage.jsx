import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import AdminLayout from '../../components/AdminLayout.jsx';
import Loader from '../../components/Loader.jsx';

const emptyForm = { kode: '', nama: '', bobot: '', jenis: 'benefit', satuan: '', keterangan: '' };

export default function KriteriaManage() {
  const [list, setList] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  function load() {
    api.get('/kriteria').then((res) => setList(res.data)).catch(() => setError('Gagal memuat data kriteria.'));
  }
  useEffect(() => { load(); }, []);

  const totalBobot = list ? list.reduce((s, k) => s + Number(k.bobot), 0) : 0;

  function resetForm() { setForm(emptyForm); setEditingId(null); }

  function startEdit(k) {
    setEditingId(k.id);
    setForm({ kode: k.kode, nama: k.nama, bobot: k.bobot, jenis: k.jenis, satuan: k.satuan || '', keterangan: k.keterangan || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setSuccess(''); setSaving(true);
    try {
      if (editingId) {
        await api.put(`/kriteria/${editingId}`, form);
        setSuccess('Kriteria berhasil diperbarui.');
      } else {
        await api.post('/kriteria', form);
        setSuccess('Kriteria berhasil ditambahkan.');
      }
      resetForm();
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan kriteria.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Hapus kriteria ini? Nilai yang terkait juga akan terhapus.')) return;
    try {
      await api.delete(`/kriteria/${id}`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus kriteria.');
    }
  }

  return (
    <AdminLayout title="Kriteria Penilaian" subtitle="Atur kriteria SAW beserta bobot dan jenisnya (benefit / cost).">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ padding: 24, marginBottom: 32 }}>
        <h3>{editingId ? 'Ubah Kriteria' : 'Tambah Kriteria Baru'}</h3>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: 16 }}>
            <div className="field">
              <label>Kode</label>
              <input type="text" placeholder="C1" value={form.kode} onChange={(e) => setForm({ ...form, kode: e.target.value })} required />
            </div>
            <div className="field">
              <label>Nama Kriteria</label>
              <input type="text" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} required />
            </div>
            <div className="field">
              <label>Satuan</label>
              <input type="text" placeholder="Rp, km, unit..." value={form.satuan} onChange={(e) => setForm({ ...form, satuan: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="field">
              <label>Bobot</label>
              <input type="number" step="0.01" min="0" value={form.bobot} onChange={(e) => setForm({ ...form, bobot: e.target.value })} required />
            </div>
            <div className="field">
              <label>Jenis</label>
              <select value={form.jenis} onChange={(e) => setForm({ ...form, jenis: e.target.value })}>
                <option value="benefit">Benefit (semakin besar semakin baik)</option>
                <option value="cost">Cost (semakin kecil semakin baik)</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label>Keterangan</label>
            <input type="text" value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Menyimpan…' : editingId ? 'Simpan Perubahan' : 'Tambah Kriteria'}
            </button>
            {editingId && <button type="button" className="btn btn-ghost" onClick={resetForm}>Batal</button>}
          </div>
        </form>
      </div>

      {!list && <Loader />}
      {list && (
        <>
          <div style={{ marginBottom: 12 }}>
            <span className="badge" style={{ background: totalBobot === 100 ? 'var(--color-bg-alt)' : '#FBE7E0' }}>
              Total bobot saat ini: {totalBobot} {totalBobot !== 100 ? '(disarankan berjumlah 100, sistem akan tetap menormalisasi otomatis)' : ''}
            </span>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <table>
              <thead>
                <tr><th>Kode</th><th>Nama</th><th>Jenis</th><th className="num">Bobot</th><th></th></tr>
              </thead>
              <tbody>
                {list.map((k) => (
                  <tr key={k.id}>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{k.kode}</td>
                    <td style={{ fontWeight: 600 }}>{k.nama}<div style={{ color: 'var(--color-text-soft)', fontSize: '0.78rem' }}>{k.keterangan}</div></td>
                    <td><span className="badge">{k.jenis}</span></td>
                    <td className="num">{k.bobot}</td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => startEdit(k)}>Ubah</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(k.id)}>Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
