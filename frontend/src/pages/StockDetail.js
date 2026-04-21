import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { fetchQuote, fetchHistory, fetchTechnical, fetchRecommendation } from '../api/client';
import StockQuote from '../components/stock/StockQuote';
import AddToWatchlist from '../components/watchlist/AddToWatchlist';
import PriceChart from '../components/charts/PriceChart';
import RSIChart from '../components/charts/RSIChart';
import TechnicalIndicators from '../components/analysis/TechnicalIndicators';
import TrendBadge from '../components/analysis/TrendBadge';
import SignalCard from '../components/analysis/SignalCard';
import SupportResistance from '../components/analysis/SupportResistance';
import BotRecommendation from '../components/analysis/BotRecommendation';

export default function StockDetail() {
  const { symbol } = useParams();
  const [quote, setQuote] = useState(null);
  const [history, setHistory] = useState(null);
  const [technical, setTechnical] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [range, setRange] = useState('6mo');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [q, h, t, r] = await Promise.all([
        fetchQuote(symbol),
        fetchHistory(symbol, range),
        fetchTechnical(symbol),
        fetchRecommendation(symbol),
      ]);
      setQuote(q);
      setHistory(h);
      setTechnical(t);
      setRecommendation(r);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load stock data');
    } finally {
      setLoading(false);
    }
  }, [symbol, range]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRangeChange = async (newRange) => {
    setRange(newRange);
    try {
      const h = await fetchHistory(symbol, newRange);
      setHistory(h);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        Analyzing {symbol}...
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="error-message">
          <p>{error}</p>
          <button className="btn btn-primary" style={{ marginTop: '12px' }} onClick={loadData}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h2 className="page-title" style={{ marginBottom: 0 }}>{symbol} Analysis</h2>
          {recommendation?.trend && <TrendBadge trend={recommendation.trend} />}
        </div>
        <AddToWatchlist symbol={symbol} />
      </div>

      <div style={{ display: 'grid', gap: '16px' }}>
        <StockQuote quote={quote} />

        <PriceChart history={history} technical={technical} range={range} onRangeChange={handleRangeChange} />

        <RSIChart technical={technical} />

        <div className="grid-2">
          <SignalCard signal={recommendation} />
          <BotRecommendation recommendation={recommendation} />
        </div>

        <SupportResistance
          data={recommendation?.supportResistance}
          currentPrice={quote?.price}
        />

        <TechnicalIndicators technical={technical} />
      </div>
    </div>
  );
}
