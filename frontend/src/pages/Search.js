import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, TrendingUp } from 'lucide-react';
import { fetchStockSearch, fetchQuote } from '../api/client';
import AddToWatchlist from '../components/watchlist/AddToWatchlist';

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [quotes, setQuotes] = useState({});
  const navigate = useNavigate();
  const debounceRef = useRef(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await fetchStockSearch(query);
        setResults(data.slice(0, 10));

        // Fetch quotes for results
        const quotePromises = data.slice(0, 10).map(async (r) => {
          try {
            const q = await fetchQuote(r.symbol);
            return [r.symbol, q];
          } catch {
            return [r.symbol, null];
          }
        });
        const quoteResults = await Promise.all(quotePromises);
        setQuotes(Object.fromEntries(quoteResults.filter(([, v]) => v)));
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  return (
    <div>
      <h2 className="page-title">Search Stocks</h2>
      <div style={{ position: 'relative', maxWidth: '600px', marginBottom: '24px' }}>
        <SearchIcon
          size={20}
          style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
        />
        <input
          type="text"
          placeholder="Search by symbol or company name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          style={{
            width: '100%',
            padding: '14px 16px 14px 48px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            color: 'var(--text-primary)',
            fontSize: '16px',
            outline: 'none',
          }}
        />
      </div>

      {loading && <div className="loading"><div className="spinner" /> Searching...</div>}

      {!loading && results.length > 0 && (
        <div style={{ display: 'grid', gap: '8px' }}>
          {results.map((r) => {
            const q = quotes[r.symbol];
            return (
              <div
                key={r.symbol}
                className="card"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', padding: '16px 20px' }}
                onClick={() => navigate(`/stock/${r.symbol}`)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '48px', height: '48px', background: 'var(--bg-secondary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <TrendingUp size={20} style={{ color: 'var(--accent)' }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '16px' }}>{r.symbol}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{r.name} - {r.exchange}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {q && (
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, fontSize: '16px' }}>${q.price?.toFixed(2)}</div>
                      <div className={q.change >= 0 ? 'price-up' : 'price-down'} style={{ fontSize: '13px', fontWeight: 600 }}>
                        {q.changePercent >= 0 ? '+' : ''}{q.changePercent?.toFixed(2)}%
                      </div>
                    </div>
                  )}
                  <div onClick={(e) => e.stopPropagation()}>
                    <AddToWatchlist symbol={r.symbol} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && query && results.length === 0 && (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>
          No results found for "{query}"
        </p>
      )}

      {!query && (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          <SearchIcon size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
          <p>Enter a stock symbol or company name to search</p>
        </div>
      )}
    </div>
  );
}
