import React from 'react';
import './analysis.css';

export default function TrendBadge({ trend }) {
  if (!trend) return null;

  return (
    <div className="trend-badge-container">
      <span className={`trend-direction ${trend.direction}`}>{trend.direction}</span>
      <span className="trend-strength">Strength: {trend.strength}%</span>
      {trend.crossover && (
        <span className={`trend-crossover ${trend.crossover}`}>
          {trend.crossover === 'golden_cross' ? 'Golden Cross' : 'Death Cross'}
        </span>
      )}
    </div>
  );
}
