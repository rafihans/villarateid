import React from 'react';

export function StarDisplay({ rating = 0, size = 16 }) {
  const full = Math.round(rating);
  return (
    <span style={{ fontSize: size, color: 'var(--color-clay)', letterSpacing: 1 }}>
      {'★'.repeat(full)}{'☆'.repeat(Math.max(0, 5 - full))}
    </span>
  );
}

export function StarInput({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 4, fontSize: '1.7rem' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          onClick={() => onChange(n)}
          role="button"
          aria-label={`Beri rating ${n}`}
          style={{ cursor: 'pointer', color: n <= value ? 'var(--color-clay)' : 'var(--color-line)', userSelect: 'none' }}
        >
          ★
        </span>
      ))}
    </div>
  );
}