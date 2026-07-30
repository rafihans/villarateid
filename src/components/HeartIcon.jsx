import React from 'react';

// Ikon hati SVG sendiri (bukan emoji) supaya warnanya konsisten & jelas kontrasnya
// di semua perangkat/font — emoji hati putih (🤍) sebelumnya nyaris tak terlihat di atas tombol putih.
export default function HeartIcon({ filled, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#E5484D' : 'none'} stroke={filled ? '#E5484D' : '#7A7568'} strokeWidth="2">
      <path d="M12 21s-7.5-4.6-10-9.1C0.3 8.3 1.8 4.5 5.4 3.6c2.1-0.5 4.3 0.4 5.6 2.2 1.3-1.8 3.5-2.7 5.6-2.2 3.6 0.9 5.1 4.7 3.4 8.3C19.5 16.4 12 21 12 21z" />
    </svg>
  );
}
