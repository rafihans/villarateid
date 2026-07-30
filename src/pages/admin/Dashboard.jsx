import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import AdminLayout from '../../components/AdminLayout.jsx';
import Loader from '../../components/Loader.jsx';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/villa'),
      api.get('/kriteria'),
      api.get('/saw/hasil'),
    ]).then(([villaRes, kriteriaRes, hasilRes]) => {
      setStats({
        totalVilla: villaRes.data.length,
        totalKriteria: kriteriaRes.data.length,
        top: hasilRes.data.hasil[0] || null,
      });
    }).catch(() => setStats({ totalVilla: 0, totalKriteria: 0, top: null }));
  }, []);

  return (
    <AdminLayout title="Dashboard" subtitle="Ringkasan data sistem penunjang keputusan.">
      {!stats && <Loader />}
      {stats && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 32 }}>
            <div className="card" style={{ padding: 22 }}>
              <span className="eyebrow">Total Villa</span>
              <h2 style={{ marginTop: 8 }}>{stats.totalVilla}</h2>
              <Link to="/admin/villa" className="btn btn-ghost btn-sm">Kelola Villa</Link>
            </div>
            <div className="card" style={{ padding: 22 }}>
              <span className="eyebrow">Total Kriteria</span>
              <h2 style={{ marginTop: 8 }}>{stats.totalKriteria}</h2>
              <Link to="/admin/kriteria" className="btn btn-ghost btn-sm">Kelola Kriteria</Link>
            </div>
            <div className="card" style={{ padding: 22 }}>
              <span className="eyebrow">Peringkat #1 Saat Ini</span>
              <h3 style={{ marginTop: 8 }}>{stats.top ? stats.top.villa?.nama_villa : '-'}</h3>
              {stats.top && <span className="badge badge-rank-1">V = {stats.top.nilai_preferensi}</span>}
            </div>
          </div>

          <div className="card" style={{ padding: 24 }}>
            <h3>Langkah pengelolaan data</h3>
            <ol style={{ color: 'var(--color-text-soft)', paddingLeft: 20 }}>
              <li>Tambahkan / lengkapi data villa pada menu <strong>Data Villa</strong>.</li>
              <li>Atur kriteria penilaian dan bobotnya pada menu <strong>Kriteria</strong>.</li>
              <li>Isi nilai tiap villa untuk setiap kriteria pada menu <strong>Matriks Nilai</strong>.</li>
              <li>Lihat hasil perhitungan lengkap di menu <strong>Hasil Perhitungan</strong>.</li>
            </ol>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
