import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, RefreshCw, ArrowUpDown } from 'lucide-react';
import { useWatchlist } from '../context/WatchlistContext';
import { fetchQuote, fetchSignal } from '../api/client';

export default function Watchlist() {
  const { symbols, removeSymbol } = useWatchlist();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState('symbol');
  const [sortDir, setSortDir] = useState('asc');

  const loadData = React.useCallback(async () => {
    setLoading(true);
    const results = await Promise.all(
      symbols.map(async (symbol) => {
        try {
          const [quote, signal] = await Promise.all([
            fetchQuote(symbol),
            fetchSignal(symbol).catch(() => null),
          ]);
          return { ...quote, signal: signal?.signal, confidence: signal?.confidence };
        } catch {
          return { symbol, name: symbol, price: null, error: true };
        }
      })
    );
    setData(results);
    setLoading(false);
  }, [symbols]);

  useEffect(() => {
    if (symbols.length > 0) loadData();
    else { setData([]); setLoading(false); }
  }, [symbols, loadData]);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  const sorted = [...data].sort((a, b) => {
    const aVal = a[sortKey] ?? '';
    const bVal = b[sortKey] ?? '';
    const cmp = typeof aVal === 'number' ? aVal - bVal : String(aVal).localeCompare(String(bVal));
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const SortHeader = ({ label, field }) => (
    <th onClick={() => handleSort(field)} style={{ cursor: 'pointer' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
        {label}
        {sortKey === field && <ArrowUpDown size={12} />}
      </span>
    </th>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 className="page-title" style={{ marginBottom: 0 }}>Watchlist</h2>
        <button className="btn btn-outline" onClick={loadData} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'spinning' : ''} /> Refresh
        </button>
      </div>

      {loading && <div className="loading"><div className="spinner" /> Loading watchlist...</div>}

      {!loading && data.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '12px' }}>Your watchlist is empty</p>
          <Link to="/search" className="btn btn-primary">Search stocks to add</Link>
        </div>
      )}

      {!loading && data.length > 0 && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                <SortHeader label="Symbol" field="symbol" />
                <th>Name</th>
                <SortHeader label="Price" field="price" />
                <SortHeader label="Change" field="changePercent" />
                <SortHeader label="Signal" field="signal" />
                <SortHeader label="Confidence" field="confidence" />
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((item) => (
                <tr key={item.symbol} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td>
                    <Link to={`/stock/${item.symbol}`} style={{ fontWeight: 700, fontSize: '15px' }}>
                      {item.symbol}
                    </Link>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{item.name}</td>
                  <td style={{ fontWeight: 600 }}>{item.price ? `$${item.price.toFixed(2)}` : '--'}</td>
                  <td className={item.change >= 0 ? 'price-up' : 'price-down'} style={{ fontWeight: 600 }}>
                    {item.changePercent != null ? `${item.changePercent >= 0 ? '+' : ''}${item.changePercent.toFixed(2)}%` : '--'}
                  </td>
                  <td>
                    {item.signal ? (
                      <span className={`badge badge-${item.signal.toLowerCase()}`}>{item.signal}</span>
                    ) : '--'}
                  </td>
                  <td>
                    {item.confidence != null ? (
                      <div>
                        <span style={{ fontWeight: 600 }}>{item.confidence}%</span>
                        <div className="confidence-bar" style={{ width: '80px' }}>
                          <div
                            className="confidence-fill"
                            style={{
                              width: `${item.confidence}%`,
                              background: item.signal === 'BUY' ? 'var(--green)' : item.signal === 'SELL' ? 'var(--red)' : 'var(--yellow)',
                            }}
                          />
                        </div>
                      </div>
                    ) : '--'}
                  </td>
                  <td>
                    <button
                      className="btn btn-outline"
                      style={{ padding: '4px 8px' }}
                      onClick={() => removeSymbol(item.symbol)}
                      title="Remove from watchlist"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <style>{`
            table th, table td { padding: 12px 16px; }
            table th { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); }
            table tbody tr:hover { background: var(--bg-hover); }
            .spinning { animation: spin 1s linear infinite; }
          `}</style>
        </div>
      )}
    </div>
  );
}
