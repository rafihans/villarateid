import React, { useEffect, useMemo, useState } from 'react';
import api from '../../api/axios.js';
import AdminLayout from '../../components/AdminLayout.jsx';
import { StarDisplay } from '../../components/StarRating.jsx';

export default function UlasanManage() {
  const [ulasan, setUlasan] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');
  const [filterRating, setFilterRating] = useState('semua');

  useEffect(() => {
    fetchUlasan();
  }, []);

  async function fetchUlasan() {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/villa/ulasan/all');
      setUlasan(res.data.data || []);
    } catch (err) {
      console.error('Error fetching ulasan:', err);
      setError(err.response?.data?.message || 'Gagal memuat data ulasan.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Yakin ingin menghapus ulasan ini?')) return;
    try {
      await api.delete(`/villa/ulasan/${id}`);
      setUlasan((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus ulasan.');
    }
  }

  const filtered = useMemo(() => {
    return ulasan.filter((u) => {
      const cocokKeyword =
        !keyword ||
        u.nama_reviewer?.toLowerCase().includes(keyword.toLowerCase()) ||
        u.nama_villa?.toLowerCase().includes(keyword.toLowerCase()) ||
        (u.komentar || '').toLowerCase().includes(keyword.toLowerCase());
      const cocokRating = filterRating === 'semua' || Number(u.rating) === Number(filterRating);
      return cocokKeyword && cocokRating;
    });
  }, [ulasan, keyword, filterRating]);

  const rataRata = useMemo(() => {
    if (ulasan.length === 0) return 0;
    const total = ulasan.reduce((sum, u) => sum + Number(u.rating), 0);
    return (total / ulasan.length).toFixed(1);
  }, [ulasan]);

  return (
    <AdminLayout title="Ulasan & Rating" subtitle="Moderasi komentar dan rating yang dikirim pengunjung untuk semua villa.">
      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div className="card" style={{ padding: '16px 22px' }}>
          <span className="eyebrow">Total Ulasan</span>
          <h2 style={{ margin: '4px 0 0' }}>{ulasan.length}</h2>
        </div>
        <div className="card" style={{ padding: '16px 22px' }}>
          <span className="eyebrow">Rata-rata Rating</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <h2 style={{ margin: 0 }}>{rataRata}</h2>
            <StarDisplay rating={Number(rataRata)} size={16} />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Cari nama reviewer, villa, atau isi komentar..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ flex: 1, minWidth: 240 }}
        />
        <select value={filterRating} onChange={(e) => setFilterRating(e.target.value)}>
          <option value="semua">Semua Rating</option>
          <option value="5">5 Bintang</option>
          <option value="4">4 Bintang</option>
          <option value="3">3 Bintang</option>
          <option value="2">2 Bintang</option>
          <option value="1">1 Bintang</option>
        </select>
        <button className="btn btn-ghost btn-sm" onClick={fetchUlasan}>Muat Ulang</button>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
      {loading && <div className="loader">Loading...</div>}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--color-line)' }}>
              <th style={{ padding: 12, textAlign: 'left', fontWeight: 600 }}>Villa</th>
              <th style={{ padding: 12, textAlign: 'left', fontWeight: 600 }}>Reviewer</th>
              <th style={{ padding: 12, textAlign: 'left', fontWeight: 600 }}>Rating</th>
              <th style={{ padding: 12, textAlign: 'left', fontWeight: 600 }}>Komentar</th>
              <th style={{ padding: 12, textAlign: 'left', fontWeight: 600 }}>Tanggal</th>
              <th style={{ padding: 12, textAlign: 'left', fontWeight: 600 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} style={{ borderBottom: '1px solid var(--color-line)' }}>
                <td style={{ padding: 12, fontWeight: 600 }}>{u.nama_villa}</td>
                <td style={{ padding: 12 }}>{u.nama_reviewer}</td>
                <td style={{ padding: 12 }}><StarDisplay rating={Number(u.rating)} size={13} /></td>
                <td style={{ padding: 12, maxWidth: 320, fontSize: '0.88rem', color: 'var(--color-text-soft)' }}>
                  {u.komentar || <em>Tanpa komentar</em>}
                </td>
                <td style={{ padding: 12, fontSize: '0.82rem', color: 'var(--color-text-soft)', whiteSpace: 'nowrap' }}>
                  {new Date(u.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td style={{ padding: 12 }}>
                  <button onClick={() => handleDelete(u.id)} className="btn btn-ghost btn-sm" style={{ color: 'var(--color-clay)' }}>
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && !loading && (
        <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--color-text-soft)' }}>
          Tidak ada ulasan yang cocok.
        </p>
      )}
    </AdminLayout>
  );
}
