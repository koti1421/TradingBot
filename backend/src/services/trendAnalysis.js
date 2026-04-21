import { getAllIndicators } from './technicalAnalysis.js';

export function detectTrend(indicators) {
  const { sma, ema } = indicators;
  const price = indicators.currentPrice || 0;
  const { sma20, sma50, sma200 } = sma;

  let direction = 'sideways';
  let strength = 50;

  if (sma20 && sma50 && sma200) {
    if (sma20 > sma50 && sma50 > sma200 && price > sma20) {
      direction = 'uptrend';
      const spread = ((sma20 - sma200) / sma200) * 100;
      strength = Math.min(100, 50 + spread * 5);
    } else if (sma20 < sma50 && sma50 < sma200 && price < sma20) {
      direction = 'downtrend';
      const spread = ((sma200 - sma20) / sma200) * 100;
      strength = Math.min(100, 50 + spread * 5);
    } else if (price > sma20 && sma20 > sma50) {
      direction = 'uptrend';
      strength = 60;
    } else if (price < sma20 && sma20 < sma50) {
      direction = 'downtrend';
      strength = 60;
    }
  } else if (sma20 && sma50) {
    direction = sma20 > sma50 ? 'uptrend' : sma20 < sma50 ? 'downtrend' : 'sideways';
    strength = 55;
  }

  let crossover = null;
  if (sma50 && sma200) {
    if (sma50 > sma200) crossover = 'golden_cross';
    else if (sma50 < sma200) crossover = 'death_cross';
  }

  return { direction, strength: Math.round(strength), crossover };
}

export function findSupportResistance(prices, window = 5) {
  const supports = [];
  const resistances = [];

  for (let i = window; i < prices.length - window; i++) {
    const left = prices.slice(i - window, i);
    const right = prices.slice(i + 1, i + window + 1);

    const isMin = left.every((p) => p >= prices[i]) && right.every((p) => p >= prices[i]);
    const isMax = left.every((p) => p <= prices[i]) && right.every((p) => p <= prices[i]);

    if (isMin) supports.push(prices[i]);
    if (isMax) resistances.push(prices[i]);
  }

  function clusterLevels(levels) {
    if (levels.length === 0) return [];
    const sorted = [...levels].sort((a, b) => a - b);
    const clusters = [[sorted[0]]];

    for (let i = 1; i < sorted.length; i++) {
      const lastCluster = clusters[clusters.length - 1];
      const clusterAvg = lastCluster.reduce((a, b) => a + b, 0) / lastCluster.length;
      if (Math.abs(sorted[i] - clusterAvg) / clusterAvg < 0.015) {
        lastCluster.push(sorted[i]);
      } else {
        clusters.push([sorted[i]]);
      }
    }

    return clusters
      .map((c) => +(c.reduce((a, b) => a + b, 0) / c.length).toFixed(2))
      .slice(-3);
  }

  return {
    support: clusterLevels(supports),
    resistance: clusterLevels(resistances).reverse().slice(0, 3),
  };
}

export async function getTrendAnalysis(symbol) {
  const data = await getAllIndicators(symbol);
  const trend = detectTrend({ ...data.indicators, currentPrice: data.currentPrice });
  const sr = findSupportResistance(data.closes);

  return {
    symbol,
    currentPrice: data.currentPrice,
    trend,
    supportResistance: sr,
  };
}
