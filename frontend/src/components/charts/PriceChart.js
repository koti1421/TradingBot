import React, { useEffect, useRef } from 'react';
import { createChart } from 'lightweight-charts';
import './charts.css';

function toDateStr(d) {
  try {
    const date = new Date(d);
    if (isNaN(date.getTime())) return null;
    return date.toISOString().split('T')[0];
  } catch {
    return null;
  }
}

export default function PriceChart({ history, technical, range, onRangeChange }) {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (!chartRef.current || !history || history.length === 0) return;

    if (chartInstance.current) {
      chartInstance.current.remove();
      chartInstance.current = null;
    }

    const chart = createChart(chartRef.current, {
      layout: {
        background: { color: '#1a2035' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#2a3a5c33' },
        horzLines: { color: '#2a3a5c33' },
      },
      crosshair: {
        mode: 0,
      },
      rightPriceScale: {
        borderColor: '#2a3a5c',
      },
      timeScale: {
        borderColor: '#2a3a5c',
        timeVisible: false,
      },
      width: chartRef.current.clientWidth,
      height: 400,
    });

    // Candlestick series
    const candleSeries = chart.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#ef4444',
      borderDownColor: '#ef4444',
      borderUpColor: '#10b981',
      wickDownColor: '#ef4444',
      wickUpColor: '#10b981',
    });

    const candleData = history
      .map((d) => {
        const time = toDateStr(d.date);
        if (!time || d.open == null || d.high == null || d.low == null || d.close == null) return null;
        return { time, open: d.open, high: d.high, low: d.low, close: d.close };
      })
      .filter(Boolean);

    candleSeries.setData(candleData);

    // Volume series
    const volumeSeries = chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });

    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    volumeSeries.setData(
      history
        .map((d) => {
          const time = toDateStr(d.date);
          if (!time || d.volume == null) return null;
          return {
            time,
            value: d.volume,
            color: d.close >= d.open ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)',
          };
        })
        .filter(Boolean)
    );

    // Add indicator overlays if available
    if (technical?.indicators?.sma?.series && technical?.dates) {
      const { sma20, sma50, sma200 } = technical.indicators.sma.series;
      const dates = technical.dates;

      const addLine = (data, color, title) => {
        if (!data) return;
        const series = chart.addLineSeries({
          color,
          lineWidth: 1,
          title,
          priceLineVisible: false,
          lastValueVisible: false,
        });
        const lineData = data
          .map((val, i) => {
            const time = toDateStr(dates[i]);
            if (!time || val === null || val === undefined) return null;
            return { time, value: val };
          })
          .filter(Boolean);
        if (lineData.length) series.setData(lineData);
      };

      addLine(sma20, '#3b82f6', 'SMA 20');
      addLine(sma50, '#f59e0b', 'SMA 50');
      if (sma200 && sma200.some((v) => v !== null)) addLine(sma200, '#ef4444', 'SMA 200');

      // Bollinger Bands
      if (technical.indicators.bollinger?.series) {
        const { upper, lower } = technical.indicators.bollinger.series;
        addLine(upper, '#8b5cf680', 'BB Upper');
        addLine(lower, '#8b5cf680', 'BB Lower');
      }
    }

    chart.timeScale().fitContent();
    chartInstance.current = chart;

    const handleResize = () => {
      if (chartRef.current) {
        chart.applyOptions({ width: chartRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
      chartInstance.current = null;
    };
  }, [history, technical]);

  const ranges = ['1mo', '3mo', '6mo', '1y', '5y'];

  return (
    <div className="chart-container card">
      <div className="chart-header">
        <h3 className="card-title">Price Chart</h3>
        <div className="range-selector">
          {ranges.map((r) => (
            <button
              key={r}
              className={`range-btn ${range === r ? 'active' : ''}`}
              onClick={() => onRangeChange(r)}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <div ref={chartRef} className="chart-area" />
    </div>
  );
}
