import React from 'react';

const KATEGORI = [
  { key: 'wisata', label: 'Tempat Wisata', icon: '🏞️' },
  { key: 'kafe', label: 'Kafe', icon: '☕' },
  { key: 'restoran', label: 'Restoran', icon: '🍽️' },
];

// Menampilkan lokasi sekitar villa (tempat wisata/kafe/restoran) yang diinput admin lewat Data Villa.
export default function NearbyPlaces({ data }) {
  if (!data || data.length === 0) return null;

  const grouped = { wisata: [], kafe: [], restoran: [] };
  data.forEach((item) => {
    if (grouped[item.kategori]) grouped[item.kategori].push(item);
  });

  const adaData = KATEGORI.some((k) => grouped[k.key].length > 0);
  if (!adaData) return null;

  return (
    <div className="card" style={{ padding: 24, marginTop: 20 }}>
      <h3 style={{ marginTop: 0, marginBottom: 4 }}>Lokasi Sekitar</h3>
      <p style={{ fontSize: '0.82rem', color: 'var(--color-text-soft)', marginTop: 0, marginBottom: 14 }}>
        Tempat wisata, kafe, dan restoran di sekitar villa ini.
      </p>

      {KATEGORI.map((k) => (
        grouped[k.key].length > 0 && (
          <div key={k.key} style={{ borderTop: '1px solid var(--color-line)', paddingTop: 14, marginTop: 14 }}>
            <strong style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span>{k.icon}</span> {k.label}
            </strong>
            <div style={{ display: 'grid', gap: 4 }}>
              {grouped[k.key].map((item) => {
                const isi = (
                  <>
                    <span>{item.nama}</span>
                    {item.jarak_km !== null && item.jarak_km !== undefined && (
                      <span style={{ color: 'var(--color-text-soft)', whiteSpace: 'nowrap' }}>{item.jarak_km} km</span>
                    )}
                  </>
                );
                const style = {
                  display: 'flex', justifyContent: 'space-between', gap: 12,
                  textDecoration: 'none', color: 'inherit', fontSize: '0.88rem', padding: '6px 0',
                };
                return item.google_maps_url ? (
                  <a key={item.id} href={item.google_maps_url} target="_blank" rel="noreferrer" style={style}>{isi}</a>
                ) : (
                  <div key={item.id} style={style}>{isi}</div>
                );
              })}
            </div>
          </div>
        )
      ))}
    </div>
  );
}
