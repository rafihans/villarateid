import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import AdminLayout from '../../components/AdminLayout.jsx';
import Loader from '../../components/Loader.jsx';

export default function NilaiManage() {
  const [matriks, setMatriks] = useState(null);
  const [values, setValues] = useState({}); // key `${villaId}-${kriteriaId}` -> nilai
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  function load() {
    api.get('/nilai').then((res) => {
      setMatriks(res.data);
      const map = {};
      res.data.nilai.forEach((n) => { map[`${n.villa_id}-${n.kriteria_id}`] = n.nilai; });
      setValues(map);
    }).catch(() => setError('Gagal memuat matriks nilai.'));
  }
  useEffect(() => { load(); }, []);

  function handleChange(villaId, kriteriaId, val) {
    setValues((prev) => ({ ...prev, [`${villaId}-${kriteriaId}`]: val }));
  }

  async function handleSaveAll() {
    if (!matriks) return;
    setSaving(true); setError(''); setSuccess('');
    try {
      const items = [];
      matriks.villa.forEach((v) => {
        matriks.kriteria.forEach((k) => {
          const key = `${v.id}-${k.id}`;
          const nilai = values[key];
          if (nilai !== undefined && nilai !== '') {
            items.push({ villa_id: v.id, kriteria_id: k.id, nilai: Number(nilai) });
          }
        });
      });
      await api.post('/nilai/batch', { items });
      setSuccess('Matriks nilai berhasil disimpan.');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan matriks nilai.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout title="Matriks Nilai" subtitle="Isi nilai setiap villa untuk setiap kriteria, lalu simpan sekaligus.">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {!matriks && <Loader />}
      {matriks && matriks.villa.length === 0 && (
        <p>Belum ada data villa. Tambahkan villa terlebih dahulu di menu Data Villa.</p>
      )}
      {matriks && matriks.kriteria.length === 0 && (
        <p>Belum ada kriteria. Tambahkan kriteria terlebih dahulu di menu Kriteria.</p>
      )}

      {matriks && matriks.villa.length > 0 && matriks.kriteria.length > 0 && (
        <div className="card" style={{ overflow: 'auto', padding: 4 }}>
          <table>
            <thead>
              <tr>
                <th>Villa</th>
                {matriks.kriteria.map((k) => (
                  <th key={k.id} className="num">{k.kode}<div style={{ fontWeight: 400, textTransform: 'none', fontFamily: 'var(--font-body)' }}>{k.nama}</div></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matriks.villa.map((v) => (
                <tr key={v.id}>
                  <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{v.nama_villa}</td>
                  {matriks.kriteria.map((k) => (
                    <td key={k.id} style={{ minWidth: 110 }}>
                      <input
                        type="number"
                        step="0.01"
                        value={values[`${v.id}-${k.id}`] ?? ''}
                        onChange={(e) => handleChange(v.id, k.id, e.target.value)}
                        style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {matriks && matriks.villa.length > 0 && matriks.kriteria.length > 0 && (
        <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={handleSaveAll} disabled={saving}>
          {saving ? 'Menyimpan…' : 'Simpan Semua Nilai'}
        </button>
      )}
    </AdminLayout>
  );
}
