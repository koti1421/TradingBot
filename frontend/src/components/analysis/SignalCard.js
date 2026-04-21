import React from 'react';
import './analysis.css';

export default function SignalCard({ signal }) {
  if (!signal) return null;

  const signalColor = signal.signal === 'BUY' ? 'var(--green)' : signal.signal === 'SELL' ? 'var(--red)' : 'var(--yellow)';

  return (
    <div className="card signal-card">
      <h3 className="card-title">Trading Signal</h3>
      <div className="signal-main">
        <div className={`signal-type ${signal.signal}`}>{signal.signal}</div>
        <div className="signal-confidence" style={{ color: signalColor }}>{signal.confidence}%</div>
        <div className="signal-confidence-label">Confidence Score</div>
        <div className="confidence-bar">
          <div
            className="confidence-fill"
            style={{
              width: `${signal.confidence}%`,
              background: signalColor,
            }}
          />
        </div>
      </div>
      {signal.breakdown && (
        <div className="signal-breakdown">
          {Object.entries(signal.breakdown).map(([key, val]) => (
            <div key={key} className="breakdown-item">
              <div className="breakdown-label">{key}</div>
              <div
                className="breakdown-score"
                style={{ color: val.score > 0 ? 'var(--green)' : val.score < 0 ? 'var(--red)' : 'var(--text-secondary)' }}
              >
                {val.score > 0 ? '+' : ''}{val.score}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
