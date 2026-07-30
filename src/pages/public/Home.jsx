import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { IMAGE_BASE_URL } from '../../api/axios';
import VillaCard from '../../components/VillaCard.jsx';
import Loader from '../../components/Loader.jsx';
import useFavorit from '../../hooks/useFavorit.js';
import UserAuthModal from '../../components/UserAuthModal.jsx';

const KATEGORI_LIST = [
  { key: 'Murah', label: 'Murah', icon: '💰', desc: 'Harga bersahabat untuk liburan singkat' },
  { key: 'Keluarga', label: 'Keluarga', icon: '👨‍👩‍👧‍👦', desc: 'Kamar luas untuk rombongan keluarga' },
  { key: 'Private Pool', label: 'Private Pool', icon: '🏊', desc: 'Kolam renang pribadi, bebas berenang' },
  { key: 'Mewah', label: 'Mewah', icon: '✨', desc: 'Fasilitas premium untuk momen spesial' },
];

const TESTIMONI = [
  { nama: 'Rina A.', kota: 'Jakarta', teks: 'Prosesnya gampang banget, tinggal lihat rekomendasi terus langsung dapet villa yang cocok buat keluarga.', rating: 5 },
  { nama: 'Dimas P.', kota: 'Bandung', teks: 'Suka fitur filternya, bisa cari yang ada kolam renang pribadi sesuai budget kita.', rating: 5 },
  { nama: 'Sarah W.', kota: 'Depok', teks: 'Infonya lengkap, ada jarak dan fasilitas jadi gampang bandingin sebelum booking.', rating: 4 },
];

export default function Home() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [topPicks, setTopPicks] = useState(null);
  const [totalVilla, setTotalVilla] = useState(null);
  const [populer, setPopuler] = useState(null);
  const [error, setError] = useState('');
  const [heroImage, setHeroImage] = useState(null);
  const { isFavorited, toggleFavorit } = useFavorit();
  const [showAuthModal, setShowAuthModal] = useState(false);

  async function handleToggleFavorit(villaId) {
    const res = await toggleFavorit(villaId);
    if (res.needLogin) setShowAuthModal(true);
    else if (res.error) alert(res.error);
  }

  function handleSearch(e) {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/villa?q=${encodeURIComponent(q)}` : '/villa');
  }

  useEffect(() => {
    api.get('/pengaturan')
      .then((res) => setHeroImage(res.data.hero_image ? `${IMAGE_BASE_URL}${res.data.hero_image}` : null))
      .catch(() => setHeroImage(null));
  }, []);

  useEffect(() => {
    api.get('/saw/hasil')
      .then((res) => {
        const hasil = res.data.hasil;
        const max = hasil.length ? hasil[0].nilai_preferensi : 0;
        setTopPicks(hasil.slice(0, 3).map((h) => ({
          ...h,
          persen: max > 0 ? Math.round((h.nilai_preferensi / max) * 100) : null,
        })));
      })
      .catch(() => setError('Belum dapat memuat rekomendasi saat ini.'));

    api.get('/villa').then((res) => setTotalVilla(res.data.length)).catch(() => setTotalVilla(null));

    api.get('/villa?sort=rating_tertinggi')
      .then((res) => setPopuler(res.data.slice(0, 4)))
      .catch(() => setPopuler([]));
  }, []);

  return (
    <div>
      {/* HERO */}
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          minHeight: 460,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '96px 24px',
          backgroundImage: heroImage
            ? `linear-gradient(180deg, rgba(15,37,28,0.55) 0%, rgba(15,37,28,0.35) 40%, rgba(15,37,28,0.65) 100%), url(${heroImage})`
            : 'linear-gradient(160deg, #1F3A2E 0%, #2C4A3A 55%, #3E5C46 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* dekorasi pegunungan (hanya tampil kalau belum ada foto latar dari admin) */}
        {!heroImage && (
          <svg
            viewBox="0 0 1200 300" preserveAspectRatio="none"
            style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '55%', opacity: 0.35 }}
          >
            <path d="M0 300 L0 190 L220 60 L360 160 L520 40 L700 170 L860 90 L1000 190 L1200 110 L1200 300 Z" fill="#0F251C" />
            <path d="M0 300 L0 230 L180 140 L340 210 L520 120 L680 220 L880 150 L1050 230 L1200 170 L1200 300 Z" fill="#16301F" />
          </svg>
        )}
        <div className="blob-glow" style={{ width: 420, height: 420, background: '#BE6A3A', opacity: 0.22, top: -160, right: -100 }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 760, width: '100%' }}>
          <span className="pill" style={{ background: 'rgba(255,255,255,0.14)', color: '#F1EFE7', border: '1px solid rgba(255,255,255,0.25)' }}>
            🏔️ Rekomendasi Villa Kawasan Bogor
          </span>
          <h1 style={{ marginTop: 20, color: '#fff' }}>Temukan Villa Nyaman untuk Liburan Anda</h1>
          <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.82)', maxWidth: 560, margin: '0 auto 32px' }}>
            Bandingkan villa di kawasan Bogor berdasarkan harga, lokasi, fasilitas, dan ulasan tamu — tinggal cari, langsung ketemu yang cocok.
          </p>

          <form
            onSubmit={handleSearch}
            style={{
              display: 'flex', gap: 8, background: '#fff', padding: 8, borderRadius: 14,
              boxShadow: '0 18px 40px rgba(15,37,28,0.35)', maxWidth: 640, margin: '0 auto',
            }}
          >
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama villa atau lokasi, mis. Cisarua"
              style={{ flex: 1, border: 'none', padding: '12px 14px', fontSize: '1rem', background: 'transparent' }}
            />
            <button type="submit" className="btn btn-clay" style={{ whiteSpace: 'nowrap' }}>🔍 Cari Villa</button>
          </form>

          <div style={{ display: 'flex', gap: 28, marginTop: 40, flexWrap: 'wrap', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.5rem', color: '#fff' }}>
                {totalVilla !== null ? totalVilla : '—'}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.7)' }}>Villa terkurasi</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.5rem', color: '#fff' }}>Adil</div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.7)' }}>Kriteria konsisten</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.5rem', color: '#fff' }}>Instan</div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.7)' }}>Rekomendasi personal</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 32, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/rekomendasi" className="btn btn-ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}>
              Lihat Rekomendasi Personal
            </Link>
          </div>
        </div>
      </section>

      {/* KATEGORI */}
      <section className="container" style={{ padding: '68px 24px 0' }}>
        <span className="eyebrow">Jelajahi Berdasarkan Kebutuhan</span>
        <h2 style={{ marginTop: 6, marginBottom: 28 }}>Pilih Kategori Villa</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
          {KATEGORI_LIST.map((k) => (
            <Link key={k.key} to={'/villa?kategori=' + encodeURIComponent(k.key)} className="card hover-lift" style={{ padding: 22, textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: 10 }}>{k.icon}</div>
              <h3 style={{ marginBottom: 6 }}>{k.label}</h3>
              <p style={{ fontSize: '0.82rem', margin: 0 }}>{k.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* TOP PICKS (rekomendasi SAW) */}
      <section className="container" style={{ padding: '68px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="eyebrow">Pilihan Kami</span>
            <h2 style={{ marginTop: 6 }}>Villa Paling Direkomendasikan</h2>
          </div>
          <Link to="/rekomendasi" className="btn btn-primary btn-sm">Lihat Semua Rekomendasi</Link>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {!topPicks && !error && <Loader />}
        {topPicks && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 22 }}>
            {topPicks.map((r) => (
              <div key={r.villa_id} className="hover-lift" style={{ borderRadius: 'var(--radius-md)' }}>
                <VillaCard villa={r.villa} rank={r.ranking} matchPercent={r.persen} isFavorited={isFavorited(r.villa.id)} onToggleFavorite={handleToggleFavorit} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* VILLA POPULER (berdasarkan rating ulasan) */}
      <section style={{ background: 'var(--color-bg-alt)', padding: '68px 0', borderTop: '1px solid var(--color-line)' }}>
        <div className="container">
          <span className="eyebrow">Favorit Pengunjung</span>
          <h2 style={{ marginTop: 6, marginBottom: 28 }}>Villa Populer</h2>

          {populer === null && <Loader />}
          {populer && populer.length === 0 && <p>Belum ada villa dengan ulasan.</p>}
          {populer && populer.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
              {populer.map((v) => (
                <VillaCard key={v.id} villa={v} isFavorited={isFavorited(v.id)} onToggleFavorite={handleToggleFavorit} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* WHY US */}
      <section style={{ padding: '76px 0', borderBottom: '1px solid var(--color-line)' }}>
        <div className="container">
          <span className="eyebrow">Kenapa Lewat Kami</span>
          <h2 style={{ marginTop: 6, marginBottom: 36 }}>Rekomendasi yang objektif, bukan tebak-tebakan</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24 }}>
            {[
              { icon: '⚖️', t: 'Dibandingkan Adil', d: 'Setiap villa dinilai dengan kriteria yang sama, harga, jarak, fasilitas, kapasitas, dan rating, jadi rekomendasinya konsisten.' },
              { icon: '🔄', t: 'Selalu Diperbarui', d: 'Tim kami memperbarui data villa dan hasil penilaian secara berkala, mengikuti perubahan harga dan fasilitas terbaru.' },
              { icon: '⚡', t: 'Cepat Ditemukan', d: 'Tinggal lihat peringkat rekomendasi atau tanyakan langsung ke asisten chat di pojok layar untuk saran instan.' },
            ].map((s) => (
              <div key={s.t} className="card hover-lift" style={{ padding: 26 }}>
                <div className="icon-circle" style={{ marginBottom: 16 }}>{s.icon}</div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONI */}
      <section className="container" style={{ padding: '68px 24px' }}>
        <span className="eyebrow">Kata Mereka</span>
        <h2 style={{ marginTop: 6, marginBottom: 28 }}>Pengalaman Pengunjung</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {TESTIMONI.map((t) => (
            <div key={t.nama} className="card" style={{ padding: 22 }}>
              <div style={{ color: 'var(--color-clay)', marginBottom: 10 }}>
                {'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}
              </div>
              <p style={{ fontStyle: 'italic' }}>&ldquo;{t.teks}&rdquo;</p>
              <div style={{ fontWeight: 600, marginTop: 10 }}>{t.nama}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-text-soft)' }}>{t.kota}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="container" style={{ padding: '0 24px 72px' }}>
        <div
          className="contour-bg"
          style={{
            borderRadius: 'var(--radius-lg)',
            background: 'var(--color-pine-dark)',
            color: '#fff',
            padding: '56px 40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 24,
          }}
        >
          <div style={{ maxWidth: 460 }}>
            <h2 style={{ color: '#fff', marginBottom: 10 }}>Siap menemukan villa impian Anda?</h2>
            <p style={{ color: '#B7C7BB', margin: 0 }}>
              Jelajahi seluruh pilihan villa, atau langsung tanya asisten chat
              kami untuk rekomendasi sesuai budget dan jumlah tamu.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/villa" className="btn btn-clay">Jelajahi Villa</Link>
            <Link to="/rekomendasi" className="btn btn-ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}>Lihat Rekomendasi</Link>
          </div>
        </div>
      </section>

      {showAuthModal && <UserAuthModal onClose={() => setShowAuthModal(false)} />}
    </div>
  );
}