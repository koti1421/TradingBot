import React, { useEffect, useRef } from 'react';
import { createChart } from 'lightweight-charts';

function toDateStr(d) {
  try {
    const date = new Date(d);
    if (isNaN(date.getTime())) return null;
    return date.toISOString().split('T')[0];
  } catch {
    return null;
  }
}

export default function RSIChart({ technical }) {
  const chartRef = useRef(null);

  useEffect(() => {
    if (!chartRef.current || !technical?.indicators?.rsi?.series || !technical?.dates) return;

    const chart = createChart(chartRef.current, {
      layout: {
        background: { color: '#1a2035' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#2a3a5c33' },
        horzLines: { color: '#2a3a5c33' },
      },
      rightPriceScale: {
        borderColor: '#2a3a5c',
        autoScale: false,
        scaleMargins: { top: 0.05, bottom: 0.05 },
      },
      timeScale: {
        borderColor: '#2a3a5c',
        timeVisible: false,
      },
      width: chartRef.current.clientWidth,
      height: 150,
    });

    const rsiSeries = chart.addLineSeries({
      color: '#8b5cf6',
      lineWidth: 2,
      title: 'RSI (14)',
      priceLineVisible: false,
    });

    const { series } = technical.indicators.rsi;
    const dates = technical.dates;

    const rsiData = series
      .map((val, i) => {
        const time = toDateStr(dates[i]);
        if (!time || val === null || val === undefined) return null;
        return { time, value: val };
      })
      .filter(Boolean);

    rsiSeries.setData(rsiData);

    const addHorizontalLine = (price, color) => {
      const line = chart.addLineSeries({
        color,
        lineWidth: 1,
        lineStyle: 2,
        priceLineVisible: false,
        lastValueVisible: false,
      });
      if (rsiData.length >= 2) {
        line.setData([
          { time: rsiData[0].time, value: price },
          { time: rsiData[rsiData.length - 1].time, value: price },
        ]);
      }
    };

    addHorizontalLine(70, 'rgba(239,68,68,0.5)');
    addHorizontalLine(30, 'rgba(16,185,129,0.5)');
    addHorizontalLine(50, 'rgba(148,163,184,0.3)');

    chart.priceScale('right').applyOptions({
      autoScale: false,
      scaleMargins: { top: 0.05, bottom: 0.05 },
    });

    chart.timeScale().fitContent();

    const handleResize = () => {
      if (chartRef.current) chart.applyOptions({ width: chartRef.current.clientWidth });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [technical]);

  if (!technical?.indicators?.rsi) return null;

  const rsiValue = technical.indicators.rsi.value;
  const rsiZone = technical.indicators.rsi.zone || 'neutral';

  return (
    <div className="card" style={{ padding: '16px' }}>
      <h3 className="card-title">
        RSI (14) - {rsiValue != null ? rsiValue.toFixed(1) : 'N/A'}{' '}
        <span className={`badge badge-${rsiZone === 'oversold' ? 'buy' : rsiZone === 'overbought' ? 'sell' : 'hold'}`}>
          {rsiZone}
        </span>
      </h3>
      <div ref={chartRef} />
    </div>
  );
}
