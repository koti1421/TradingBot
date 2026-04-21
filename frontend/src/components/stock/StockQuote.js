import React from 'react';
import '../analysis/analysis.css';

export default function StockQuote({ quote }) {
  if (!quote) return null;

  const fmt = (v) => v !== null && v !== undefined ? v.toLocaleString(undefined, { maximumFractionDigits: 2 }) : 'N/A';
  const fmtB = (v) => {
    if (!v) return 'N/A';
    if (v >= 1e12) return (v / 1e12).toFixed(2) + 'T';
    if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return (v / 1e6).toFixed(2) + 'M';
    return v.toLocaleString();
  };

  return (
    <div className="card">
      <div className="quote-header">
        <div className="quote-info">
          <h2>{quote.symbol}</h2>
          <p className="quote-name">{quote.name} - {quote.exchange}</p>
        </div>
        <div className="quote-price-section">
          <div className="quote-price">${quote.price?.toFixed(2)}</div>
          <div className={`quote-change ${quote.change >= 0 ? 'price-up' : 'price-down'}`}>
            {quote.change >= 0 ? '+' : ''}{quote.change?.toFixed(2)} ({quote.changePercent >= 0 ? '+' : ''}{quote.changePercent?.toFixed(2)}%)
          </div>
        </div>
      </div>
      <div className="quote-details">
        <div className="quote-detail-item">
          <div className="quote-detail-label">Day Range</div>
          <div className="quote-detail-value">${fmt(quote.dayLow)} - ${fmt(quote.dayHigh)}</div>
        </div>
        <div className="quote-detail-item">
          <div className="quote-detail-label">52W Range</div>
          <div className="quote-detail-value">${fmt(quote.low52)} - ${fmt(quote.high52)}</div>
        </div>
        <div className="quote-detail-item">
          <div className="quote-detail-label">Volume</div>
          <div className="quote-detail-value">{fmtB(quote.volume)}</div>
        </div>
        <div className="quote-detail-item">
          <div className="quote-detail-label">Market Cap</div>
          <div className="quote-detail-value">{fmtB(quote.marketCap)}</div>
        </div>
        <div className="quote-detail-item">
          <div className="quote-detail-label">P/E Ratio</div>
          <div className="quote-detail-value">{quote.pe?.toFixed(2) || 'N/A'}</div>
        </div>
        <div className="quote-detail-item">
          <div className="quote-detail-label">EPS</div>
          <div className="quote-detail-value">${quote.eps?.toFixed(2) || 'N/A'}</div>
        </div>
        <div className="quote-detail-item">
          <div className="quote-detail-label">Open</div>
          <div className="quote-detail-value">${fmt(quote.open)}</div>
        </div>
        <div className="quote-detail-item">
          <div className="quote-detail-label">Prev Close</div>
          <div className="quote-detail-value">${fmt(quote.prevClose)}</div>
        </div>
      </div>
    </div>
  );
}
