import React, { useState, useEffect } from 'react';
import { fetchQuote } from '../../api/client';
import './dashboard.css';

const indices = [
  { symbol: '^GSPC', name: 'S&P 500' },
  { symbol: '^DJI', name: 'Dow Jones' },
  { symbol: '^IXIC', name: 'NASDAQ' },
];

export default function MarketOverview() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all(indices.map((idx) => fetchQuote(idx.symbol).catch(() => null)))
      .then((results) => {
        setData(
          indices.map((idx, i) => ({
            ...idx,
            quote: results[i],
          }))
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /> Loading market data...</div>;

  return (
    <div className="market-overview">
      <h3 className="card-title">Market Overview</h3>
      <div className="grid-3">
        {data.map(({ symbol, name, quote }) => (
          <div key={symbol} className="card market-card">
            <div className="market-name">{name}</div>
            {quote ? (
              <>
                <div className="market-price">{quote.price?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                <div className={`market-change ${quote.change >= 0 ? 'price-up' : 'price-down'}`}>
                  {quote.change >= 0 ? '+' : ''}{quote.change?.toFixed(2)} ({quote.changePercent >= 0 ? '+' : ''}{quote.changePercent?.toFixed(2)}%)
                </div>
              </>
            ) : (
              <div className="market-price">--</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
