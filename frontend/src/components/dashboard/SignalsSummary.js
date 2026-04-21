import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchWatchlistSignals } from '../../api/client';
import './dashboard.css';

export default function SignalsSummary() {
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWatchlistSignals()
      .then(setSignals)
      .catch(() => setSignals([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /> Analyzing signals...</div>;

  return (
    <div>
      <h3 className="card-title">Watchlist Signals</h3>
      <div className="signals-grid">
        {signals.map((s) => (
          <Link key={s.symbol} to={`/stock/${s.symbol}`} className="signal-row">
            <div className="signal-row-left">
              <span className="signal-symbol">{s.symbol}</span>
              <span className="signal-name">{s.name || ''}</span>
            </div>
            <div className="signal-row-right">
              <span className="signal-price">${s.price?.toFixed(2)}</span>
              <span className={`signal-change ${s.change >= 0 ? 'price-up' : 'price-down'}`}>
                {s.changePercent >= 0 ? '+' : ''}{s.changePercent?.toFixed(2)}%
              </span>
              {s.signal && (
                <span className={`badge badge-${s.signal?.toLowerCase()}`}>
                  {s.signal} {s.confidence}%
                </span>
              )}
            </div>
          </Link>
        ))}
        {signals.length === 0 && (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
            Add stocks to your watchlist to see signals
          </p>
        )}
      </div>
    </div>
  );
}
