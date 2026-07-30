import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import AdminLayout from '../../components/AdminLayout.jsx';
import Loader from '../../components/Loader.jsx';

export default function HasilPerhitungan() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  function load() {
    api.get('/saw/detail').then((res) => setData(res.data)).catch(() => setError('Gagal memuat detail perhitungan.'));
  }
  useEffect(() => { load(); }, []);

  async function handleSimpan() {
    setSaving(true); setError(''); setSuccess('');
    try {
      await api.post('/saw/simpan');
      setSuccess('Snapshot hasil perhitungan berhasil disimpan ke riwayat.');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan hasil.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout title="Hasil Perhitungan Simple Additive Weighting" subtitle="Rincian lengkap tiap tahap perhitungan Simple Additive Weighting.">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      {!data && <Loader />}

      {data && data.hasil.length === 0 && <p>Belum ada data yang cukup untuk dihitung. Lengkapi villa, kriteria, dan matriks nilai terlebih dahulu.</p>}

      {data && data.hasil.length > 0 && (
        <>
          <section style={{ marginBottom: 32 }}>
            <h3>1. Bobot Kriteria (Dinormalisasi)</h3>
            <div className="card" style={{ overflow: 'auto' }}>
              <table>
                <thead><tr><th>Kode</th><th>Nama</th><th>Jenis</th><th className="num">Bobot Asli</th><th className="num">Bobot Normal</th></tr></thead>
                <tbody>
                  {data.matriksBobot.map((b) => (
                    <tr key={b.kode}>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{b.kode}</td>
                      <td>{b.nama}</td>
                      <td><span className="badge">{b.jenis}</span></td>
                      <td className="num">{b.bobot_asli}</td>
                      <td className="num">{b.bobot_normal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section style={{ marginBottom: 32 }}>
            <h3>2. Matriks Keputusan (X)</h3>
            <div className="card" style={{ overflow: 'auto' }}>
              <table>
                <thead>
                  <tr><th>Villa</th>{data.kriteria.map((k) => <th key={k.id} className="num">{k.kode}</th>)}</tr>
                </thead>
                <tbody>
                  {data.matriksX.map((row) => (
                    <tr key={row.villa_id}>
                      <td style={{ fontWeight: 600 }}>{row.nama_villa}</td>
                      {data.kriteria.map((k) => <td key={k.id} className="num">{row.nilai[k.kode]}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section style={{ marginBottom: 32 }}>
            <h3>3. Matriks Normalisasi (R)</h3>
            <div className="card" style={{ overflow: 'auto' }}>
              <table>
                <thead>
                  <tr><th>Villa</th>{data.kriteria.map((k) => <th key={k.id} className="num">{k.kode}</th>)}</tr>
                </thead>
                <tbody>
                  {data.matriksR.map((row) => (
                    <tr key={row.villa_id}>
                      <td style={{ fontWeight: 600 }}>{row.nama_villa}</td>
                      {data.kriteria.map((k) => <td key={k.id} className="num">{row.nilai[k.kode]}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section style={{ marginBottom: 32 }}>
            <h3>4. Nilai Preferensi &amp; Peringkat Akhir</h3>
            <div className="card" style={{ overflow: 'auto' }}>
              <table>
                <thead><tr><th style={{ width: 70 }}>Rank</th><th>Villa</th><th className="num">Nilai Preferensi (V)</th></tr></thead>
                <tbody>
                  {data.hasil.map((h) => (
                    <tr key={h.villa_id}>
                      <td><span className={`badge ${h.ranking === 1 ? 'badge-rank-1' : ''}`}>#{h.ranking}</span></td>
                      <td style={{ fontWeight: 600 }}>{h.nama_villa}</td>
                      <td className="num">{h.nilai_preferensi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <button className="btn btn-clay" onClick={handleSimpan} disabled={saving}>
            {saving ? 'Menyimpan…' : 'Simpan Snapshot ke Riwayat'}
          </button>
        </>
      )}
    </AdminLayout>
  );
}
