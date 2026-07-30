import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import VillaCard from '../../components/VillaCard.jsx';
import Loader from '../../components/Loader.jsx';
import GoogleMapEmbed from '../../components/GoogleMapEmbed.jsx';
import useFavorit from '../../hooks/useFavorit.js';
import UserAuthModal from '../../components/UserAuthModal.jsx';
import { useUserAuth } from '../../context/UserAuthContext.jsx';

const medal = ['🥇', '🥈', '🥉'];

const defaultForm = {
  budget: 2500000,
  jarak: 0,
  rating: 4,
};

const PRIORITAS_OPTIONS = [
  { key: 'H', label: 'Budget hemat' },
  { key: 'F', label: 'Fasilitas lengkap' },
];

// Nama panggilan sehari-hari yang tidak dikenali OpenStreetMap, dipetakan ke nama resminya
const ALIAS_KOTA = {
  jogja: 'Yogyakarta',
  jogjakarta: 'Yogyakarta',
  solo: 'Surakarta',
  jakpus: 'Jakarta Pusat',
  jaksel: 'Jakarta Selatan',
  jakut: 'Jakarta Utara',
  jaktim: 'Jakarta Timur',
  jakbar: 'Jakarta Barat',
};

export default function Ranking() {
  const [hasil, setHasil] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(defaultForm);
  const [prioritas, setPrioritas] = useState('H');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rekomendasi, setRekomendasi] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('idle');
  const [locationSource, setLocationSource] = useState(null); // 'gps' | 'kota'
  const [namaKota, setNamaKota] = useState('');
  const [kotaCari, setKotaCari] = useState('');
  const [kotaResults, setKotaResults] = useState([]);
  const [kotaSearching, setKotaSearching] = useState(false);
  const [kotaError, setKotaError] = useState('');
  const { isFavorited, toggleFavorit } = useFavorit();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { isLoggedIn } = useUserAuth();

  async function handleToggleFavorit(villaId) {
    const res = await toggleFavorit(villaId);
    if (res.needLogin) setShowAuthModal(true);
    else if (res.error) alert(res.error);
  }

  useEffect(() => {
    api.get('/saw/hasil')
      .then((res) => {
        const list = res.data.hasil || [];
        const max = list.length ? list[0].nilai_preferensi : 0;
        setHasil(list.map((h) => ({ ...h, persen: max > 0 ? Math.round((h.nilai_preferensi / max) * 100) : null })));
      })
      .catch(() => setError('Rekomendasi belum tersedia saat ini. Silakan coba lagi nanti.'));
  }, []);

  function requestLocation() {
    if (!navigator.geolocation) {
      setLocationStatus('unsupported');
      return;
    }

    setLocationStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lokasi = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(lokasi);
        setLocationStatus('active');
        setLocationSource('gps');
        setNamaKota('');
        hitungRekomendasi(lokasi);
      },
      (err) => {
        setUserLocation(null);
        setLocationStatus(err.code === 1 ? 'denied' : 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleCariKota() {
    if (!kotaCari.trim()) return;
    setKotaSearching(true);
    setKotaError('');
    setKotaResults([]);

    const kataKunciAsli = kotaCari.trim();
    const kataKunciAlias = ALIAS_KOTA[kataKunciAsli.toLowerCase()];
    const kataKunciPakai = kataKunciAlias || kataKunciAsli;

    async function cariKe(query) {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=8&countrycodes=id&addressdetails=1&q=${encodeURIComponent(query)}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`Status HTTP ${res.status}`);
      return res.json();
    }

    try {
      let data = await cariKe(kataKunciPakai);

      // kalau tidak ketemu, coba lagi dengan tambahan "Indonesia" — kadang membantu Nominatim mengenali nama daerah
      if (!data.length && !kataKunciPakai.toLowerCase().includes('indonesia')) {
        data = await cariKe(`${kataKunciPakai}, Indonesia`);
      }

      if (!data.length) {
        setKotaError(`"${kataKunciAsli}" tidak ditemukan. Coba nama resminya (mis. "Yogyakarta" bukan "Jogja"), atau tambahkan nama provinsi.`);
      } else {
        setKotaResults(data);
      }
    } catch (err) {
      console.error('Gagal mencari kota:', err.message);
      setKotaError('Gagal terhubung ke layanan pencarian lokasi. Coba lagi sebentar lagi, atau periksa koneksi internet Anda.');
    } finally {
      setKotaSearching(false);
    }
  }

  function pilihKota(r) {
    const lokasi = { lat: Number(r.lat), lng: Number(r.lon) };
    setUserLocation(lokasi);
    setLocationStatus('active');
    setLocationSource('kota');
    setNamaKota(r.display_name);
    setKotaResults([]);
    setKotaCari('');
    hitungRekomendasi(lokasi);
  }

  useEffect(() => { requestLocation(); }, []);

  async function hitungRekomendasi(lokasiPakai) {
    setIsSubmitting(true);
    setError('');

    try {
      // bobot dasar dari nilai input, lalu prioritas yang dipilih user diberi bobot tertinggi (5)
      const bobot = {
        H: Number(form.budget > 0 ? 4 : 2),
        L: Number(form.jarak <= 10 ? 4 : 2),
        F: 3,
        K: 3,
        U: Number(form.rating >= 4 ? 4 : 2),
      };
      bobot[prioritas] = 5;

      const payload = {
        bobot_custom: bobot,
        lat: lokasiPakai?.lat,
        lng: lokasiPakai?.lng,
      };

      const res = await api.post('/saw/rekomendasi', payload);
      const listAsli = res.data.hasil || [];
      let list = listAsli;

      // filter jarak maksimal: hanya diterapkan kalau lokasi aktif DAN jarak diisi angka > 0
      // (kosong atau 0 dianggap "tanpa batas jarak")
      const batasJarak = Number(form.jarak);
      const filterJarakAktif = lokasiPakai && batasJarak > 0;
      if (filterJarakAktif) {
        list = list.filter((h) => h.jarak_dari_user === null || h.jarak_dari_user === undefined || h.jarak_dari_user <= batasJarak);
      }

      // kalau lokasi (kota/GPS) aktif, urutkan hasil dari yang terdekat lebih dulu
      if (lokasiPakai) {
        list = [...list].sort((a, b) => (a.jarak_dari_user ?? Infinity) - (b.jarak_dari_user ?? Infinity));
      }

      // filter rating minimal: pakai rating Google Maps kalau villa sudah diisi, kalau belum pakai rating ulasan internal
      const filterRatingAktif = Number(form.rating) > 0;
      if (filterRatingAktif) {
        list = list.filter((h) => {
          const ratingPakai = Number(h.villa?.google_rating || h.villa?.rating_rata || 0);
          return ratingPakai >= Number(form.rating);
        });
      }

      if (list.length === 0) {
        // jangan timpa daftar yang sedang tampil dengan daftar kosong — biarkan hasil sebelumnya tetap terlihat
        const jarakTerdekat = listAsli
          .map((h) => h.jarak_dari_user)
          .filter((j) => j !== null && j !== undefined)
          .sort((a, b) => a - b)[0];

        if (listAsli.length === 0) {
          setError('Belum ada data villa yang bisa dinilai. Pastikan menu Kriteria dan Nilai Alternatif SAW di admin sudah terisi.');
        } else if (filterJarakAktif && jarakTerdekat !== undefined && jarakTerdekat > batasJarak) {
          setError(`Semua villa berlokasi di kawasan Puncak, Bogor — villa terdekat dari lokasi Anda sekitar ${Math.round(jarakTerdekat)} km, melebihi batas ${batasJarak} km yang Anda atur. Coba perbesar "Jarak maksimal" atau kosongkan field-nya.`);
        } else if (filterJarakAktif && filterRatingAktif) {
          setError(`Tidak ada villa dengan rating ≥ ${form.rating} dalam radius ${batasJarak} km. Coba longgarkan salah satu filter.`);
        } else if (filterJarakAktif) {
          setError(`Tidak ada villa dalam radius ${batasJarak} km dari lokasi Anda. Coba perbesar jarak maksimal atau kosongkan field-nya.`);
        } else if (filterRatingAktif) {
          setError(`Tidak ada villa dengan rating ${form.rating} ke atas. Coba turunkan minimal rating.`);
        } else {
          setError('Tidak ada villa yang cocok dengan preferensi Anda saat ini.');
        }
      } else {
        const max = Math.max(...list.map((h) => h.nilai_preferensi));
        setRekomendasi(list.map((h) => ({ ...h, persen: max > 0 ? Math.round((h.nilai_preferensi / max) * 100) : null })));

        if (isLoggedIn) {
          api.post('/riwayat', {
            preferensi: {
              budget: form.budget,
              jarak: form.jarak,
              rating: form.rating,
              prioritas,
              lokasi: locationSource === 'kota' ? namaKota.split(',')[0] : (lokasiPakai ? 'Lokasi GPS' : null),
            },
            jumlah_hasil: list.length,
            villa_teratas_id: list[0]?.villa_id || null,
          }).catch(() => {});
        }
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal membuat rekomendasi personal.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    hitungRekomendasi(userLocation);
  };

  const displayResults = useMemo(() => (rekomendasi || hasil || []), [rekomendasi, hasil]);
  const topVilla = displayResults[0]?.villa;

  return (
    <div className="container" style={{ padding: '56px 24px 80px' }}>
      <span className="eyebrow">Rekomendasi Lengkap</span>
      <h1 style={{ marginTop: 8 }}>Temukan villa yang paling sesuai kebutuhan Anda</h1>
      <p style={{ maxWidth: 760, marginBottom: 28 }}>
        Isi preferensi Anda, aktifkan lokasi agar jarak dari posisi Anda ikut dihitung, lalu lihat peta dan daftar villa Puncak Bogor yang paling cocok.
      </p>

      <div className="card" style={{ padding: 24, marginBottom: 24, borderLeft: '4px solid var(--color-clay)' }}>
        <h3 style={{ marginTop: 0, marginBottom: 4 }}>📍 Ukur Jarak Villa</h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-soft)', margin: '0 0 16px' }}>
          Pilih lokasi Anda dulu di sini, supaya jarak tiap villa otomatis terhitung.
        </p>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
          <button type="button" className="btn btn-clay btn-sm" onClick={requestLocation}>
            {locationStatus === 'requesting' ? 'Meminta izin lokasi…' : (locationStatus === 'active' && locationSource === 'gps') ? '✓ Lokasi GPS aktif' : '📡 Pakai Lokasi GPS Saya'}
          </button>
          <span style={{ fontSize: '0.9rem', color: 'var(--color-text-soft)' }}>
            {userLocation
              ? locationSource === 'kota'
                ? `Jarak dihitung dari: ${namaKota.split(',')[0]}`
                : 'Geolokasi aktif • jarak tiap villa dihitung dari posisi Anda.'
              : 'Izinkan akses lokasi, atau cari kota di bawah.'}
          </span>
        </div>

        <div className="field" style={{ marginBottom: 0 }}>
          <label>Atau ketik nama kota/kabupaten (Jakarta, Bandung, Surabaya, dst.)</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={kotaCari}
              onChange={(e) => setKotaCari(e.target.value)}
              placeholder="Ketik nama kota/kabupaten..."
              style={{ flex: 1 }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleCariKota(); } }}
            />
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleCariKota} disabled={kotaSearching}>
              {kotaSearching ? 'Mencari…' : 'Cari'}
            </button>
          </div>
          {kotaResults.length > 0 && (
            <div style={{ marginTop: 8, border: '1px solid var(--color-line)', borderRadius: 8, overflow: 'hidden' }}>
              {kotaResults.map((r, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => pilihKota(r)}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px',
                    background: 'transparent', border: 'none', borderBottom: idx < kotaResults.length - 1 ? '1px solid var(--color-line)' : 'none',
                    cursor: 'pointer', fontSize: '0.85rem',
                  }}
                >
                  📍 {r.display_name}
                </button>
              ))}
            </div>
          )}
          {kotaError && <p style={{ color: 'var(--color-clay)', fontSize: '0.82rem', marginTop: 6 }}>{kotaError}</p>}
        </div>
      </div>

      <div className="card" style={{ padding: 24, marginBottom: 24 }}>
        <form onSubmit={handleSubmit}>
          <div className="filter-grid">
            <div className="field">
              <label>Budget / malam</label>
              <input type="number" min="500000" step="500000" value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} />
            </div>
            <div className="field">
              <label>Jarak maksimal dari Anda (km)</label>
              <input
                type="number" min="1" placeholder="Kosongkan = tanpa batas"
                value={form.jarak === 0 ? '' : form.jarak}
                onChange={(e) => setForm({ ...form, jarak: e.target.value === '' ? 0 : Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <label>Minimal rating (Google Maps, jika ada)</label>
              <input type="number" min="1" max="5" step="0.1" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} />
            </div>
          </div>

          <div className="field">
            <label>Prioritas utama</label>
            <div className="filter-chip-group">
              {PRIORITAS_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.key}
                  className={`filter-chip ${prioritas === opt.key ? 'active' : ''}`}
                  onClick={() => setPrioritas(opt.key)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button className="btn btn-clay" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Menghitung...' : 'Hitung rekomendasi'}
          </button>
        </form>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {!hasil && !error && <Loader />}

      {displayResults.length > 0 && (
        <div className="filter-layout" style={{ display: 'grid', gap: 24, gridTemplateColumns: '1.25fr 0.95fr', alignItems: 'start' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
              <h2 style={{ margin: 0 }}>Hasil rekomendasi</h2>
              <span className="badge">{displayResults.length} villa terpilih</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: 22 }}>
              {displayResults.map((h) => (
                <VillaCard key={h.villa_id} villa={h.villa} rank={h.ranking} matchPercent={h.persen} jarak={h.jarak_dari_user} isFavorited={isFavorited(h.villa_id)} onToggleFavorite={handleToggleFavorit} />
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gap: 16, position: 'sticky', top: 96 }}>
            {topVilla && (
              <div className="card" style={{ padding: 20 }}>
                <span className="eyebrow">{medal[0]} Pilihan Utama</span>
                <h3 style={{ marginTop: 6 }}>{topVilla.nama_villa}</h3>
                <p style={{ marginBottom: 10 }}>{topVilla.alamat}</p>
                <Link to={`/villa/${topVilla.id}`} className="btn btn-clay btn-sm">Lihat Detail Villa</Link>
              </div>
            )}

            <GoogleMapEmbed lat={userLocation?.lat || topVilla?.latitude} lng={userLocation?.lng || topVilla?.longitude} title="Peta rekomendasi" />
          </div>
        </div>
      )}
    </div>
  );
}
