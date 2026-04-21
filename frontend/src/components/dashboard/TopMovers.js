import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchQuote } from '../../api/client';
import './dashboard.css';

const popularSymbols = ['NVDA', 'META', 'JPM', 'V', 'WMT', 'NFLX', 'DIS', 'AMD'];

export default function TopMovers() {
  const [movers, setMovers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all(popularSymbols.map((s) => fetchQuote(s).catch(() => null)))
      .then((results) => {
        const valid = results.filter(Boolean);
        valid.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
        setMovers(valid.slice(0, 6));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /> Loading top movers...</div>;

  return (
    <div>
      <h3 className="card-title">Top Movers</h3>
      <div className="grid-3">
        {movers.map((m) => (
          <div
            key={m.symbol}
            className="card mover-card"
            onClick={() => navigate(`/stock/${m.symbol}`)}
          >
            <div className="mover-symbol">{m.symbol}</div>
            <div className="mover-name">{m.name}</div>
            <div className="mover-price">${m.price?.toFixed(2)}</div>
            <div className={`mover-change ${m.change >= 0 ? 'price-up' : 'price-down'}`}>
              {m.changePercent >= 0 ? '+' : ''}{m.changePercent?.toFixed(2)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
