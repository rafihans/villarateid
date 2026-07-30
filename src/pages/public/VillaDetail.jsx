import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { IMAGE_BASE_URL } from '../../api/axios';
import Loader from '../../components/Loader.jsx';
import ImageCarousel from '../../components/ImageCarousel.jsx';
import GoogleMapEmbed from '../../components/GoogleMapEmbed.jsx';
import NearbyPlaces from '../../components/NearbyPlaces.jsx';
import { StarDisplay, StarInput } from '../../components/StarRating.jsx';
import { useUserAuth } from '../../context/UserAuthContext.jsx';
import UserAuthModal from '../../components/UserAuthModal.jsx';
import useFavorit from '../../hooks/useFavorit.js';
import HeartIcon from '../../components/HeartIcon.jsx';

function formatRupiah(n) {
  if (!n) return '-';
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
}

export default function VillaDetail() {
  const { id } = useParams();
  const [villa, setVilla] = useState(null);
  const [error, setError] = useState('');
  const [ulasan, setUlasan] = useState([]);
  const [malam, setMalam] = useState(1);

  const [form, setForm] = useState({ rating: 5, komentar: '' });
  const [kirimStatus, setKirimStatus] = useState('');
  const [kirimError, setKirimError] = useState('');
  const [mengirim, setMengirim] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('idle');
  const { isLoggedIn } = useUserAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [tabFoto, setTabFoto] = useState('semua');
  const { isFavorited, toggleFavorit } = useFavorit();
  const isFavoritedVilla = isFavorited(Number(id));

  async function handleToggleFavorit() {
    const res = await toggleFavorit(Number(id));
    if (res.needLogin) setShowAuthModal(true);
    else if (res.error) alert(res.error);
  }

  function loadVilla() {
    api.get(`/villa/${id}`).then((res) => setVilla(res.data)).catch(() => setError('Villa tidak ditemukan.'));
  }
  function loadUlasan() {
    api.get(`/villa/${id}/ulasan`).then((res) => setUlasan(res.data)).catch(() => {});
  }

  function requestLocation() {
    if (!navigator.geolocation) {
      setLocationStatus('unsupported');
      return;
    }

    setLocationStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationStatus('active');
      },
      (err) => {
        setUserLocation(null);
        setLocationStatus(err.code === 1 ? 'denied' : 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  useEffect(() => { loadVilla(); loadUlasan(); }, [id]);
  useEffect(() => { if (isLoggedIn) requestLocation(); }, [isLoggedIn]);

  async function kirimUlasan(e) {
    e.preventDefault();
    if (!isLoggedIn) { setShowAuthModal(true); return; }
    setMengirim(true); setKirimStatus(''); setKirimError('');
    try {
      await api.post(`/villa/${id}/ulasan`, form);
      setKirimStatus('sukses');
      setForm({ rating: 5, komentar: '' });
      loadUlasan();
      loadVilla();
    } catch (err) {
      setKirimStatus('gagal');
      setKirimError(err.response?.data?.message || 'Gagal mengirim ulasan, coba lagi ya.');
    } finally {
      setMengirim(false);
    }
  }

  if (error) return <div className="container" style={{ padding: '56px 24px' }}><div className="alert alert-error">{error}</div></div>;
  if (!villa) return <Loader />;

  const semuaGambar = [
    ...(villa.gambar ? [{ url: `${IMAGE_BASE_URL}${villa.gambar}`, kategori: 'villa' }] : []),
    ...(villa.galeri || []).map((g) => ({ url: `${IMAGE_BASE_URL}${g.url}`, kategori: g.kategori || 'villa' })),
  ];
  const TAB_FOTO = [
    { key: 'semua', label: 'Semua' },
    { key: 'villa', label: 'Villa' },
    { key: 'kamar_tidur', label: 'Kamar Tidur' },
    { key: 'kamar_mandi', label: 'Kamar Mandi' },
    { key: 'fasilitas', label: 'Fasilitas' },
  ].filter((t) => t.key === 'semua' || semuaGambar.some((g) => g.kategori === t.key));
  const images = (tabFoto === 'semua' ? semuaGambar : semuaGambar.filter((g) => g.kategori === tabFoto)).map((g) => g.url);

  const totalEstimasi = villa.harga_mulai ? Number(villa.harga_mulai) * malam : 0;

  return (
    <div className="container" style={{ padding: '48px 24px 80px' }}>
      <Link to="/villa" className="eyebrow" style={{ display: 'inline-block', marginBottom: 20 }}>&larr; Kembali ke Daftar Villa</Link>

      <div className="filter-layout" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 40, alignItems: 'start' }}>
        <div>
          <div style={{ marginBottom: 22 }}>
            {TAB_FOTO.length > 2 && (
              <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                {TAB_FOTO.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTabFoto(t.key)}
                    className="filter-chip"
                    style={tabFoto === t.key ? { background: 'var(--color-pine-dark)', color: '#fff', borderColor: 'var(--color-pine-dark)' } : {}}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}
            <ImageCarousel images={images} altPrefix={villa.nama_villa} />
          </div>

          <h1 style={{ marginBottom: 6 }}>{villa.nama_villa}</h1>

          {villa.rating_rata ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <StarDisplay rating={Number(villa.rating_rata)} />
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-soft)' }}>
                {villa.rating_rata} dari {villa.jumlah_ulasan} ulasan
              </span>
            </div>
          ) : (
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-soft)', marginBottom: 12 }}>Belum ada ulasan</p>
          )}

          <p style={{ fontSize: '0.95rem' }}>{villa.alamat}</p>

          <div className="card" style={{ padding: 24, marginTop: 20 }}>
            <h3 style={{ marginTop: 0, marginBottom: 14 }}>Deskripsi</h3>
            <div style={{ borderTop: '1px solid var(--color-line)', paddingTop: 16 }}>
              <p style={{ margin: 0 }}>{villa.deskripsi || 'Belum ada deskripsi untuk villa ini.'}</p>
            </div>
          </div>

          <div className="card" style={{ padding: 24, marginTop: 20 }}>
            <h3 style={{ marginTop: 0, marginBottom: 14 }}>Gambaran Umum</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 18, borderTop: '1px solid var(--color-line)', paddingTop: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: '1.4rem' }}>🛏️</span>
                <div>
                  <strong>{villa.jumlah_kamar || '-'}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-soft)' }}>Kamar Tidur</div>
                </div>
              </div>
              {villa.google_rating ? (
                villa.google_maps_url ? (
                  <a
                    href={villa.google_maps_url} target="_blank" rel="noreferrer"
                    style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' }}
                  >
                    <span style={{ fontSize: '1.4rem' }}>⭐</span>
                    <div>
                      <strong>{villa.google_rating} <span style={{ fontWeight: 400, fontSize: '0.78rem', color: 'var(--color-clay)' }}>↗</span></strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-soft)' }}>Rating Google Maps</div>
                    </div>
                  </a>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: '1.4rem' }}>⭐</span>
                    <div>
                      <strong>{villa.google_rating}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-soft)' }}>Rating Google Maps</div>
                    </div>
                  </div>
                )
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: '1.4rem' }}>⭐</span>
                  <div>
                    <strong>{villa.rating_rata || '-'}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-soft)' }}>Rating ({villa.jumlah_ulasan || 0} ulasan)</div>
                  </div>
                </div>
              )}
              {villa.kategori && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: '1.4rem' }}>🏷️</span>
                  <div>
                    <strong>{villa.kategori}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-soft)' }}>Kategori</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {villa.fasilitas && villa.fasilitas.length > 0 && (() => {
            const grupFasilitas = villa.fasilitas.reduce((acc, f) => {
              const k = f.kategori || 'Fasilitas Umum';
              (acc[k] = acc[k] || []).push(f);
              return acc;
            }, {});

            return (
              <div className="card" style={{ padding: 24, marginTop: 20 }}>
                <h3 style={{ marginTop: 0, marginBottom: 14 }}>Fasilitas</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '14px 16px', borderTop: '1px solid var(--color-line)', paddingTop: 18 }}>
                  {villa.fasilitas.map((f) => (
                    <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: '1.1rem' }}>{f.icon || '✓'}</span>
                      <span style={{ fontSize: '0.92rem' }}>{f.nama}</span>
                    </div>
                  ))}
                </div>

                {Object.keys(grupFasilitas).length > 1 && Object.entries(grupFasilitas).map(([kategori, items]) => (
                  <div key={kategori} style={{ borderTop: '1px solid var(--color-line)', marginTop: 22, paddingTop: 18 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                      <strong>{kategori}</strong>
                      <span className="badge">{items.length}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px 16px' }}>
                      {items.map((f) => (
                        <span key={f.id} style={{ fontSize: '0.9rem', color: 'var(--color-text-soft)' }}>{f.nama}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}

          <NearbyPlaces data={villa.lokasi_sekitar} />

          <div className="card" style={{ padding: 18, marginTop: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
              <div>
                <span className="eyebrow">Peta Lokasi</span>
                <h3 style={{ marginTop: 4, marginBottom: 0 }}>Rute ke villa</h3>
              </div>
              {isLoggedIn && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  {locationStatus === 'active' ? (
                    <span className="badge">Lokasi aktif</span>
                  ) : (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={requestLocation}>
                      {locationStatus === 'requesting' ? 'Meminta izin lokasi…' : 'Aktifkan lokasi'}
                    </button>
                  )}
                  {userLocation && villa.latitude && villa.longitude ? (
                    <a
                      href={`https://www.google.com/maps/dir/${encodeURIComponent(`${userLocation.lat},${userLocation.lng}`)}/${encodeURIComponent(`${villa.latitude},${villa.longitude}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-clay btn-sm"
                    >
                      Arahkan ke Google Maps
                    </a>
                  ) : null}
                </div>
              )}
            </div>

            {isLoggedIn ? (
              <GoogleMapEmbed
                originLat={userLocation?.lat}
                originLng={userLocation?.lng}
                destinationLat={villa.latitude}
                destinationLng={villa.longitude}
                title={`Peta lokasi ${villa.nama_villa}`}
              />
            ) : (
              <div
                className="card"
                style={{
                  padding: 32,
                  textAlign: 'center',
                  background: 'var(--color-bg-alt)',
                  border: '1px dashed var(--color-line)',
                }}
              >
                <p style={{ margin: '0 0 14px', color: 'var(--color-text-soft)' }}>
                  Masuk ke akun Anda untuk melihat peta lokasi dan rute menuju villa ini.
                </p>
                <button className="btn btn-clay" onClick={() => setShowAuthModal(true)}>
                  Masuk / Daftar untuk Lihat Peta
                </button>
              </div>
            )}
          </div>

          {showAuthModal && <UserAuthModal onClose={() => setShowAuthModal(false)} />}

          <div style={{ marginTop: 44 }}>
            <h3>Ulasan Pengunjung ({ulasan.length})</h3>

            {ulasan.length === 0 && (
              <p style={{ color: 'var(--color-text-soft)' }}>Belum ada ulasan. Jadilah yang pertama menulis pengalaman Anda!</p>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
              {ulasan.map((u) => (
                <div key={u.id} className="card" style={{ padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong>{u.nama_reviewer}</strong>
                      {u.pengguna_id && (
                        <span className="badge" style={{ fontSize: '0.68rem', background: '#DFF3E6', color: '#1F3A2E' }} title="Ulasan dari akun terverifikasi">
                          ✓ Terverifikasi
                        </span>
                      )}
                    </div>
                    <StarDisplay rating={u.rating} size={14} />
                  </div>
                  {u.komentar && <p style={{ margin: 0 }}>{u.komentar}</p>}
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-soft)', marginTop: 8 }}>
                    {new Date(u.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
              ))}
            </div>

            <div className="card" style={{ padding: 22 }}>
              <h3 style={{ marginTop: 0 }}>Tulis Ulasan Anda</h3>
              {!isLoggedIn ? (
                <div>
                  <p style={{ color: 'var(--color-text-soft)', marginBottom: 14 }}>
                    Masuk ke akun Anda dulu untuk menulis ulasan — ini memastikan ulasan berasal dari akun asli, bukan bot atau nama sembarangan.
                  </p>
                  <button type="button" className="btn btn-clay" onClick={() => setShowAuthModal(true)}>
                    Masuk / Daftar untuk Menulis Ulasan
                  </button>
                </div>
              ) : (
                <form onSubmit={kirimUlasan}>
                  <p style={{ fontSize: '0.82rem', color: 'var(--color-text-soft)', margin: '0 0 14px' }}>
                    Ulasan akan ditampilkan dengan nama akun Anda dan tanda ✓ Terverifikasi.
                  </p>
                  <div className="field">
                    <label>Rating</label>
                    <StarInput value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} />
                  </div>
                  <div className="field">
                    <label>Komentar (opsional)</label>
                    <textarea
                      rows={3} value={form.komentar}
                      onChange={(e) => setForm({ ...form, komentar: e.target.value })}
                      placeholder="Ceritakan pengalaman Anda menginap di villa ini..."
                    />
                  </div>
                  <button type="submit" className="btn btn-clay" disabled={mengirim}>
                    {mengirim ? 'Mengirim…' : 'Kirim Ulasan'}
                  </button>
                  {kirimStatus === 'sukses' && <div className="alert alert-success" style={{ marginTop: 12 }}>Terima kasih, ulasan Anda sudah terkirim!</div>}
                  {kirimStatus === 'gagal' && <div className="alert alert-error" style={{ marginTop: 12 }}>{kirimError}</div>}
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: 24, position: 'sticky', top: 96 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="eyebrow">Harga Per Malam</span>
            <button
              onClick={handleToggleFavorit}
              aria-label={isFavoritedVilla ? 'Hapus dari favorit' : 'Simpan ke favorit'}
              style={{
                border: '1px solid var(--color-line)', borderRadius: '50%', width: 38, height: 38,
                background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
              }}
            >
              {isFavoritedVilla ? <HeartIcon filled size={19} /> : <HeartIcon size={19} />}
            </button>
          </div>
          <h2 style={{ margin: '6px 0 4px', color: 'var(--color-clay)' }}>
            {formatRupiah(villa.harga_mulai)}
          </h2>

          <div className="field" style={{ marginTop: 18 }}>
            <label>Jumlah Malam Menginap</label>
            <input
              type="number" min="1" max="30" value={malam}
              onChange={(e) => setMalam(Math.max(1, Number(e.target.value) || 1))}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderTop: '1px solid var(--color-line)', marginTop: 8 }}>
            <span style={{ color: 'var(--color-text-soft)' }}>Estimasi total ({malam} malam)</span>
            <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1.05rem' }}>{formatRupiah(totalEstimasi)}</strong>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-soft)', marginBottom: 20 }}>
            *Perkiraan awal berdasarkan harga per malam. Harga final bisa berbeda tergantung tanggal
            dan ketersediaan — mohon konfirmasi langsung ke pemilik villa.
          </p>

          {villa.kontak && (
            <div style={{ marginBottom: 16 }}>
              <span className="eyebrow">Kontak</span>
              <p style={{ margin: '6px 0 0', color: 'var(--color-text)', fontWeight: 600 }}>{villa.kontak}</p>
            </div>
          )}

          <a
            href={`https://wa.me/${(villa.kontak || '').replace(/[^0-9]/g, '')}`}
            target="_blank" rel="noreferrer"
            className="btn btn-clay"
            style={{ width: '100%' }}
          >
            Hubungi Pemilik Villa
          </a>

          {(villa.link_traveloka || villa.link_tiket_com) && (
            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '4px 0 14px' }}>
                <div style={{ flex: 1, height: 1, background: 'var(--color-line)' }} />
                <span style={{ fontSize: '0.72rem', color: 'var(--color-text-soft)', whiteSpace: 'nowrap' }}>atau pesan via</span>
                <div style={{ flex: 1, height: 1, background: 'var(--color-line)' }} />
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                {villa.link_traveloka && (
                  <a
                    href={villa.link_traveloka} target="_blank" rel="noreferrer"
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                      padding: '12px 16px', borderRadius: 10, textDecoration: 'none',
                      background: '#0064D2', color: '#fff', fontWeight: 600, fontSize: '0.9rem',
                    }}
                  >
                    ✈️ Pesan di Traveloka
                  </a>
                )}
                {villa.link_tiket_com && (
                  <a
                    href={villa.link_tiket_com} target="_blank" rel="noreferrer"
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                      padding: '12px 16px', borderRadius: 10, textDecoration: 'none',
                      background: '#E52521', color: '#fff', fontWeight: 600, fontSize: '0.9rem',
                    }}
                  >
                    🎫 Pesan di Tiket.com
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}