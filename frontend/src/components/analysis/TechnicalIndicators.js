import React from 'react';
import './analysis.css';

export default function TechnicalIndicators({ technical }) {
  if (!technical?.indicators) return null;

  const { sma, ema, rsi, macd, bollinger, volume } = technical.indicators;
  const price = technical.currentPrice;

  if (!sma || !ema || !rsi || !macd || !bollinger || !volume) return null;

  const indicator = (label, value, signal) => (
    <div className="indicator-item">
      <span className="indicator-label">{label}</span>
      <span className="indicator-value">{value !== null && value !== undefined ? (typeof value === 'number' ? value.toFixed(2) : value) : 'N/A'}</span>
      {signal && <span className={`indicator-signal ${signal}`}>{signal}</span>}
    </div>
  );

  return (
    <div className="card">
      <h3 className="card-title">Technical Indicators</h3>
      <div className="indicators-grid">
        <div className="indicator-group">
          <h4 className="indicator-group-title">Moving Averages</h4>
          {indicator('SMA 20', sma.sma20, sma.sma20 && price > sma.sma20 ? 'bullish' : 'bearish')}
          {indicator('SMA 50', sma.sma50, sma.sma50 && price > sma.sma50 ? 'bullish' : 'bearish')}
          {indicator('SMA 200', sma.sma200, sma.sma200 && price > sma.sma200 ? 'bullish' : 'bearish')}
          {indicator('EMA 12', ema.ema12)}
          {indicator('EMA 26', ema.ema26)}
        </div>
        <div className="indicator-group">
          <h4 className="indicator-group-title">Momentum</h4>
          {indicator('RSI (14)', rsi.value, rsi.zone === 'oversold' ? 'bullish' : rsi.zone === 'overbought' ? 'bearish' : 'neutral')}
          {indicator('MACD Line', macd.line != null ? macd.line.toFixed(4) : null)}
          {indicator('MACD Signal', macd.signal != null ? macd.signal.toFixed(4) : null)}
          {indicator('MACD Hist', macd.histogram != null ? macd.histogram.toFixed(4) : null, macd.histogram != null && macd.histogram > 0 ? 'bullish' : 'bearish')}
        </div>
        <div className="indicator-group">
          <h4 className="indicator-group-title">Bollinger Bands</h4>
          {indicator('Upper', bollinger.upper)}
          {indicator('Middle', bollinger.middle)}
          {indicator('Lower', bollinger.lower)}
        </div>
        <div className="indicator-group">
          <h4 className="indicator-group-title">Volume</h4>
          {indicator('Current', volume.currentVolume != null ? volume.currentVolume.toLocaleString() : 'N/A')}
          {indicator('Avg (20d)', volume.avgVolume20 != null ? volume.avgVolume20.toLocaleString() : 'N/A')}
          {indicator('Relative', volume.relativeVolume != null ? volume.relativeVolume + 'x' : 'N/A')}
          {indicator('Trend', volume.volumeTrend || 'N/A')}
        </div>
      </div>
    </div>
  );
}
