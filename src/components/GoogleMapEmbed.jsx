import React from 'react';

export default function GoogleMapEmbed({
  lat,
  lng,
  title = 'Peta lokasi',
  originLat,
  originLng,
  destinationLat,
  destinationLng,
}) {
  const destinationLatValue = destinationLat ?? lat;
  const destinationLngValue = destinationLng ?? lng;
  const hasDestination = Number.isFinite(Number(destinationLatValue)) && Number.isFinite(Number(destinationLngValue));
  const hasOrigin = Number.isFinite(Number(originLat)) && Number.isFinite(Number(originLng));

  if (!hasDestination) {
    return (
      <div className="card" style={{ padding: 18 }}>
        <p style={{ margin: 0, color: 'var(--color-text-soft)' }}>
          Aktifkan geolokasi atau masukkan koordinat untuk melihat peta Google Maps.
        </p>
      </div>
    );
  }

  const destination = `${destinationLatValue},${destinationLngValue}`;
  const src = hasOrigin
    ? `https://www.google.com/maps?q=${encodeURIComponent(destination)}&z=13&output=embed`
    : `https://www.google.com/maps?q=${encodeURIComponent(destination)}&z=13&output=embed`;

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <iframe
        title={title}
        className="map-frame"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        src={src}
      />
    </div>
  );
}
