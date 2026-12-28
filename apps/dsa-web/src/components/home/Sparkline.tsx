import type React from 'react';

const WIDTH = 100;
const HEIGHT = 30;

/** Daily closes as a line, with a dashed rule at the price the period began. */
export const Sparkline: React.FC<{ closes: number[] }> = ({ closes }) => {
  if (closes.length < 2) return null;
  const low = Math.min(...closes);
  const range = Math.max(...closes) - low || 1;
  const y = (close: number) => (HEIGHT - 1 - ((close - low) / range) * (HEIGHT - 2)).toFixed(2);
  const line = closes.map((close, index) => `${((index / (closes.length - 1)) * WIDTH).toFixed(2)},${y(close)}`).join(' ');

  return (
    <svg className="sparkline" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" x2={WIDTH} y1={y(closes[0])} y2={y(closes[0])} />
      <polyline points={line} />
    </svg>
  );
};
