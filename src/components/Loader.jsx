import React from 'react';

export default function Loader({ label = 'Memuat data…' }) {
  return <div className="loader-wrap">{label}</div>;
}
