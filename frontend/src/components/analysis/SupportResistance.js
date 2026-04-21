import React from 'react';
import './analysis.css';

export default function SupportResistance({ data, currentPrice }) {
  if (!data || !currentPrice) return null;

  return (
    <div className="card">
      <h3 className="card-title">Support & Resistance</h3>
      <div className="sr-levels">
        <div className="sr-group support">
          <h4>Support Levels</h4>
          {data.support && data.support.length > 0 ? data.support.map((level, i) => (
            <div key={i} className="sr-level">
              <span>S{i + 1}</span>
              <span>${level.toFixed(2)}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                {((currentPrice - level) / currentPrice * 100).toFixed(1)}% below
              </span>
            </div>
          )) : <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No levels found</p>}
        </div>
        <div className="sr-group resistance">
          <h4>Resistance Levels</h4>
          {data.resistance && data.resistance.length > 0 ? data.resistance.map((level, i) => (
            <div key={i} className="sr-level">
              <span>R{i + 1}</span>
              <span>${level.toFixed(2)}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                {((level - currentPrice) / currentPrice * 100).toFixed(1)}% above
              </span>
            </div>
          )) : <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No levels found</p>}
        </div>
      </div>
    </div>
  );
}
