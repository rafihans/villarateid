import React, { useState } from 'react';

export default function ImageCarousel({ images, altPrefix = 'Foto villa' }) {
  const [index, setIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div style={{
        height: 320, borderRadius: 'var(--radius-md)', background: 'var(--color-bg-alt)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-fog)',
      }}>
        Belum ada foto
      </div>
    );
  }

  const go = (dir) => setIndex((i) => (i + dir + images.length) % images.length);

  return (
    <div style={{ position: 'relative', height: 320, borderRadius: 'var(--radius-md)', overflow: 'hidden', background: 'var(--color-bg-alt)' }}>
      <img
        src={images[index]}
        alt={`${altPrefix} ${index + 1}`}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />

      {images.length > 1 && (
        <>
          <button onClick={() => go(-1)} aria-label="Foto sebelumnya" style={navBtnStyle('left')}>‹</button>
          <button onClick={() => go(1)} aria-label="Foto berikutnya" style={navBtnStyle('right')}>›</button>

          <div style={{
            position: 'absolute', bottom: 12, left: 0, right: 0,
            display: 'flex', justifyContent: 'center', gap: 6,
          }}>
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                aria-label={`Lihat foto ${i + 1}`}
                style={{
                  width: 8, height: 8, borderRadius: '50%', border: 'none', cursor: 'pointer', padding: 0,
                  background: i === index ? 'var(--color-clay)' : 'rgba(255,255,255,0.65)',
                }}
              />
            ))}
          </div>

          <span style={{
            position: 'absolute', top: 12, right: 12,
            background: 'rgba(18,36,28,0.6)', color: '#fff', fontSize: '0.72rem',
            padding: '3px 9px', borderRadius: 999, fontFamily: 'var(--font-mono)',
          }}>
            {index + 1}/{images.length}
          </span>
        </>
      )}
    </div>
  );
}

function navBtnStyle(side) {
  return {
    position: 'absolute',
    top: '50%',
    [side]: 10,
    transform: 'translateY(-50%)',
    width: 36,
    height: 36,
    borderRadius: '50%',
    border: 'none',
    cursor: 'pointer',
    background: 'rgba(18,36,28,0.55)',
    color: '#fff',
    fontSize: '1.3rem',
    lineHeight: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
}