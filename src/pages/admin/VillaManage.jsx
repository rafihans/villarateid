import React, { useEffect, useState } from 'react';
import api, { IMAGE_BASE_URL } from '../../api/axios';
import AdminLayout from '../../components/AdminLayout.jsx';
import Loader from '../../components/Loader.jsx';
import VillaGaleriUlasan from '../../components/VillaGaleriUlasan.jsx';
import LokasiSekitarManage from '../../components/LokasiSekitarManage.jsx';
import GoogleMapEmbed from '../../components/GoogleMapEmbed.jsx';

const KATEGORI_VILLA = ['Murah', 'Keluarga', 'Private Pool', 'Mewah'];
const emptyForm = { nama_villa: '', alamat: '', deskripsi: '', kontak: '', harga_mulai: '', kategori: '', jumlah_kamar: '', google_rating: '', google_maps_url: '', link_traveloka: '', link_tiket_com: '', latitude: '', longitude: '' };

export default function VillaManage() {
  const [villaList, setVillaList] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [fasilitasList, setFasilitasList] = useState([]);
  const [selectedFasilitas, setSelectedFasilitas] = useState([]);
  const [savingFasilitas, setSavingFasilitas] = useState(false);
  const [alamatCari, setAlamatCari] = useState('');
  const [geocoding, setGeocoding] = useState(false);
  const [geocodeResults, setGeocodeResults] = useState([]);
  const [geocodeError, setGeocodeError] = useState('');
  const [bulkSearching, setBulkSearching] = useState(false);
  const [bulkProgress, setBulkProgress] = useState('');
  const [bulkResult, setBulkResult] = useState('');

  async function handleCariKoordinat() {
    if (!alamatCari.trim()) return;
    setGeocoding(true);
    setGeocodeError('');
    setGeocodeResults([]);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=id&q=${encodeURIComponent(alamatCari)}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      const data = await res.json();
      if (!data.length) {
        setGeocodeError('Alamat tidak ditemukan, coba kata kunci lain (mis. tambahkan nama kecamatan).');
      } else {
        setGeocodeResults(data);
      }
    } catch (err) {
      setGeocodeError('Gagal mencari koordinat. Periksa koneksi internet Anda.');
    } finally {
      setGeocoding(false);
    }
  }

  function pilihGeocodeResult(r) {
    setForm((prev) => ({ ...prev, latitude: Number(r.lat).toFixed(6), longitude: Number(r.lon).toFixed(6) }));
    setGeocodeResults([]);
    setAlamatCari(r.display_name);
  }

  async function handleBulkCariOtomatis() {
    const target = (villaList || []).filter((v) => v.latitude && v.longitude);
    if (target.length === 0) {
      setBulkResult('Belum ada villa yang punya koordinat lat/long. Isi koordinat dulu di masing-masing villa.');
      return;
    }
    if (!window.confirm(`Cari lokasi sekitar otomatis untuk ${target.length} villa yang sudah punya koordinat? Ini bisa makan waktu beberapa menit.`)) return;

    setBulkSearching(true);
    setBulkResult('');
    let berhasil = 0;
    let gagal = 0;

    for (let i = 0; i < target.length; i++) {
      const v = target[i];
      setBulkProgress(`Memproses ${i + 1} dari ${target.length}: ${v.nama_villa}...`);
      try {
        await api.post(`/lokasi-sekitar/villa/${v.id}/cari-otomatis`);
        berhasil++;
      } catch (err) {
        gagal++;
      }
    }

    setBulkProgress('');
    setBulkSearching(false);
    setBulkResult(`Selesai. Berhasil: ${berhasil} villa. Gagal/tidak ada data: ${gagal} villa.`);
  }

  function loadVilla() {
    api.get('/villa').then((res) => setVillaList(res.data)).catch(() => setError('Gagal memuat data villa.'));
  }

  function loadFasilitasMaster() {
    api.get('/fasilitas').then((res) => setFasilitasList(res.data)).catch(() => {});
  }

  useEffect(() => { loadVilla(); loadFasilitasMaster(); }, []);

  function resetForm() {
    setForm(emptyForm);
    setFile(null);
    setEditingId(null);
    setSelectedFasilitas([]);
  }

  async function startEdit(v) {
    setEditingId(v.id);
    setForm({
      nama_villa: v.nama_villa || '',
      alamat: v.alamat || '',
      deskripsi: v.deskripsi || '',
      kontak: v.kontak || '',
      harga_mulai: v.harga_mulai || '',
      kategori: v.kategori || '',
      jumlah_kamar: v.jumlah_kamar || '',
      google_rating: v.google_rating || '',
      google_maps_url: v.google_maps_url || '',
      link_traveloka: v.link_traveloka || '',
      link_tiket_com: v.link_tiket_com || '',
      latitude: v.latitude || '',
      longitude: v.longitude || '',
    });
    setFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const res = await api.get(`/villa/${v.id}`);
      setSelectedFasilitas((res.data.fasilitas || []).map((f) => f.id));
    } catch {
      setSelectedFasilitas([]);
    }
  }

  function toggleFasilitas(id) {
    setSelectedFasilitas((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleSimpanFasilitas() {
    if (!editingId) return;
    setSavingFasilitas(true);
    setError(''); setSuccess('');
    try {
      await api.put(`/villa/${editingId}/fasilitas`, { fasilitas_ids: selectedFasilitas });
      setSuccess('Fasilitas villa berhasil diperbarui.');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan fasilitas villa.');
    } finally {
      setSavingFasilitas(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setSuccess(''); setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('gambar', file);

      if (editingId) {
        await api.put(`/villa/${editingId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setSuccess('Villa berhasil diperbarui.');
      } else {
        await api.post('/villa', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setSuccess('Villa berhasil ditambahkan.');
      }
      resetForm();
      loadVilla();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan villa.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Hapus villa ini beserta data nilainya? Tindakan tidak dapat dibatalkan.')) return;
    try {
      await api.delete(`/villa/${id}`);
      loadVilla();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus villa.');
    }
  }

  return (
    <AdminLayout title="Data Villa" subtitle="Tambah, ubah, atau hapus data villa sebagai alternatif keputusan.">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ padding: 24, marginBottom: 32 }}>
        <h3>{editingId ? 'Ubah Villa' : 'Tambah Villa Baru'}</h3>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="field">
              <label>Nama Villa</label>
              <input type="text" value={form.nama_villa} onChange={(e) => setForm({ ...form, nama_villa: e.target.value })} required />
            </div>
            <div className="field">
              <label>Kontak</label>
              <input type="text" value={form.kontak} onChange={(e) => setForm({ ...form, kontak: e.target.value })} placeholder="08xx-xxxx-xxxx" />
            </div>
          </div>
          <div className="field">
            <label>Alamat</label>
            <input type="text" value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} />
          </div>
          <div className="field">
            <label>Deskripsi</label>
            <textarea rows={3} value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <div className="field">
              <label>Harga Mulai (Rp / malam)</label>
              <input type="number" min="0" value={form.harga_mulai} onChange={(e) => setForm({ ...form, harga_mulai: e.target.value })} />
            </div>
            <div className="field">
              <label>Jumlah Kamar Tidur</label>
              <input type="number" min="0" value={form.jumlah_kamar} onChange={(e) => setForm({ ...form, jumlah_kamar: e.target.value })} />
            </div>
            <div className="field">
              <label>Kategori</label>
              <select value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })}>
                <option value="">Pilih kategori...</option>
                {KATEGORI_VILLA.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <label>Foto Villa</label>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
          </div>

          <div
            style={{
              border: '1px solid var(--color-line)', borderRadius: 12, padding: 18,
              marginBottom: 20, background: 'var(--color-bg-alt)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap', gap: 8 }}>
              <strong>⭐ Rating Google Maps (opsional)</strong>
              {form.google_rating ? (
                <span className="badge" style={{ background: '#DFF3E6', color: '#1F3A2E' }}>✓ Terisi: {form.google_rating}</span>
              ) : (
                <span className="badge" style={{ background: '#F1EFE7' }}>Belum diisi — pakai rating ulasan internal</span>
              )}
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-soft)', margin: '4px 0 14px' }}>
              Kosongkan kedua kolom ini kalau villa belum punya rating Google Maps — situs otomatis memakai rata-rata rating dari ulasan pengunjung di web ini sebagai gantinya.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Angka rating (0.0 – 5.0)</label>
                <input
                  type="number" min="0" max="5" step="0.1"
                  value={form.google_rating}
                  onChange={(e) => setForm({ ...form, google_rating: e.target.value })}
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-soft)' }}>
                  Ketik angkanya sendiri, kotak ini sengaja dibiarkan kosong — bukan sudah terisi.
                </span>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Link ke halaman ulasan Google Maps</label>
                <input
                  type="url"
                  value={form.google_maps_url}
                  onChange={(e) => setForm({ ...form, google_maps_url: e.target.value })}
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-soft)' }}>
                  Tempel link hasil salin dari Google Maps di sini.
                </span>
              </div>
            </div>

            {form.google_rating && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px dashed var(--color-line)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-soft)', display: 'block', marginBottom: 6 }}>
                  Pratinjau di halaman detail villa:
                </span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 14px', border: '1px solid var(--color-line)', borderRadius: 10, background: '#fff' }}>
                  <span style={{ fontSize: '1.2rem' }}>⭐</span>
                  <div>
                    <strong>{form.google_rating} {form.google_maps_url && <span style={{ fontWeight: 400, fontSize: '0.75rem', color: 'var(--color-clay)' }}>↗ bisa diklik</span>}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-soft)' }}>Rating Google Maps</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            style={{
              border: '1px solid var(--color-line)', borderRadius: 12, padding: 18,
              marginBottom: 20, background: 'var(--color-bg-alt)',
            }}
          >
            <strong>🔗 Link Pemesanan OTA (opsional)</strong>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-soft)', margin: '4px 0 14px' }}>
              Kalau villa ini sudah terdaftar di Traveloka dan/atau Tiket.com, tempel link halaman villanya di situ.
              Tombol pemesanan lewat platform tersebut otomatis muncul di halaman detail villa. Kosongkan kalau belum terdaftar.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Link Traveloka</label>
                <input
                  type="url"
                  value={form.link_traveloka}
                  onChange={(e) => setForm({ ...form, link_traveloka: e.target.value })}
                  placeholder="https://www.traveloka.com/..."
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Link Tiket.com</label>
                <input
                  type="url"
                  value={form.link_tiket_com}
                  onChange={(e) => setForm({ ...form, link_tiket_com: e.target.value })}
                  placeholder="https://www.tiket.com/..."
                />
              </div>
            </div>
          </div>

          <div className="field">
            <label>Cari Koordinat dari Alamat</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                value={alamatCari}
                onChange={(e) => setAlamatCari(e.target.value)}
                placeholder="Ketik alamat/nama tempat, mis: Taman Safari Cisarua Bogor"
                style={{ flex: 1 }}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleCariKoordinat(); } }}
              />
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleCariKoordinat} disabled={geocoding}>
                {geocoding ? 'Mencari…' : 'Cari'}
              </button>
            </div>
            {geocodeResults.length > 0 && (
              <div style={{ marginTop: 8, border: '1px solid var(--color-line)', borderRadius: 8, overflow: 'hidden' }}>
                {geocodeResults.map((r, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => pilihGeocodeResult(r)}
                    style={{
                      display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px',
                      background: 'transparent', border: 'none', borderBottom: idx < geocodeResults.length - 1 ? '1px solid var(--color-line)' : 'none',
                      cursor: 'pointer', fontSize: '0.85rem',
                    }}
                  >
                    📍 {r.display_name}
                  </button>
                ))}
              </div>
            )}
            {geocodeError && <p style={{ color: 'var(--color-clay)', fontSize: '0.82rem', marginTop: 6 }}>{geocodeError}</p>}
            <p style={{ fontSize: '0.78rem', color: 'var(--color-text-soft)', marginTop: 6 }}>
              Cari nama tempat/alamat, pilih hasil yang cocok, koordinat di bawah otomatis terisi. Anda tetap bisa mengubahnya manual.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="field">
              <label>Latitude</label>
              <input type="text" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} placeholder="-6.6588" />
            </div>
            <div className="field">
              <label>Longitude</label>
              <input type="text" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} placeholder="106.9870" />
            </div>
          </div>

          {(form.latitude || form.longitude) && (
            <div className="field">
              <label>Preview Google Maps</label>
              <GoogleMapEmbed lat={form.latitude} lng={form.longitude} title={`Peta ${form.nama_villa || 'villa'}`} />
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Menyimpan…' : editingId ? 'Simpan Perubahan' : 'Tambah Villa'}
            </button>
            {editingId && <button type="button" className="btn btn-ghost" onClick={resetForm}>Batal</button>}
          </div>
        </form>
      </div>

      {editingId && (
        <div className="card" style={{ padding: 24, marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0 }}>Fasilitas Villa</h3>
            <button className="btn btn-primary btn-sm" onClick={handleSimpanFasilitas} disabled={savingFasilitas}>
              {savingFasilitas ? 'Menyimpan…' : 'Simpan Fasilitas'}
            </button>
          </div>

          {fasilitasList.length === 0 && (
            <p style={{ color: 'var(--color-text-soft)' }}>
              Belum ada master fasilitas. Tambahkan dulu di menu <strong>Fasilitas</strong>.
            </p>
          )}

          {Object.entries(
            fasilitasList.reduce((acc, f) => {
              const k = f.kategori || 'Fasilitas Umum';
              (acc[k] = acc[k] || []).push(f);
              return acc;
            }, {})
          ).map(([kategori, items]) => (
            <div key={kategori} style={{ marginBottom: 18 }}>
              <span className="eyebrow">{kategori}</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8, marginTop: 8 }}>
                {items.map((f) => (
                  <label
                    key={f.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px',
                      border: '1px solid var(--color-line)', borderRadius: 8, cursor: 'pointer',
                      background: selectedFasilitas.includes(f.id) ? 'var(--color-bg-alt)' : 'transparent',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedFasilitas.includes(f.id)}
                      onChange={() => toggleFasilitas(f.id)}
                    />
                    <span>{f.icon ? `${f.icon} ` : ''}{f.nama}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {editingId && <LokasiSekitarManage villaId={editingId} />}

      {editingId && <VillaGaleriUlasan villaId={editingId} />}
      {!villaList && <Loader />}
      {villaList && (
        <div className="card" style={{ padding: 18, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <strong>🔄 Cari Lokasi Sekitar Otomatis — Semua Villa</strong>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-soft)', margin: '4px 0 0' }}>
                Sekali klik untuk mencari wisata/kafe/restoran sekitar semua villa yang sudah punya koordinat, tanpa perlu buka satu-satu.
              </p>
            </div>
            <button type="button" className="btn btn-clay btn-sm" onClick={handleBulkCariOtomatis} disabled={bulkSearching}>
              {bulkSearching ? 'Memproses…' : 'Jalankan untuk Semua Villa'}
            </button>
          </div>
          {bulkProgress && <p style={{ fontSize: '0.82rem', color: 'var(--color-text-soft)', marginTop: 10 }}>{bulkProgress}</p>}
          {bulkResult && <p style={{ fontSize: '0.82rem', marginTop: 10 }}>{bulkResult}</p>}
        </div>
      )}
      {villaList && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table>
            <thead>
              <tr><th></th><th>Nama Villa</th><th>Alamat</th><th className="num">Harga/malam</th><th></th></tr>
            </thead>
            <tbody>
              {villaList.map((v) => (
                <tr key={v.id}>
                  <td style={{ width: 56 }}>
                    {v.gambar ? (
                      <img src={`${IMAGE_BASE_URL}${v.gambar}`} alt="" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 6 }} />
                    ) : (
                      <div style={{ width: 44, height: 44, borderRadius: 6, background: 'var(--color-bg-alt)' }} />
                    )}
                  </td>
                  <td style={{ fontWeight: 600 }}>{v.nama_villa}</td>
                  <td style={{ color: 'var(--color-text-soft)' }}>{v.alamat}</td>
                  <td className="num">{v.harga_mulai ? Number(v.harga_mulai).toLocaleString('id-ID') : '-'}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => startEdit(v)}>Ubah</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(v.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
